"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";

type Exercise = {
  name: string;
  muscle_groups: string[];
  sets: number;
  reps_range: string;
  rest_seconds: number;
  progression_note: string;
};

type Session = {
  day_number: number;
  session_name: string;
  estimated_duration_minutes: number;
  warmup_instructions: string;
  cooldown_instructions: string;
  exercises: Exercise[];
};

type WorkoutPlan = {
  title: string;
  description: string;
  sessions: Session[];
};

export default function TrainPage() {
  const [plan, setPlan] = useState<WorkoutPlan | null>(null);
  const [activeDay, setActiveDay] = useState(0);
  const [completedExercises, setCompletedExercises] = useState<Set<number>>(new Set());
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [restTimer, setRestTimer] = useState<number | null>(null);
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [workoutStarted, setWorkoutStarted] = useState(false);
  const [workoutComplete, setWorkoutComplete] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const restRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const stored = sessionStorage.getItem("workoutPlan");
    if (stored) setPlan(JSON.parse(stored));
  }, []);

  // Main workout timer
  useEffect(() => {
    if (timerRunning) {
      intervalRef.current = setInterval(() => setTimerSeconds((s) => s + 1), 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [timerRunning]);

  // Rest timer countdown
  useEffect(() => {
    if (restTimer !== null && restTimer > 0) {
      restRef.current = setInterval(() => {
        setRestTimer((s) => {
          if (s === null || s <= 1) {
            if (restRef.current) clearInterval(restRef.current);
            return null;
          }
          return s - 1;
        });
      }, 1000);
    }
    return () => { if (restRef.current) clearInterval(restRef.current); };
  }, [restTimer !== null && restTimer > 0]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60).toString().padStart(2, "0");
    const sec = (s % 60).toString().padStart(2, "0");
    return `${m}:${sec}`;
  };

  const session: Session | null = plan?.sessions?.[activeDay] ?? null;

  const toggleExercise = (idx: number, ex: Exercise) => {
    setCompletedExercises((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) {
        next.delete(idx);
      } else {
        next.add(idx);
        // Start rest timer
        setRestTimer(ex.rest_seconds);
      }
      // Check all complete
      if (session && next.size === session.exercises.length) setWorkoutComplete(true);
      return next;
    });
  };

  const startWorkout = () => {
    setWorkoutStarted(true);
    setTimerRunning(true);
    setCompletedExercises(new Set());
    setWorkoutComplete(false);
  };

  const handleDayChange = (idx: number) => {
    setActiveDay(idx);
    setCompletedExercises(new Set());
    setWorkoutStarted(false);
    setTimerRunning(false);
    setTimerSeconds(0);
    setWorkoutComplete(false);
  };

  // ─── No Plan State ───────────────────────────────────────────
  if (!plan) {
    return (
      <div className="dot-bg dashboard-page" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "calc(100vh - 64px)", textAlign: "center" }}>
        <div style={{ fontSize: 64, marginBottom: 20 }}>🏋️</div>
        <h2 className="text-h2" style={{ marginBottom: 12 }}>No Workout Plan Yet</h2>
        <p className="text-body" style={{ marginBottom: 28, maxWidth: 300 }}>
          Complete the onboarding to generate your personalized AI workout plan.
        </p>
        <Link href="/onboarding" className="btn btn-primary">
          Generate My Plan →
        </Link>
      </div>
    );
  }

  // ─── Workout Complete ─────────────────────────────────────────
  if (workoutComplete) {
    return (
      <div className="dot-bg dashboard-page animate-fade-in" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "calc(100vh - 64px)", textAlign: "center" }}>
        <div style={{ fontSize: 72, marginBottom: 20 }}>🎉</div>
        <h2 className="text-h2" style={{ marginBottom: 8 }}>Session Complete!</h2>
        <p className="text-body" style={{ marginBottom: 6, maxWidth: 280 }}>
          You crushed <strong>{session?.session_name}</strong> in{" "}
          <strong style={{ color: "var(--accent)" }}>{formatTime(timerSeconds)}</strong>!
        </p>
        <p style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 32 }}>
          {session?.cooldown_instructions}
        </p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
          <button
            className="btn btn-secondary"
            onClick={() => {
              setWorkoutStarted(false);
              setTimerRunning(false);
              setTimerSeconds(0);
              setWorkoutComplete(false);
              setCompletedExercises(new Set());
            }}
          >
            ← Back to Plan
          </button>
          <Link href="/dashboard/stats" className="btn btn-primary">
            View Progress →
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="dot-bg" style={{ minHeight: "calc(100vh - 64px)" }}>
      <div className="dashboard-page">
        {/* ── HEADER ───────────────────────────────────────────── */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 800 }}>Train</h2>
            <p className="text-body" style={{ fontSize: 12 }}>
              {workoutStarted ? `⏱ ${formatTime(timerSeconds)}` : plan.title}
            </p>
          </div>
          {workoutStarted && (
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => setTimerRunning((r) => !r)}
            >
              {timerRunning ? "⏸ Pause" : "▶ Resume"}
            </button>
          )}
        </div>

        {/* ── DAY SELECTOR ──────────────────────────────────────── */}
        <div
          style={{
            display: "flex",
            gap: 8,
            overflowX: "auto",
            paddingBottom: 12,
            marginBottom: 20,
            scrollbarWidth: "none",
          }}
        >
          {plan.sessions.map((s, i) => (
            <button
              key={i}
              onClick={() => handleDayChange(i)}
              id={`day-tab-${i + 1}`}
              style={{
                flexShrink: 0,
                padding: "8px 16px",
                borderRadius: 9999,
                border: `1.5px solid ${activeDay === i ? "var(--accent)" : "var(--border)"}`,
                background: activeDay === i ? "var(--accent-glow-soft)" : "var(--bg-card)",
                color: activeDay === i ? "var(--accent)" : "var(--text-muted)",
                fontSize: 13,
                fontWeight: 700,
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              Day {s.day_number}
            </button>
          ))}
        </div>

        {session && (
          <>
            {/* ── SESSION INFO ─────────────────────────────────── */}
            <div className="card" style={{ padding: "16px 18px", marginBottom: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700 }}>{session.session_name}</h3>
                <span className="badge badge-accent">
                  ⏱ {session.estimated_duration_minutes}m
                </span>
              </div>
              {!workoutStarted ? (
                <>
                  <div
                    style={{
                      background: "var(--bg-elevated)",
                      borderRadius: 8,
                      padding: "10px 12px",
                      fontSize: 12,
                      color: "var(--text-secondary)",
                      marginBottom: 14,
                    }}
                  >
                    🔥 <strong>Warmup:</strong> {session.warmup_instructions}
                  </div>
                  <button
                    className="btn btn-primary"
                    style={{ width: "100%", justifyContent: "center", borderRadius: 10 }}
                    onClick={startWorkout}
                    id="begin-workout-btn"
                  >
                    ▶ Begin Workout
                  </button>
                </>
              ) : (
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: "50%",
                      border: "3px solid var(--teal)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 14,
                      fontWeight: 800,
                      color: "var(--teal)",
                      flexShrink: 0,
                    }}
                  >
                    {completedExercises.size}/{session.exercises.length}
                  </div>
                  <div>
                    <p style={{ fontSize: 12, color: "var(--text-muted)" }}>Exercises completed</p>
                    <div style={{ height: 4, background: "var(--bg-elevated)", borderRadius: 2, marginTop: 6, width: 120 }}>
                      <div
                        style={{
                          width: `${(completedExercises.size / session.exercises.length) * 100}%`,
                          height: "100%",
                          background: "var(--teal)",
                          borderRadius: 2,
                          transition: "width 0.4s",
                        }}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* ── REST TIMER ─────────────────────────────────────── */}
            {restTimer !== null && restTimer > 0 && (
              <div
                className="card animate-fade-in"
                style={{
                  padding: "16px",
                  marginBottom: 16,
                  textAlign: "center",
                  border: "1px solid var(--teal)",
                  background: "var(--teal-glow)",
                }}
              >
                <p style={{ fontSize: 11, color: "var(--teal)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 4 }}>
                  REST PERIOD
                </p>
                <p style={{ fontSize: 40, fontWeight: 900, color: "var(--teal)", fontVariantNumeric: "tabular-nums" }}>
                  {restTimer}s
                </p>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => setRestTimer(null)}
                  style={{ color: "var(--teal)", marginTop: 8 }}
                >
                  Skip Rest
                </button>
              </div>
            )}

            {/* ── EXERCISES LIST ─────────────────────────────────── */}
            <div style={{ marginBottom: 16 }}>
              <div className="section-header">
                <span className="section-title">Exercises</span>
                <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
                  Tap to mark complete
                </span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {session.exercises.map((ex, idx) => {
                  const done = completedExercises.has(idx);
                  return (
                    <div
                      key={idx}
                      className={`exercise-card ${done ? "completed" : ""}`}
                      onClick={() => workoutStarted && toggleExercise(idx, ex)}
                      id={`exercise-${idx}`}
                      style={{ cursor: workoutStarted ? "pointer" : "default" }}
                    >
                      <div
                        className={`exercise-num ${done ? "done" : ""}`}
                        aria-hidden="true"
                      >
                        {done ? "✓" : idx + 1}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p className="exercise-name">{ex.name}</p>
                        <p className="exercise-detail">
                          {ex.sets} sets · {ex.reps_range} · {ex.rest_seconds}s rest
                        </p>
                        <p
                          className="exercise-muscle"
                          style={{ marginTop: 5 }}
                        >
                          💪 {ex.muscle_groups.join(", ")}
                        </p>
                        {selectedExercise?.name === ex.name && (
                          <div
                            style={{
                              marginTop: 10,
                              padding: "10px 12px",
                              background: "var(--bg-elevated)",
                              borderRadius: 8,
                              fontSize: 12,
                              color: "var(--text-secondary)",
                            }}
                          >
                            📝 {ex.progression_note}
                          </div>
                        )}
                      </div>
                      <button
                        className="btn btn-ghost btn-icon"
                        style={{ flexShrink: 0, fontSize: 16 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedExercise(
                            selectedExercise?.name === ex.name ? null : ex
                          );
                        }}
                        id={`exercise-info-${idx}`}
                        aria-label="Show exercise info"
                      >
                        ℹ
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ── COOLDOWN ─────────────────────────────────────────── */}
            {workoutStarted && (
              <div
                className="card"
                style={{
                  padding: "14px 16px",
                  background: "rgba(0,212,170,0.05)",
                  border: "1px solid rgba(0,212,170,0.15)",
                }}
              >
                <p style={{ fontSize: 11, color: "var(--teal)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 6 }}>
                  🧊 Cooldown
                </p>
                <p style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                  {session.cooldown_instructions}
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
