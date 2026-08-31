# FlexPlan: AI-Powered Calisthenics Workout & Diet Planner
### Comprehensive Product Specification, Database Schema, and System Architecture

FlexPlan is a next-generation SaaS application designed for home calisthenics trainees. It bridges the gap between interactive 3D anatomy visualization and generative AI to deliver hyper-personalized workout structures and tailored nutrition guides. 

This document serves as the **complete, implementation-ready product specification** and development blueprint.

---

## 1. Product Overview

FlexPlan is a premium web application designed to help trainees achieve mastery over their body weight. Calisthenics (bodyweight training) is highly customizable, yet most training apps offer rigid, generic templates. FlexPlan solves this by letting users interactively click on a **3D interactive body model** to highlight target muscle groups, input their current equipment, experience level, weekly availability, and pre-existing injuries, and immediately receive a custom, AI-engineered weekly progression plan alongside a calibrated nutrition guide.

The platform is designed to look and feel exceptionally premium: employing a deep, sleek space-gray and neon HSL design system, responsive glassmorphism containers, smooth animations, and an interactive React Three Fiber 3D viewport. Built on a unified, high-performance tech stack (Next.js + Clerk + Supabase + Tailwind + Three.js), FlexPlan guarantees sub-second page loads, secure role-based data isolation, and instant AI generation loops.

---

## 2. User Personas

### 🧑‍💻 Persona A: "The Novice Trainee" (Beginner)
* **Name**: Leo, 24, Software Support Specialist
* **Goals**: Build foundational upper-body strength, achieve his first clean pull-up, lose 5kg of body fat.
* **Pain Points**: Easily intimidated by gym environments; doesn't know how to scale bodyweight exercises (e.g., cannot do regular pushups or pull-ups yet).
* **Equipment**: Pull-up bar only.
* **FlexPlan Value**: Onboarding scales exercises down to incline pushups and band-assisted pull-ups. The 3D body selector lets him visualize which muscles are working.

### 🤸 Persona B: "The Skill Hunter" (Intermediate / Advanced)
* **Name**: Maya, 29, Graphic Designer
* **Goals**: Master advanced calisthenics skills (Handstand, Planche, Front Lever).
* **Pain Points**: Regular fitness apps don't support skill progressions, straight-arm/bent-arm conditioning splits, or wrist-strengthening routines.
* **Equipment**: Parallettes, gymnastic rings, resistance bands.
* **FlexPlan Value**: Selects "shoulders/core" and selects "injury: wrist stiffness" to receive a tailored progression plan complete with wrist prep and straight-arm leans.

### ⏱️ Persona C: "The Time-Poor Professional" (Busy)
* **Name**: Marcus, 38, Operations Director & Father of Two
* **Goals**: Maintain muscle mass, stay lean, and improve mobility.
* **Pain Points**: Has only 20–30 minutes, 3 mornings a week. Cannot travel to a gym.
* **Equipment**: Zero equipment (pure floor-based calisthenics).
* **FlexPlan Value**: The AI structures dense, time-efficient supersets (e.g., density training) that require no setup or equipment.

### 🤕 Persona D: "The Recovering Athlete" (Injured / Specific Needs)
* **Name**: Sarah, 31, Marathon Runner
* **Goals**: Keep active, strengthen core and upper body while recovering from a knee meniscus tear.
* **Pain Points**: General workouts contain squats and lunges which she must avoid.
* **Equipment**: Full home gym set (Rings, Parallettes, Pull-up Bar, Resistance Bands).
* **FlexPlan Value**: Onboarding excludes "legs" and logs "knee meniscus tear". The AI filters out lower-body stress, focus-generating upper body push/pull routines.

---

## 3. Core Feature List

### 🔒 3.1. Clerk-Based Auth & Instant Profile Provisioning
* **Sign-up & Sign-in**: Streamlined auth via Clerk with social logins (Google, GitHub) and email/password.
* **Automated Webhook Sync**: On user registration, a Clerk webhook triggers a Supabase Edge Function to provision a new row in the `profiles` table, maintaining identity integrity.
* **Session Persistence**: Middleware-protected route hierarchies keep unauthorized users out of the active dashboard.

