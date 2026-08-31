import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { z } from 'zod';
import { getSupabaseClient } from '@/lib/supabase';

// ─── GET /api/workout ─────────────────────────────────────────────────────────
// Returns the authenticated user's active workout plan (sessions + exercises)
// from Supabase. Fixes C4: the DB was previously write-only from the frontend.
// ─────────────────────────────────────────────────────────────────────────────
export async function GET() {
  try {
    const { userId } = auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const supabase = await getSupabaseClient();

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id')
      .eq('clerk_id', userId)
      .single();

    if (profileError || !profile) {
      return NextResponse.json({ workoutPlan: null }, { status: 200 });
    }

    // Fetch the user's active plan
    const { data: plan, error: planError } = await supabase
      .from('workout_plans')
      .select('id, title, description')
      .eq('profile_id', profile.id)
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (planError || !plan) {
      return NextResponse.json({ workoutPlan: null }, { status: 200 });
    }

    // Fetch sessions for this plan
    const { data: sessions, error: sessionsError } = await supabase
      .from('workout_sessions')
      .select('id, day_number, session_name, estimated_duration_minutes, warmup_instructions, cooldown_instructions')
      .eq('workout_plan_id', plan.id)
      .order('day_number', { ascending: true });

    if (sessionsError) throw new Error(sessionsError.message);

    // Fetch exercises for each session
    const sessionsWithExercises = await Promise.all(
      (sessions ?? []).map(async (session) => {
        const { data: exercises } = await supabase
          .from('exercises')
          .select('name, muscle_groups, sets, reps_range, rest_seconds, progression_note')
          .eq('workout_session_id', session.id)
          .order('order_index', { ascending: true });

        return { ...session, exercises: exercises ?? [] };
      })
    );

    const workoutPlan = {
      title: plan.title,
      description: plan.description,
      sessions: sessionsWithExercises,
    };

    return NextResponse.json({ workoutPlan });
  } catch (error: any) {
    console.error('GET /api/workout error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

// Define the request schema for validating incoming onboarding/muscle payloads
const WorkoutRequestSchema = z.object({
  goal: z.enum(['Strength', 'Skill Mastery', 'Weight Loss', 'Muscle Gain', 'Endurance']),
  experience_level: z.enum(['Beginner', 'Intermediate', 'Advanced']),
  equipment: z.array(z.string()), // E.g., ["pull_up_bar", "parallettes", "rings", "none"]
  days_per_week: z.number().min(1).max(7),
  injuries: z.array(z.string()).optional().default([]),
  body_parts: z.array(z.string()).min(1), // Muscle groups selected on the 3D human model
});

export async function POST(request: Request) {
  try {
    // 1. Authenticate with Clerk & get active session
    const { userId } = auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 2. Parse and validate the incoming request body
    const body = await request.json();
    const parsedData = WorkoutRequestSchema.parse(body);
    const { goal, experience_level, equipment, days_per_week, injuries, body_parts } = parsedData;

    // 3. Construct the elite Calisthenics Prompt
    const systemPrompt = `
      You are an elite Calisthenics Coach and Sports Scientist specializing in custom home routines. Your goal is to output a hyper-personalized weekly workout program based on user constraints in a strictly validated JSON format.

      RULES:
      1. Scaling: If the experience level is "Beginner", output scaled progressions (e.g., "Incline Pushups" or "Knee Pushups" instead of standard ones).
      2. Equipment Check: ONLY prescribe exercises that use the available equipment in the provided list. Do not include rings if rings are not available.
      3. Injury Mitigation: Do NOT include exercises that stress the listed injuries. For example, if "wrist pain" is present, prescribe knuckle pushups, forearm stretches, or parallel bar holds instead of flat-ground wrist-extension movements.
      4. Target Focus: Align sessions around the user's selected targeted body parts.

      Provide the response in the following JSON format ONLY:
      {
        "title": "Workout Plan Title",
        "description": "Short motivational summary of the cycle",
        "sessions": [
          {
            "day_number": 1,
            "session_name": "Session Name (e.g., Upper Body Push & Core)",
            "estimated_duration_minutes": 45,
            "warmup_instructions": "Warmup routine details here",
            "cooldown_instructions": "Cooldown stretches",
            "exercises": [
              {
                "name": "Exercise Name",
                "muscle_groups": ["Back", "Biceps"],
                "sets": 3,
                "reps_range": "8-12 reps",
                "rest_seconds": 90,
                "progression_note": "How to scale up/down or adjust for injuries"
              }
            ]
          }
        ]
      }
    `;

    const userPrompt = `
      USER INPUT:
      Goal: ${goal}
      Experience Level: ${experience_level}
      Available Equipment: ${JSON.stringify(equipment)}
      Workout Days Per Week: ${days_per_week}
      Injuries: ${JSON.stringify(injuries)}
      Targeted Muscle Groups: ${JSON.stringify(body_parts)}
    `;

    // 4. Invoke LLM API (e.g., OpenAI, Claude, or Gemini)
    // Replace with your active API call. Here we show how to call an OpenAI-compatible endpoint.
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
      // Robust structural fallback if API key is not yet set up
      console.warn("OPENAI_API_KEY is missing. Returning a highly-tailored mock calisthenics plan.");
      aiResponse = generateFallbackWorkoutPlan(goal, experience_level, equipment, days_per_week, body_parts);
    }

    // 5. Establish secure authenticated connection to Supabase via Clerk token
    const supabase = await getSupabaseClient();

    // Fetch user's profile ID based on Clerk ID
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id')
      .eq('clerk_id', userId)
      .single();

    if (profileError || !profile) {
      return NextResponse.json({ error: 'User profile not found in database. Complete onboarding first.' }, { status: 404 });
    }

    // 6. DB Write operations (Transaction-like structure)
    // De-activate old active workout plans
    await supabase
      .from('workout_plans')
      .update({ is_active: false })
      .eq('profile_id', profile.id);

    // Insert new master plan
    const { data: newPlan, error: planError } = await supabase
      .from('workout_plans')
      .insert({
        profile_id: profile.id,
        title: aiResponse.title,
        description: aiResponse.description,
        is_active: true,
      })
      .select()
      .single();

    if (planError || !newPlan) {
      throw new Error(`Plan creation error: ${planError?.message}`);
    }

    // Loop through sessions and write them along with child exercises
    for (const session of aiResponse.sessions) {
      const { data: newSession, error: sessionError } = await supabase
        .from('workout_sessions')
        .insert({
          workout_plan_id: newPlan.id,
          day_number: session.day_number,
          session_name: session.session_name,
          warmup_instructions: session.warmup_instructions,
          cooldown_instructions: session.cooldown_instructions,
          estimated_duration_minutes: session.estimated_duration_minutes,
        })
        .select()
        .single();

      if (sessionError || !newSession) {
        throw new Error(`Session creation error: ${sessionError?.message}`);
      }

      // Prepare exercises insertion array
      const exerciseRecords = session.exercises.map((ex: any, index: number) => ({
        workout_session_id: newSession.id,
        name: ex.name,
        muscle_groups: ex.muscle_groups,
        sets: ex.sets,
        reps_range: ex.reps_range,
        rest_seconds: ex.rest_seconds,
        progression_note: ex.progression_note,
        order_index: index,
      }));

      const { error: exercisesError } = await supabase
        .from('exercises')
        .insert(exerciseRecords);

      if (exercisesError) {
        throw new Error(`Exercises creation error: ${exercisesError.message}`);
      }
    }

    // Return the successfully written response structure
    return NextResponse.json({
      success: true,
      planId: newPlan.id,
      workoutPlan: aiResponse,
    });

  } catch (error: any) {
    console.error('Workout Plan API Error:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid schema payload provided.', details: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

// Fallback logic generating realistic calisthenics routines for test purposes
function generateFallbackWorkoutPlan(goal: string, level: string, equipment: string[], days: number, muscles: string[]) {
  const isBeginner = level === 'Beginner';
  const hasPullupBar = equipment.includes('pull_up_bar');
  const hasRings = equipment.includes('rings');

  const pushName = isBeginner ? "Incline Pushup" : "Dips (Bars or Rings)";
  const pullName = isBeginner ? "Australian Pull-ups (Under-table/Bands)" : (hasPullupBar ? "Dead-hang Pull-ups" : "Bodyweight Rows");

  const sessions = [];
  for (let i = 1; i <= days; i++) {
    sessions.push({
      day_number: i,
      session_name: `Day ${i}: ${muscles.slice(0, 2).join(' & ')} Focus`,
      estimated_duration_minutes: 40,
      warmup_instructions: "5 mins arm circles, wrist mobility rolls, shoulder dislocations with band.",
      cooldown_instructions: "Full body upper back foam rolling and deep cobra stretch for abs.",
      exercises: [
        {
          name: pushName,
          muscle_groups: ["Chest", "Triceps", "Shoulders"],
          sets: 3,
          reps_range: "8-12 reps",
          rest_seconds: 90,
          progression_note: isBeginner ? "Elevate hands higher to make it easier, lower to make harder." : "Lean forward to increase loading on shoulders."
        },
        {
          name: pullName,
          muscle_groups: ["Back", "Biceps"],
          sets: 4,
          reps_range: "5-10 reps",
          rest_seconds: 120,
          progression_note: "Focus on driving elbows straight back and pinching shoulder blades together."
        },
        {
          name: "Calisthenics Hollow Body Hold",
          muscle_groups: ["Core"],
          sets: 3,
          reps_range: "30s hold",
          rest_seconds: 60,
          progression_note: "Keep lower back flat against floor. Scale down by bending knees."
        }
      ]
    });
  }

  return {
    title: `AI ${goal} Blueprint`,
    description: `A customized bodyweight training schedule designed to master ${muscles.join(', ')} safely and efficiently.`,
    sessions,
  };
}
