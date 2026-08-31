# FlexPlan — Senior Engineering & UX Audit Report
**Reviewer:** Senior Engineer (15 YOE) + UX Designer Brainstorm  
**Date:** May 24, 2026  
**Severity:** 🔴 Critical · 🟠 High · 🟡 Medium · 🟢 Low

---

## Executive Summary

The project has a solid architectural concept and a genuinely attractive dark-mode UI. However, it currently functions more like a **well-styled prototype** than a shippable product. There are 4 critical issues that would cause immediate production failures, 9 high-severity UX/functional gaps that would cause user abandonment, and numerous medium/low issues affecting code quality, accessibility, and maintainability.

---

## 🔴 CRITICAL — Production Blockers

### C1. The `Goals` page doesn't exist → Hard 404 crash
**File:** `src/app/dashboard/goals/` — **does not exist**

The bottom nav has a "Goals" tab linking to `/dashboard/goals`, which will throw a Next.js 404 for every user. The `dashboard/page.tsx` also has a "View Goals" quick link to the same missing route. **Any user who taps "Goals" crashes out of the app.**

```
/dashboard/goals → FILE NOT FOUND
```

**Fix:** Create `src/app/dashboard/goals/page.tsx`

---

### C2. Diet API call uses hardcoded user data — never personalized
**File:** `src/app/dashboard/stats/page.tsx` → Line 113–118

```typescript
// ❌ HARDCODED — always sends "Muscle Gain", 75kg, "India" regardless of user
body: JSON.stringify({
  goal: "Muscle Gain",
  weight_kg: 75,
  activity_level: "Moderately Active",
  country: "India",
}),
```

The entire diet API is designed for personalization (takes `goal`, `weight_kg`, `activity_level`, `country`) but none of these values come from the onboarding flow or the user's profile. **Every user gets the same Indian diet plan.** The onboarding never even collects `weight_kg`, `activity_level`, or `country`.

**Fix:** Add these fields to onboarding Step 4, store them in `sessionStorage`, and read them back when calling the diet API.

---

### C3. `sessionStorage` — state is lost on page refresh / new tab
**Files:** All dashboard pages

The entire app state (workout plan, display name, diet plan) is stored in `sessionStorage`. This means:
- **Page refresh** → All data gone, user sees empty dashboard
- **Opening a new tab** → Data gone
- **Switching browsers** → Data gone
- **No plan detected** → Train page shows "No Workout Plan Yet" even if the user generated one yesterday

`sessionStorage` should only be used for **in-flight wizard state**, not for persisting generated plans. The plan must be fetched from **Supabase** (which already has the write logic) or at minimum **`localStorage`**.

```typescript
// ❌ Lost on refresh
sessionStorage.setItem("workoutPlan", JSON.stringify(result.workoutPlan));

// ✅ Fix option A: Read from Supabase via GET /api/workout
// ✅ Fix option B: At minimum, use localStorage
localStorage.setItem("workoutPlan", JSON.stringify(result.workoutPlan));
```

---

### C4. No GET endpoint for workout plan — Supabase writes are orphaned
**File:** `src/app/api/workout/route.ts`

The API **writes** workout plans to Supabase perfectly — but there's **no GET route** to read them back. This means:
- All the Supabase schema work (profiles, workout_plans, workout_sessions, exercises) is **never read back** into the UI
- The Supabase subscription key is used, RLS is configured, foreign keys are set — all wasted because there's no read path
- The `completed_sessions` table is written to by zero code anywhere

**Fix:** Add `GET` handlers to `/api/workout/route.ts` and `/api/diet/route.ts` that fetch the user's active plan.

---

## 🟠 HIGH — Functional & UX Gaps

### H1. Energy Check-In is purely decorative — no interaction
**File:** `src/app/dashboard/page.tsx` → Lines 103, 178–203

```typescript
// ❌ State is read-only, never changes
const [energyLevel] = useState<"Low" | "Medium" | "High">("High");

// The buttons render but clicking them does nothing
{(["Low", "Medium", "High"] as const).map((level) => (
  <div key={level} ...>  // ← This is a div, not a button
```

The check-in widget looks interactive but the `div` elements have no `onClick`. The `energyLevel` state has no setter exposed. A user tapping "Low" or "Medium" gets **zero feedback** — looks broken.

---

### H2. Rest timer has a React `useEffect` dependency bug — may fire infinitely
**File:** `src/app/dashboard/train/page.tsx` → Lines 59–72

```typescript
// ❌ Non-primitive expression as dependency — will cause infinite re-renders
useEffect(() => {
  if (restTimer !== null && restTimer > 0) {
    restRef.current = setInterval(...)
  }
  return () => { if (restRef.current) clearInterval(restRef.current); };
}, [restTimer !== null && restTimer > 0]); // ← Boolean expression, not stable ref
```

Passing a computed expression `(restTimer !== null && restTimer > 0)` as the dependency transitions from `false → true → false` on each tick, which can cause the effect to fire **on every second**, creating a **new interval without clearing the old one**. This leads to the timer counting faster than 1 second or erratic behavior.

**Fix:** The dependency should be `[restTimer]` or better, use a separate `useRef` boolean.

