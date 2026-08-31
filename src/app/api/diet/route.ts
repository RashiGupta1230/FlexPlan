import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { z } from 'zod';
import { getSupabaseClient } from '@/lib/supabase';

// ─── GET /api/diet ────────────────────────────────────────────────────────────
// Returns the authenticated user's active diet plan from Supabase.
// ─────────────────────────────────────────────────────────────────────────────
export async function GET() {
  try {
    const { userId } = auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const supabase = await getSupabaseClient();

    const { data: profile } = await supabase
      .from('profiles')
      .select('id')
      .eq('clerk_id', userId)
      .single();

    if (!profile) {
      return NextResponse.json({ dietPlan: null }, { status: 200 });
    }

    const { data: diet } = await supabase
      .from('diets')
      .select('daily_calories_target, protein_grams, carbs_grams, fats_grams, dietary_notes, meal_recommendations')
      .eq('profile_id', profile.id)
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (!diet) {
      return NextResponse.json({ dietPlan: null }, { status: 200 });
    }

    return NextResponse.json({
      dietPlan: {
        daily_calories_target: diet.daily_calories_target,
        protein_grams: diet.protein_grams,
        carbs_grams: diet.carbs_grams,
        fats_grams: diet.fats_grams,
        dietary_notes: diet.dietary_notes,
        meals: diet.meal_recommendations,
      },
    });
  } catch (error: any) {
    console.error('GET /api/diet error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}



// Validate inputs for AI Nutrition Calculation
const DietRequestSchema = z.object({
  goal: z.enum(['Strength', 'Skill Mastery', 'Weight Loss', 'Muscle Gain', 'Endurance']),
  weight_kg: z.number().min(30).max(250),
  activity_level: z.enum(['Sedentary', 'Lightly Active', 'Moderately Active', 'Very Active']),
  country: z.string().min(2), // Helps direct localized food examples
});

export async function POST(request: Request) {
  try {
    // 1. Authenticate with Clerk
    const { userId } = auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 2. Parse and validate data
    const body = await request.json();
    const parsedData = DietRequestSchema.parse(body);
    const { goal, weight_kg, activity_level, country } = parsedData;

    // 3. Build Prompt Template for Diet Generation
    const systemPrompt = `
      You are a highly sought-after sports nutritionist specializing in bodyweight athlete performance. Generate a high-yield nutrition profile and macro-split plan according to user metrics, outputs, and geographical food systems.

      RULES:
      1. Target Calibration:
         - "Muscle Gain" -> TDEE + 300 kcal, high protein (2.0g per kg of bodyweight).
         - "Weight Loss" -> TDEE - 400 kcal, high protein to maintain lean mass.
         - "Strength / Skill" -> Maintenance calories, moderate carbs for explosive power.
      2. Output a variety of healthy, accessible meal options.
      3. Incorporate regional, easy-to-procure foods based on the user's location.

      Provide the response in the following JSON format ONLY:
      {
        "daily_calories_target": 2450,
        "protein_grams": 160,
        "carbs_grams": 250,
        "fats_grams": 65,
        "dietary_notes": "Hydration and timing tips",
        "meals": {
          "breakfast": ["Option 1 with measurements", "Option 2 with measurements"],
          "lunch": ["Option 1 with measurements", "Option 2 with measurements"],
          "dinner": ["Option 1 with measurements", "Option 2 with measurements"],
          "snacks": ["Option 1", "Option 2"]
        }
      }
    `;

    const userPrompt = `
      USER INPUT:
      Goal: ${goal}
      Weight: ${weight_kg} kg
      Activity Level: ${activity_level}
      Primary Country/Region: ${country}
    `;

    // 4. Call LLM (OpenAI-compatible)
    let aiResponse;
    const apiKey = process.env.OPENAI_API_KEY;

    if (apiKey) {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
        }),
      });

      const data = await response.json();
      aiResponse = JSON.parse(data.choices[0].message.content);
    } else {
      console.warn("OPENAI_API_KEY is missing. Generating macro estimates dynamically.");
      aiResponse = generateFallbackDiet(goal, weight_kg, activity_level, country);
    }

    // 5. Instanciate Supabase connection
    const supabase = await getSupabaseClient();

    // Retrieve Profile ID linked to Clerk Account
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id')
      .eq('clerk_id', userId)
      .single();

    if (profileError || !profile) {
      return NextResponse.json({ error: 'User profile not found in database. Complete onboarding first.' }, { status: 404 });
    }

    // 6. DB Write - Deactivate historical diets, and store the newly generated profile
    await supabase
      .from('diets')
      .update({ is_active: false })
      .eq('profile_id', profile.id);

    const { data: newDiet, error: dietError } = await supabase
      .from('diets')
      .insert({
        profile_id: profile.id,
        daily_calories_target: aiResponse.daily_calories_target,
        protein_grams: aiResponse.protein_grams,
        carbs_grams: aiResponse.carbs_grams,
        fats_grams: aiResponse.fats_grams,
        meal_recommendations: aiResponse.meals,
        dietary_notes: aiResponse.dietary_notes,
        is_active: true,
      })
      .select()
      .single();

    if (dietError || !newDiet) {
      throw new Error(`Diet saving failed: ${dietError?.message}`);
    }

    return NextResponse.json({
      success: true,
      dietId: newDiet.id,
      dietPlan: aiResponse,
    });

  } catch (error: any) {
    console.error('Diet Plan API Error:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid schema payload provided.', details: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

// Fallback calculations for Calisthenics Diets
function generateFallbackDiet(goal: string, weight: number, activity: string, country: string) {
  // Simple BMR & TDEE approximation
  let baseBMR = 10 * weight + 625 - 5 * 28 + 5; // Mifflin-St Jeor estimate
  let multiplier = 1.2;

  switch (activity) {
    case 'Lightly Active': multiplier = 1.375; break;
    case 'Moderately Active': multiplier = 1.55; break;
    case 'Very Active': multiplier = 1.725; break;
  }

  const tdee = Math.round(baseBMR * multiplier);
  let targetCalories = tdee;
  let proteinMultiplier = 1.8;

  if (goal === 'Muscle Gain') {
    targetCalories += 300;
    proteinMultiplier = 2.2;
  } else if (goal === 'Weight Loss') {
    targetCalories -= 400;
    proteinMultiplier = 2.0;
  }

  const protein = Math.round(weight * proteinMultiplier);
  const fats = Math.round((targetCalories * 0.25) / 9);
  const carbs = Math.round((targetCalories - (protein * 4 + fats * 9)) / 4);

  // Localized recommendations
  const localBreakfast = country.toLowerCase().includes('india')
    ? ["3 Besan Chilla with spinach stuffing (approx. 400 kcal, 18g Protein)", "1 cup Greek Yogurt or Paneer Bhurji (approx. 150g, 15g Protein)"]
    : ["4 Egg Whites scrambled with 1 whole egg + spinach (approx. 220 kcal, 24g Protein)", "1 cup Oatmeal cooked in water, topped with sliced banana (approx. 300 kcal, 10g Protein)"];

  const localLunch = country.toLowerCase().includes('india')
    ? ["Brown Rice (150g) with Dal Tadka and Soya chunks bhurji (approx. 500 kcal, 30g Protein)", "Green salad with cucumber, tomato, and lime dressing"]
    : ["Grilled Chicken Breast (150g) cooked in olive oil (approx. 250 kcal, 40g Protein)", "Sweet Potato baked (150g) + Steamed Broccoli (approx. 200 kcal, 4g Protein)"];

  const localDinner = country.toLowerCase().includes('india')
    ? ["2 Whole Wheat Roti with Paneer Tikka (150g) + Mixed Vegetable Sabzi (approx. 550 kcal, 28g Protein)"]
    : ["Baked Salmon Fillet (150g) (approx. 320 kcal, 34g Protein)", "Large mixed greens salad with avocado dressing (approx. 200 kcal, 15g Fats)"];

  return {
    daily_calories_target: targetCalories,
    protein_grams: protein,
    carbs_grams: carbs,
    fats_grams: fats,
    dietary_notes: `Prioritize drinking 3.5L of water daily. Since your target is ${goal}, time your main carbohydrate intake around your training sessions to fuel high-intensity calisthenics progressions.`,
    meals: {
      breakfast: localBreakfast,
      lunch: localLunch,
      dinner: localDinner,
      snacks: ["1 Scoop Whey Protein Shake + 10-12 Almonds (approx. 250 kcal, 28g Protein)", "1 Medium Apple or Pear with 1 tbsp peanut butter (approx. 180 kcal)"]
    }
  };
}
