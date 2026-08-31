// Shared TypeScript types — single source of truth for the entire app.
// Import these everywhere instead of using `any` or redefining inline.

// ─── Workout ──────────────────────────────────────────────────────────────────

export type Goal =
  | 'Strength'
  | 'Skill Mastery'
  | 'Weight Loss'
  | 'Muscle Gain'
  | 'Endurance';

export type ExperienceLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type Equipment =
  | 'none'
  | 'pull_up_bar'
  | 'rings'
  | 'parallettes'
  | 'resistance_bands';

export type BodyPart =
  | 'Chest'
  | 'Back'
  | 'Shoulders'
  | 'Arms'
  | 'Core'
  | 'Legs';

export type ActivityLevel =
  | 'Sedentary'
  | 'Lightly Active'
  | 'Moderately Active'
  | 'Very Active';

export type EnergyLevel = 'Low' | 'Medium' | 'High';

// ─── Exercise / Session / Plan ────────────────────────────────────────────────

export interface Exercise {
  name: string;
  muscle_groups: string[];
  sets: number;
  reps_range: string;
  rest_seconds: number;
  progression_note: string;
}

export interface WorkoutSession {
  day_number: number;
  session_name: string;
  estimated_duration_minutes: number;
  warmup_instructions: string;
  cooldown_instructions: string;
  exercises: Exercise[];
}

export interface WorkoutPlan {
  title: string;
  description: string;
  sessions: WorkoutSession[];
}

// ─── Nutrition ────────────────────────────────────────────────────────────────

export interface MealOptions {
  breakfast: string[];
  lunch: string[];
  dinner: string[];
  snacks: string[];
}

export interface DietPlan {
  daily_calories_target: number;
  protein_grams: number;
  carbs_grams: number;
  fats_grams: number;
  dietary_notes: string;
  meals: MealOptions;
}

// ─── Onboarding ───────────────────────────────────────────────────────────────

export interface OnboardingData {
  display_name: string;
  goal: Goal | null;
  experience_level: ExperienceLevel | null;
  equipment: Equipment[];
  days_per_week: number;
  injuries: string[];
  body_parts: BodyPart[];
  // Nutrition inputs (collected in Step 5)
  weight_kg: number;
  activity_level: ActivityLevel | null;
  country: string;
}

// ─── App State (localStorage) ─────────────────────────────────────────────────

export interface StoredAppState {
  workoutPlan: WorkoutPlan | null;
  dietPlan: DietPlan | null;
  displayName: string;
  onboardingData: Partial<OnboardingData> | null;
  lastUpdated: string; // ISO timestamp
}

// ─── Storage helpers ──────────────────────────────────────────────────────────

const STORAGE_KEY = 'flexplan_state';

export function saveAppState(state: Partial<StoredAppState>): void {
  if (typeof window === 'undefined') return;
  try {
    const existing = loadAppState();
    const merged: StoredAppState = {
      ...existing,
      ...state,
      lastUpdated: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
  } catch (e) {
    console.warn('[FlexPlan] Failed to save to localStorage:', e);
  }
}

export function loadAppState(): StoredAppState {
  if (typeof window === 'undefined') {
    return {
      workoutPlan: null,
      dietPlan: null,
      displayName: 'Athlete',
      onboardingData: null,
      lastUpdated: '',
    };
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        workoutPlan: null,
        dietPlan: null,
        displayName: 'Athlete',
        onboardingData: null,
        lastUpdated: '',
      };
    }
    return JSON.parse(raw) as StoredAppState;
  } catch (e) {
    console.warn('[FlexPlan] Failed to read from localStorage:', e);
    return {
      workoutPlan: null,
      dietPlan: null,
      displayName: 'Athlete',
      onboardingData: null,
      lastUpdated: '',
    };
  }
}