---

### H3. `workoutComplete` triggers when un-checking exercises (can undo completion)
**File:** `src/app/dashboard/train/page.tsx` → Lines 82–96

```typescript
const toggleExercise = (idx: number, ex: Exercise) => {
  setCompletedExercises((prev) => {
    const next = new Set(prev);
    if (next.has(idx)) {
      next.delete(idx);  // ← Un-checking an exercise
    } else {
      next.add(idx);
      setRestTimer(ex.rest_seconds);
    }
    // ❌ This check fires INSIDE the setter — runs on stale state
    if (session && next.size === session.exercises.length) setWorkoutComplete(true);
    return next;
  });
};
```

Two problems:
1. Calling `setWorkoutComplete` inside a state updater function is a **side effect inside a pure function** — React will warn and behavior is undefined in Strict Mode.
2. Unchecking an exercise after completing all of them should **not** keep the workout complete state — but it does because `workoutComplete` is never reset when exercises are un-checked.

---

### H4. Middleware protects only `/dashboard` — onboarding is completely unprotected
**File:** `src/middleware.ts` → Line 10

```typescript
export const config = {
  matcher: ['/dashboard/:path*'],  // ✅ Dashboard is protected
};
```

But `/onboarding` is publicly accessible with **no authentication gate**. A user who skips sign-in can complete onboarding, hit the API, and the API will return a 401. This gives the worst UX: the user fills out 6 steps, clicks "Generate My Plan", and only then gets told they need to log in.

**Fix:** Add `'/onboarding'` to the middleware matcher so unauthenticated users are redirected to sign-in first.

---

### H5. The `Ring` component is duplicated across 2 files — zero code reuse
**Files:** `dashboard/page.tsx` (Lines 7–68) and `dashboard/stats/page.tsx` (Lines 7–42)

The exact same `Ring` SVG component is copy-pasted in two separate files. When you need to change the stroke behavior, animation, or add accessibility labels, you have to update it in two places. This will drift over time.

**Fix:** Extract to `src/components/ui/Ring.tsx` and import it.

---

### H6. `useState` used for constants — misleading and wasteful
**File:** `src/app/dashboard/page.tsx` → Lines 97–103

```typescript
// ❌ These never change — they should be const, not useState
const [vitalityScore] = useState(75);
const [streak] = useState(12);
const [heartRate] = useState(72);
const [calories] = useState(842);
const [steps] = useState(8400);
const [sleep] = useState("7h 20m");
const [energyLevel] = useState<"Low" | "Medium" | "High">("High");
```

Using `useState` for values that never update wastes memory and creates a false impression that these are reactive/live values. They should be constants or come from a data-fetching hook.

---

### H7. `any` type used pervasively — destroys TypeScript's value
**Files:** Multiple dashboard pages

```typescript
const [workoutPlan, setWorkoutPlan] = useState<any>(null); // dashboard/page.tsx
const [plan, setPlan] = useState<any>(null);              // stats/page.tsx
const [dietPlan, setDietPlan] = useState<any>(null);      // stats/page.tsx
```

The workout API already returns a well-defined JSON schema. The types `WorkoutPlan`, `Session`, `Exercise` are correctly defined in `train/page.tsx` but not shared. Using `any` means TypeScript gives zero protection against accessing undefined properties, especially dangerous when parsing from `sessionStorage`.

**Fix:** Extract types to `src/types/index.ts` and import them everywhere.

---

### H8. No loading state when navigating to dashboard after onboarding
**File:** `src/app/onboarding/page.tsx` → `handleSubmit` function

After clicking "Generate My Plan", the API call takes several seconds. The user is redirected with `router.push("/dashboard")` immediately after the API resolves, but the dashboard reads from `sessionStorage` synchronously on mount. If the plan is large or there's any delay, the user sees the dashboard for a split second with empty/fallback state before data appears. There is no skeleton/loading state.

---

### H9. Diet generation collects no inputs from the user during onboarding
**Architecture gap**

The diet API (`/api/diet/route.ts`) requires:
- `weight_kg` ← **never collected in onboarding**
- `activity_level` ← **never collected in onboarding**  
- `country` ← **never collected in onboarding**

The onboarding collects `goal`, `experience_level`, `equipment`, `days_per_week`, `injuries`, `body_parts` — but none of the nutrition inputs. The "Stats" page sends hardcoded values to the diet API, making personalization impossible.

---

## 🟡 MEDIUM — Code Quality & UX Polish

### M1. Inline `style={{}}` used for 95% of styling — CSS classes exist but aren't used
Nearly every component uses inline `style={{}}` objects even though `globals.css` defines `.card`, `.badge`, `.btn`, etc. This causes:
- **React to re-create style objects on every render** (performance)
- **No browser caching** of computed styles
- **Impossible to override** with media queries
- Inconsistent application of the design system

### M2. Magic numbers everywhere — no design token consistency
```typescript
style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.05em" }}  // what size is this?
style={{ fontSize: 10, fontWeight: 700 }}  // different
style={{ fontSize: 12, fontWeight: 700 }}  // different again
```
Font sizes 9, 10, 11, 12, 13, 14, 15, 16, 18, 20, 22, 24, 26, 28, 32, 36, 40, 72 all appear inline. The CSS variables system in `globals.css` (`.text-h1`, `.text-h2`, `.text-body`, `.text-caption`) is defined but barely used.