### 📝 3.2. Hyper-Personalized Onboarding Form
A multi-step, animated onboarding interface collecting:
* **Goal**: Strength, Skill Master, Weight Loss, Muscle Gain, Endurance.
* **Experience Level**: Beginner (0-6 months), Intermediate (6-24 months), Advanced (2+ years).
* **Equipment Inventory**: Bodyweight only, Pull-up Bar, Gymnastic Rings, Parallettes, Resistance Bands.
* **Availability**: 2, 3, 4, or 5 days per week.
* **Injuries & Exclusions**: Text/tag input (e.g., wrist pain, lower back stiffness, knee injury).

### 🧍 3.3. Interactive 3D Body-Part Selector
* **Core View**: A fully interactive 3D anatomical human model rendered in a canvas via React Three Fiber (R3F) and `@react-three/drei`.
* **Interaction**: Trainees hover to highlight and click to select/deselect specific muscle groups (Chest, Back, Shoulders, Arms, Core, Legs).
* **Visual States**: Selected parts glow with a customized cyber-cyan HSL outline. The model rotates seamlessly with touch/mouse drag controls.
* **Integration**: The active selection is saved to local state and bundled into the workout generation payload.

### 🤖 3.4. AI-Engineered Workout & Diet Generation
* **Workout Generator**: Calls a serverless API route using structured LLM outputs to generate a weekly split with highly descriptive exercises, scaled progressions, sets, reps, rest periods, and warmups.
* **Diet & Nutrition Panel**: Computes calculated basal metabolic rates (BMR) and daily targets (TDEE). Generates a personalized daily calorie cap, macro breakdowns, and a curated meal block list tailored to the user's regional food preferences.

### 📈 3.5. Interactive Progress Tracking
* **Completion Logs**: Trainees mark workouts and individual exercises as "done".
* **Progress Badges**: Visual indicators demonstrating workout streak metrics.
* **History Tab**: Simple audit trail detailing completion ratios and historical session structures.

---

## 4. Supabase Database Schema

Below is the production-grade PostgreSQL schema tailored for Supabase. It includes relational integrity, automatic `updated_at` timestamp triggers, and Row-Level Security (RLS) policies linking users securely to their Clerk user IDs.

