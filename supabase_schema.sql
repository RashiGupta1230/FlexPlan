-- =========================================================================
-- FLEXPLAN: MINIMAL SUPABASE DATABASE SCHEMA SQL
-- Run this script directly in the Supabase SQL Editor to provision
-- all tables, indexes, Row-Level Security (RLS) policies, and hooks.
-- =========================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES TABLE
-- Maps 1:1 with Clerk Auth accounts.
CREATE TABLE IF NOT EXISTS public.profiles (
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

-- Enable Row-Level Security (RLS) on Profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Select policy: Users can only see their own profile
CREATE POLICY "Users can view their own profile"
    ON public.profiles FOR SELECT
    USING (clerk_id = auth.jwt() ->> 'sub');

-- Update policy: Users can only modify their own profile
CREATE POLICY "Users can update their own profile"
    ON public.profiles FOR UPDATE
    USING (clerk_id = auth.jwt() ->> 'sub');

-- Insert policy: Users can insert their own profile
CREATE POLICY "Users can insert their own profile"
    ON public.profiles FOR INSERT
    WITH CHECK (clerk_id = auth.jwt() ->> 'sub');


-- 2. WORKOUT PLANS TABLE
-- Container for weekly calisthenics routines.
CREATE TABLE IF NOT EXISTS public.workout_plans (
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


-- 3. WORKOUT SESSIONS TABLE
-- Individual daily workout schedules within a plan (e.g. Day 1, Day 2).
CREATE TABLE IF NOT EXISTS public.workout_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workout_plan_id UUID REFERENCES public.workout_plans(id) ON DELETE CASCADE NOT NULL,
    day_number INT NOT NULL,
    session_name VARCHAR(150) NOT NULL,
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


-- 4. EXERCISES TABLE
-- Actual exercises assigned to a daily workout session.
CREATE TABLE IF NOT EXISTS public.exercises (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workout_session_id UUID REFERENCES public.workout_sessions(id) ON DELETE CASCADE NOT NULL,
    name VARCHAR(150) NOT NULL,
    muscle_groups TEXT[] NOT NULL,
    sets INT NOT NULL,
    reps_range VARCHAR(50),
    rest_seconds INT NOT NULL DEFAULT 90,
    progression_note TEXT,
    order_index INT NOT NULL,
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


-- 5. DIETS TABLE
-- Tailored macros and meals dynamically parsed from the diet LLM prompt.
CREATE TABLE IF NOT EXISTS public.diets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    daily_calories_target INT NOT NULL,
    protein_grams INT NOT NULL,
    carbs_grams INT NOT NULL,
    fats_grams INT NOT NULL,
    meal_recommendations JSONB NOT NULL,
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


-- 6. COMPLETED SESSIONS TABLE
-- Historical log to track finished workouts.
CREATE TABLE IF NOT EXISTS public.completed_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    workout_session_id UUID REFERENCES public.workout_sessions(id) ON DELETE SET NULL,
    completed_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    performance_rating INT CHECK (performance_rating BETWEEN 1 AND 5),
    user_notes TEXT
);

ALTER TABLE public.completed_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own completed logs"
    ON public.completed_sessions FOR ALL
    USING (profile_id IN (
        SELECT id FROM public.profiles WHERE clerk_id = auth.jwt() ->> 'sub'
    ));


-- =========================================================================
-- DATABASE HELPER TRIGGERS (Auto-updates timestamps)
-- =========================================================================
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER set_profiles_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE OR REPLACE TRIGGER set_workout_plans_updated_at
BEFORE UPDATE ON public.workout_plans
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE OR REPLACE TRIGGER set_diets_updated_at
BEFORE UPDATE ON public.diets
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