### M3. `todaySession` always points to Day 1 — no concept of "today"
```typescript
// ❌ Always shows the first session regardless of what day it is
const todaySession = workoutPlan?.sessions?.[0];
```
There's no date-awareness. On Day 3 of the program, the user still sees "Day 1" content on the Today tab. The workout should derive the correct session from the user's `created_at` date and `day_number`.

### M4. Streak counter is hardcoded
```typescript
const streak = 12; // in dashboard/page.tsx
const streak = 12; // duplicated in stats/page.tsx (different variable, same value)
```
The `completed_sessions` Supabase table exists precisely to derive real streaks, but is never queried.

### M5. The "Mindset Review" text is broken/incomplete
```tsx
// stats/page.tsx line 248
<p>Confidence: <strong>Strong</strong> between HIT and</p>
```
The sentence cuts off mid-thought with "between HIT and" — this looks like placeholder copy that was never finished.

### M6. `"use client"` on every page — no server components used
Every page and even the layout is a client component. This means:
- The initial HTML is empty (bad for SEO and LCP)
- No server-side data fetching
- No streaming
- All bundle JS ships to the client even for static content

The landing page (`page.tsx`) in particular should be a **pure server component** — it has no hooks, no interactivity, just static HTML.

### M7. `<a href="#">` used for "View All" — navigates to page top
```tsx
// stats/page.tsx line 207
<a href="#" className="section-link">View All</a>
```
`href="#"` scrolls to the top of the page. It should either link to a real route or use a `<button>` to open a modal.

### M8. No `aria-label` on the Ring SVG — invisible to screen readers
The SVG ring charts have no accessible descriptions. A screen reader will either skip them or read garbled path data.

### M9. Onboarding form has no keyboard navigation support
The `option-btn` elements in onboarding are `<button>` elements (good), but the muscle group grid uses `style={{ position: 'absolute' }}` for the checkmark without a proper `role="checkbox"` or `aria-checked` state.

---

## 🟢 LOW — Minor Polish & DX

| # | Issue | File |
|---|-------|------|
| L1 | `todaySession` variable declared but never used (only `workoutPlan.sessions[0]` content is used indirectly) | `dashboard/page.tsx:113` |
| L2 | `vitalityScore` declared twice — once in `dashboard/page.tsx` and again in `stats/page.tsx` as a `const` (unused) | `stats/page.tsx:96` |
| L3 | The workout badge always says "STRENGTH" regardless of the user's actual goal | `dashboard/page.tsx:212` |
| L4 | `handleDayChange` resets timer when switching days mid-workout — no confirmation dialog | `train/page.tsx:105-112` |
| L5 | No `<title>` tag per-page — all pages inherit the root layout title | All dashboard pages |
| L6 | `favicon.ico` uses the default Next.js favicon — no custom branding | `app/favicon.ico` |
| L7 | `CLAUDE.md` has only 11 bytes — likely empty or stale | `CLAUDE.md` |
| L8 | No error boundary around dashboard pages — unhandled JS errors show blank white screen | Architecture |
| L9 | Rest timer can start even before `workoutStarted === true` if an exercise card is tapped | `train/page.tsx:332` |
| L10 | `Ring` component ignores `aria-label` for the SVG progress bars — bad for accessibility | `dashboard/page.tsx`, `stats/page.tsx` |

---

## Priority Fix Order

```
Week 1 (Blockers):
  C1 → Create /dashboard/goals page
  C3 → Migrate sessionStorage → localStorage (or Supabase GET)
  C4 → Add GET /api/workout route
  H4 → Protect /onboarding in middleware

Week 2 (Correctness):
  C2 → Collect weight/country/activity in onboarding
  H1 → Make energy check-in actually interactive
  H2 → Fix rest timer useEffect dependency
  H3 → Fix workoutComplete side-effect in state updater
  H5 → Extract Ring to shared component

Week 3 (Quality):
  H6 → Remove useState from constants, wire to real data
  H7 → Add proper TypeScript types in shared file
  M1 → Replace inline styles with CSS classes
  M3 → Compute today's session from real date
  M5 → Fix broken Mindset Review copy
```

---

## Architecture Diagram — What's Connected vs. What's Not

```
Onboarding Wizard
    ↓ collects
  [goal, level, equipment, days, injuries, muscles]
    ↓ POSTs to
  POST /api/workout
    ↓ writes to
  Supabase [workout_plans ✅] [workout_sessions ✅] [exercises ✅]
    ↓ returns JSON
  sessionStorage.workoutPlan ← ⚠️ ephemeral, lost on refresh

Dashboard reads:
  sessionStorage ← only works in same tab, same session
  
  ❌ No GET /api/workout (Supabase data NEVER read back)
  ❌ No read from completed_sessions (streak always hardcoded)
  ❌ No read from diets (hardcoded India diet)
  ❌ Goals page → 404
```