```sql
-- =========================================================================
-- SYSTEM SETUP: EXTENSIONS & SCHEMAS
-- =========================================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =========================================================================
-- 1. PROFILES TABLE (Linked directly to Clerk Auth ID)
-- =========================================================================
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    clerk_id VARCHAR(255) UNIQUE NOT NULL,
    email VARCHAR(255) NOT NULL,
    display_name VARCHAR(100),
    avatar_url TEXT,
    
    -- Onboarding parameters
    goal VARCHAR(50) CHECK (goal IN ('Strength', 'Skill Mastery', 'Weight Loss', 'Muscle Gain', 'Endurance')),
    experience_level VARCHAR(50) CHECK (experience_level IN ('Beginner', 'Intermediate', 'Advanced')),
    equipment TEXT[] DEFAULT '{}', -- E.g., ['pull_up_bar', 'parallettes', 'rings']
    days_per_week INT CHECK (days_per_week BETWEEN 1 AND 7),
    injuries TEXT[] DEFAULT '{}',
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Enable RLS on Profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
CREATE POLICY "Users can view their own profile"
    ON public.profiles FOR SELECT
    USING (clerk_id = auth.jwt() ->> 'sub');

CREATE POLICY "Users can update their own profile"
    ON public.profiles FOR UPDATE
    USING (clerk_id = auth.jwt() ->> 'sub');

-- =========================================================================
-- 2. WORKOUT PLANS TABLE (Master Weekly Routine Container)
-- =========================================================================
CREATE TABLE public.workout_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    title VARCHAR(150) NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.workout_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own workout plans"
    ON public.workout_plans FOR ALL
    USING (profile_id IN (
        SELECT id FROM public.profiles WHERE clerk_id = auth.jwt() ->> 'sub'
    ));

-- =========================================================================
-- 3. WORKOUT SESSIONS TABLE (Daily Workouts within a Plan)
-- =========================================================================
CREATE TABLE public.workout_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workout_plan_id UUID REFERENCES public.workout_plans(id) ON DELETE CASCADE NOT NULL,
    day_number INT NOT NULL, -- E.g., Day 1, Day 2, Day 3
    session_name VARCHAR(150) NOT NULL, -- E.g., "Upper Body Push & Core"
    warmup_instructions TEXT,
    cooldown_instructions TEXT,
    estimated_duration_minutes INT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.workout_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own workout sessions"
    ON public.workout_sessions FOR ALL
    USING (workout_plan_id IN (
        SELECT wp.id FROM public.workout_plans wp
        JOIN public.profiles p ON wp.profile_id = p.id
        WHERE p.clerk_id = auth.jwt() ->> 'sub'
    ));

-- =========================================================================
-- 4. EXERCISES TABLE (Individual Exercises within a Session)
-- =========================================================================
CREATE TABLE public.exercises (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workout_session_id UUID REFERENCES public.workout_sessions(id) ON DELETE CASCADE NOT NULL,
    name VARCHAR(150) NOT NULL,
    muscle_groups TEXT[] NOT NULL, -- E.g., ['Chest', 'Triceps']
    sets INT NOT NULL,
    reps_range VARCHAR(50), -- E.g., "8-12 reps" or "30s hold"
    rest_seconds INT NOT NULL DEFAULT 90,
    progression_note TEXT,
    order_index INT NOT NULL, -- Sorting index for ordering exercises in the UI
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.exercises ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own exercises"
    ON public.exercises FOR ALL
    USING (workout_session_id IN (
        SELECT ws.id FROM public.workout_sessions ws
        JOIN public.workout_plans wp ON ws.workout_plan_id = wp.id
        JOIN public.profiles p ON wp.profile_id = p.id
        WHERE p.clerk_id = auth.jwt() ->> 'sub'
    ));

-- =========================================================================
-- 5. DIETS TABLE (Personalized Nutrition Guides)
-- =========================================================================
CREATE TABLE public.diets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    daily_calories_target INT NOT NULL,
    protein_grams INT NOT NULL,
    carbs_grams INT NOT NULL,
    fats_grams INT NOT NULL,
    meal_recommendations JSONB NOT NULL, -- Structured array of meal templates
    dietary_notes TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.diets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own diets"
    ON public.diets FOR ALL
    USING (profile_id IN (
        SELECT id FROM public.profiles WHERE clerk_id = auth.jwt() ->> 'sub'
    ));

-- =========================================================================
-- 6. COMPLETED SESSIONS TABLE (Progress History Log)
-- =========================================================================
CREATE TABLE public.completed_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    workout_session_id UUID REFERENCES public.workout_sessions(id) ON DELETE SET NULL,
    completed_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    performance_rating INT CHECK (performance_rating BETWEEN 1 AND 5), -- 1: Exhausted, 5: Excellent
    user_notes TEXT
);

ALTER TABLE public.completed_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own completed logs"
    ON public.completed_sessions FOR ALL
    USING (profile_id IN (
        SELECT id FROM public.profiles WHERE clerk_id = auth.jwt() ->> 'sub'
    ));

-- =========================================================================
-- AUTOMATED TRIGGERS FOR TIMESTAMP UPDATES
-- =========================================================================
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_profiles_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_workout_plans_updated_at
BEFORE UPDATE ON public.workout_plans
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_diets_updated_at
BEFORE UPDATE ON public.diets
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
```

---

## 5. API Route Architecture & Secure Authentication Handshake

For rapid iteration, lower maintenance, and perfect type safety, we implement **Next.js App Router API Route Handlers** (written in TypeScript) integrated with the **Supabase JS Client** using Clerk JWTs.

### 5.1. Authentication & Security Flow
To execute queries on Supabase with Row-Level Security (RLS) active, the API Routes must construct an authenticated Supabase client using the authenticated user's Clerk JWT.

```mermaid
sequenceDiagram
    autonumber
    actor User as Client (Next.js)
    participant Clerk as Clerk Auth
    participant API as Next.js API Route (/api/workout)
    participant LLM as OpenAI / LLM API
    participant DB as Supabase DB

    User->>Clerk: Request Session Token (Supabase compatible)
    Clerk-->>User: Return Clerk JWT Token
    User->>API: POST /api/workout (Payload + Auth Header: Bearer <JWT>)
    
    rect rgb(20, 20, 30)
        note right of API: Security Handshake
        API->>API: Extract JWT from Header & Verify
        API->>DB: Instantiate Supabase Client & Inject Clerk JWT
    end

    API->>LLM: Forward Prompts & Structural Instructions
    LLM-->>API: Return Structured JSON (Workout Plan)
    
    API->>DB: Write Plan, Sessions, and Exercises to DB under User Profile
    DB-->>API: Confirm DB Writes (Verified by RLS)
    
    API-->>User: Return Generated Workout Plan JSON
```

### 5.2. Clerk-Supabase JWT Security Configuration
To configure this:
1. In the Clerk Dashboard, create a **Supabase JWT Template**. This will configure Clerk to sign JWTs containing claims expected by Supabase.
2. In the Next.js API Route, read the Clerk Auth header and pass it to the Supabase client:
```typescript
import { auth } from '@clerk/nextjs/server';
import { createClient } from '@supabase/supabase-js';

export async function getSupabaseClient() {
  const { getToken } = auth();
  const supabaseToken = await getToken({ template: 'supabase' });

  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      global: {
        headers: {
          Authorization: `Bearer ${supabaseToken}`,
        },
      },
    }
  );
}
```

---

## 6. LLM Prompt Templates

To enforce strict, structured outputs, we utilize standard OpenAI/Claude-style JSON schemas in the system prompt.

### 6.1. AI Workout Plan Prompt Template

```markdown
SYSTEM PROMPT:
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
      "session_name": "Session Name (e.g., Upper Body Pull Core)",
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

USER INPUT:
Goal: {goal}
Experience Level: {experience_level}
Available Equipment: {equipment}
Workout Days Per Week: {days_per_week}
Injuries: {injuries}
Targeted Muscle Groups: {body_parts}
```

### 6.2. AI Diet & Nutrition Prompt Template

```markdown
SYSTEM PROMPT:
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

USER INPUT:
Goal: {goal}
Weight: {weight_kg} kg
Activity Level: {activity_level} (Sedentary, Lightly Active, Moderately Active, Very Active)
Primary Country/Region: {country}
```

---

## 7. Interactive UI flow (5 Main Screens)

The dashboard will utilize a cyber-minimalistic layout featuring a midnight-dark background (`#0A0A0C`), sleek border borders with glow effects, neon highlights, and robust glassmorphic sidebars.

### 📱 7.1. Landing & Marketing Gateway
* **Visuals**: A high-impact hero section with particle effects, bold futuristic headings ("Master Your Bodyweight, Guided by AI"), and an embedded animated interactive 3D handstand wireframe.
* **CTAs**: Interactive "Get Started" and "Login" buttons that smoothly route directly into Clerk's onboarding gateway.

### 📝 7.2. Clerk Authentication & Animated Onboarding
* **Flow**: Instant account sign-up followed by a gorgeous 4-step wizard interface.
* **Animations**: Fade-in multi-step sliders using `framer-motion`. Users choose their experience level (represented by clean vector cards), log equipment checklist, and type in potential injuries.

### 🧍 7.3. Interactive 3D Body Selector Canvas
* **Interaction**: A full-page, clean layout housing a 3D anatomical model centering the canvas viewport.
* **Sidebar Controls**: A collapsible panel displaying selected muscle groups and validation checkers.
* **Glow Engine**: Hovering over a muscle group highlights the bounding mesh, while selection turns it into a pulsing digital cyan hue. Click "Generate Blueprint" to trigger the API calls.

### 📅 7.4. Interactive Workout Plan Dashboard
* **Main Canvas**: A horizontal calendar ribbon (Day 1, Day 2, Day 3...) with detailed cards for exercises.
* **Dynamic Details**: Clicking an exercise opens a modal displaying progression advice, video demonstration prompts, and an interactive checklist to "Log Completed Sets".
* **State Check**: Sparkles and checkmarks decorate completed sessions, linking logs immediately to Supabase via RLS.

### 🥗 7.5. Calibrated Nutrition & Macro Panel
* **Visuals**: A sleek rings visualization showing Target Macros (Carbs, Protein, Fats) alongside current calculations.
* **Layout**: A 3-column meal card grid displaying personalized suggestions for Breakfast, Lunch, Dinner, and Snacks.
* **Actionables**: Simple toggles to recalculate profiles or update target weight metrics.

---

## 8. Tech-Stack Justification

| Technology | Purpose | Strategic Advantage for FlexPlan |
| :--- | :--- | :--- |
| **Next.js 14+ (App Router)** | Core Application Framework | Server-Side Rendering (SSR) for blazing-fast initial load times, API routing colocated directly within the app folder, and premium SEO setups. |
| **TypeScript** | Type-Safe Architecture | Eradicates runtime errors, enforces strict Zod payload checking, and allows shared interfaces between LLM outputs, DB rows, and UI components. |
| **Clerk Auth** | Identity & Session Control | State-of-the-art authentication out-of-the-box. Provides a robust user-management dashboard, premium components, and secure JWT propagation. |
| **Supabase** | Cloud Postgres & RLS | Instant relational setup with Row-Level Security ensuring strict multi-tenant sandboxing. Easily scaled to real-time sync and pgvector support. |
| **Tailwind CSS** | Styling & Theme System | Rapid styling using modular Tailwind classes. Enables customizable dark-modes, premium animations, and glassmorphic designs out-of-the-box. |
| **React Three Fiber (R3F)** | Interactive 3D Viewport | Brings complex WebGL/Three.js setups to life using clean React components. Essential for rendering the muscle-targeting selector with high performance. |

---

## 9. Next.js File Structure Blueprint

```text
flexplan/
├── public/
│   └── models/               # Contains the 3D human anatomy glTF/glb models
├── src/
│   ├── app/
│   │   ├── layout.tsx        # Standard Clerk and Theme providers wrapper
│   │   ├── page.tsx          # Premium landing page
│   │   ├── onboarding/       # Multi-step animated onboarding wizard
│   │   │   └── page.tsx
│   │   ├── dashboard/        # Main protected dashboard layout
│   │   │   ├── layout.tsx    # Left-hand floating navigation & stats header
│   │   │   ├── page.tsx      # Combined workout dashboard (weekly view)
│   │   │   ├── selector/     # 3D body selector view
│   │   │   │   └── page.tsx
│   │   │   └── nutrition/    # Diet and food recommendation tab
│   │   │       └── page.tsx
│   │   └── api/
│   │       ├── workout/
│   │       │   └── route.ts  # POST API for AI workout generation
│   │       └── diet/
│   │           └── route.ts  # POST API for AI nutrition recommendations
│   ├── components/
│   │   ├── ui/               # shadcn/ui base elements (Button, Dialog, Accordion, etc.)
│   │   ├── 3d/
│   │   │   ├── BodyCanvas.tsx# Canvas & Lighting context
│   │   │   └── HumanModel.tsx# React Three Fiber model with mesh handlers
│   │   └── dashboard/
│   │       ├── WorkoutCard.tsx
│   │       └── NutritionRing.tsx
│   ├── lib/
│   │   ├── supabase.ts       # Authenticated Supabase client instance builder
│   │   └── utils.ts          # Custom helpers and Tailwind Merging
│   ├── middleware.ts         # Clerk global middleware protecting dashboard/* routes
│   └── styles/
│       └── globals.css       # Core Tailwind CSS custom styling systems
├── tsconfig.json
├── package.json
└── tailwind.config.ts
```
