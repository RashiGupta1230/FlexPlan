"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { loadAppState } from "@/types";
import type { WorkoutPlan, Goal } from "@/types";

interface GoalItem {
  id: string;
  label: string;
  description: string;
  target: string;
  color: string;
  icon: string;
  progress: number; // 0–100
  dueDate: string;
  status: "active" | "complete" | "locked";
}

const GOAL_PRESETS: Record<Goal, GoalItem[]> = {
  Strength: [
    { id: "s1", label: "10 Perfect Pull-ups", description: "Dead-hang, full ROM, no kipping", target: "10 reps", color: "var(--accent)", icon: "💪", progress: 60, dueDate: "4 weeks", status: "active" },
    { id: "s2", label: "20 Push-ups", description: "Chest to floor, elbows at 45°", target: "20 reps", color: "var(--blue)", icon: "🏋️", progress: 80, dueDate: "2 weeks", status: "active" },
    { id: "s3", label: "60s L-Sit Hold", description: "Parallel bars or floor", target: "60 seconds", color: "var(--teal)", icon: "🧘", progress: 30, dueDate: "8 weeks", status: "active" },
    { id: "s4", label: "30-day Streak", description: "Train every scheduled day", target: "30 days", color: "var(--yellow)", icon: "🔥", progress: 40, dueDate: "30 days", status: "active" },
  ],
  "Skill Mastery": [
    { id: "sk1", label: "10s Freestanding Handstand", description: "Away from wall, straight line", target: "10 seconds", color: "var(--purple)", icon: "🤸", progress: 20, dueDate: "12 weeks", status: "active" },
    { id: "sk2", label: "Tuck Planche Hold", description: "Hollow body, arms locked", target: "10 seconds", color: "var(--accent)", icon: "⚡", progress: 15, dueDate: "16 weeks", status: "locked" },
    { id: "sk3", label: "Muscle-up", description: "Strict, no momentum", target: "1 clean rep", color: "var(--blue)", icon: "🏆", progress: 40, dueDate: "8 weeks", status: "active" },
    { id: "sk4", label: "30-day Streak", description: "Train every scheduled day", target: "30 days", color: "var(--yellow)", icon: "🔥", progress: 40, dueDate: "30 days", status: "active" },
  ],
  "Weight Loss": [
    { id: "wl1", label: "Lose 4kg of Body Fat", description: "Track with weekly weigh-ins", target: "4 kg", color: "var(--accent)", icon: "🔥", progress: 25, dueDate: "8 weeks", status: "active" },
    { id: "wl2", label: "100 Burpees Non-Stop", description: "In under 10 minutes", target: "100 reps", color: "var(--teal)", icon: "⚡", progress: 50, dueDate: "6 weeks", status: "active" },
    { id: "wl3", label: "Daily Step Goal", description: "10,000 steps every day", target: "10k / day", color: "var(--blue)", icon: "👟", progress: 84, dueDate: "ongoing", status: "active" },
    { id: "wl4", label: "30-day Streak", description: "Train every scheduled day", target: "30 days", color: "var(--yellow)", icon: "🔥", progress: 40, dueDate: "30 days", status: "active" },
  ],
  "Muscle Gain": [
    { id: "mg1", label: "Bodyweight Dip Max", description: "Chest dips, full range", target: "20 reps", color: "var(--accent)", icon: "💎", progress: 70, dueDate: "4 weeks", status: "active" },
    { id: "mg2", label: "Weighted Pull-up +10kg", description: "Using belt or vest", target: "+10 kg", color: "var(--blue)", icon: "💪", progress: 40, dueDate: "8 weeks", status: "active" },
    { id: "mg3", label: "Pistol Squat (each leg)", description: "Full depth, no support", target: "5 reps each", color: "var(--teal)", icon: "🦵", progress: 55, dueDate: "6 weeks", status: "active" },
    { id: "mg4", label: "30-day Streak", description: "Train every scheduled day", target: "30 days", color: "var(--yellow)", icon: "🔥", progress: 40, dueDate: "30 days", status: "active" },
  ],
  Endurance: [
    { id: "e1", label: "300 Push-ups in a Day", description: "Broken into any sets", target: "300 total", color: "var(--accent)", icon: "⚡", progress: 33, dueDate: "6 weeks", status: "active" },
    { id: "e2", label: "5km Run Sub-25min", description: "At comfortable pace", target: "< 25 mins", color: "var(--teal)", icon: "🏃", progress: 60, dueDate: "4 weeks", status: "active" },
    { id: "e3", label: "1-hour Continuous Training", description: "No rest, minimal breaks", target: "60 mins", color: "var(--blue)", icon: "⏱", progress: 50, dueDate: "3 weeks", status: "active" },
    { id: "e4", label: "30-day Streak", description: "Train every scheduled day", target: "30 days", color: "var(--yellow)", icon: "🔥", progress: 40, dueDate: "30 days", status: "active" },
  ],
};

const DEFAULT_GOALS = GOAL_PRESETS["Strength"];

export default function GoalsPage() {
  const [goals, setGoals] = useState<GoalItem[]>(DEFAULT_GOALS);
  const [plan, setPlan] = useState<WorkoutPlan | null>(null);
  const [userGoal, setUserGoal] = useState<Goal>("Strength");
  const [showAddGoal, setShowAddGoal] = useState(false);
  const [newGoalLabel, setNewGoalLabel] = useState("");

  useEffect(() => {
    const state = loadAppState();
    if (state.workoutPlan) setPlan(state.workoutPlan);
    if (state.onboardingData?.goal) {
      const g = state.onboardingData.goal;
      setUserGoal(g);
      setGoals(GOAL_PRESETS[g] ?? DEFAULT_GOALS);
    }
  }, []);

  const totalProgress =
    goals.length > 0
      ? Math.round(goals.reduce((sum, g) => sum + g.progress, 0) / goals.length)
      : 0;

  const handleAddGoal = () => {
    if (!newGoalLabel.trim()) return;
    const newGoal: GoalItem = {
      id: `custom-${Date.now()}`,
      label: newGoalLabel.trim(),
      description: "Your custom goal",
      target: "—",
      color: "var(--purple)",
      icon: "🎯",
      progress: 0,
      dueDate: "ongoing",
      status: "active",
    };
    setGoals((prev) => [...prev, newGoal]);
    setNewGoalLabel("");
    setShowAddGoal(false);
  };

  const toggleComplete = (id: string) => {
    setGoals((prev) =>
      prev.map((g) =>
        g.id === id
          ? { ...g, status: g.status === "complete" ? "active" : "complete", progress: g.status === "complete" ? g.progress : 100 }
          : g
      )
    );
  };

  const completedCount = goals.filter((g) => g.status === "complete").length;

  return (
    <div className="dot-bg" style={{ minHeight: "calc(100vh - 64px)" }}>
      <div className="dashboard-page">
        {/* ── HEADER ─────────────────────────────────────────────── */}
        <div style={{ marginBottom: 20 }}>
          <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 4 }}>Goals</h2>
          <p className="text-body" style={{ fontSize: 12 }}>
            {userGoal} program milestones
          </p>
        </div>

        {/* ── OVERALL PROGRESS ────────────────────────────────────── */}
        <div
          style={{
            background: "linear-gradient(135deg, #1a0a00, #3d1a00, #5c2a00)",
            borderRadius: 20,
            padding: "20px",
            marginBottom: 16,
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: -30,
              right: -30,
              width: 120,
              height: 120,
              borderRadius: "50%",
              background: "rgba(255,69,0,0.15)",
            }}
          />
          <div style={{ position: "relative", zIndex: 1 }}>
            <p style={{ fontSize: 12, color: "rgba(255,255,255,0.6)", marginBottom: 4 }}>
              Overall Progress
            </p>
            <p style={{ fontSize: 40, fontWeight: 900, color: "#fff", marginBottom: 2 }}>
              {totalProgress}%
            </p>
            <p style={{ fontSize: 12, color: "rgba(255,255,255,0.5)", marginBottom: 14 }}>
              {completedCount} of {goals.length} goals achieved
            </p>
            <div
              style={{
                height: 6,
                background: "rgba(255,255,255,0.15)",
                borderRadius: 3,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${totalProgress}%`,
                  height: "100%",
                  background: "linear-gradient(90deg, var(--accent), var(--accent-light))",
                  borderRadius: 3,
                  transition: "width 0.8s ease",
                }}
              />
            </div>
          </div>
        </div>

        {/* ── GOAL CARDS ─────────────────────────────────────────── */}
        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 20 }}>
          {goals.map((goal) => {
            const isComplete = goal.status === "complete";
            const isLocked = goal.status === "locked";
            return (
              <div
                key={goal.id}
                className="card"
                style={{
                  padding: "16px",
                  opacity: isLocked ? 0.5 : 1,
                  border: isComplete
                    ? "1px solid var(--green)"
                    : "1px solid var(--border)",
                  background: isComplete ? "rgba(34,197,94,0.05)" : "var(--bg-card)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 12,
                    marginBottom: 10,
                  }}
                >
                  {/* Icon */}
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 12,
                      background: `${goal.color}18`,
                      border: `1px solid ${goal.color}30`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 20,
                      flexShrink: 0,
                    }}
                  >
                    {isComplete ? "✅" : isLocked ? "🔒" : goal.icon}
                  </div>

                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        marginBottom: 2,
                      }}
                    >
                      <p
                        style={{
                          fontSize: 14,
                          fontWeight: 700,
                          color: isComplete
                            ? "var(--green)"
                            : "var(--text-primary)",
                          textDecoration: isComplete ? "line-through" : "none",
                        }}
                      >
                        {goal.label}
                      </p>
                      <span
                        style={{
                          fontSize: 11,
                          color: goal.color,
                          fontWeight: 800,
                          flexShrink: 0,
                          marginLeft: 8,
                        }}
                      >
                        {goal.progress}%
                      </span>
                    </div>
                    <p style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 4 }}>
                      {goal.description}
                    </p>
                    <div style={{ display: "flex", gap: 8 }}>
                      <span
                        style={{
                          fontSize: 10,
                          color: "var(--text-muted)",
                          background: "var(--bg-elevated)",
                          padding: "2px 8px",
                          borderRadius: 9999,
                          fontWeight: 600,
                        }}
                      >
                        🎯 {goal.target}
                      </span>
                      <span
                        style={{
                          fontSize: 10,
                          color: "var(--text-muted)",
                          background: "var(--bg-elevated)",
                          padding: "2px 8px",
                          borderRadius: 9999,
                          fontWeight: 600,
                        }}
                      >
                        ⏱ {goal.dueDate}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Progress bar */}
                {!isLocked && (
                  <>
                    <div
                      style={{
                        height: 5,
                        background: "var(--bg-elevated)",
                        borderRadius: 3,
                        overflow: "hidden",
                        marginBottom: 10,
                      }}
                    >
                      <div
                        style={{
                          width: `${goal.progress}%`,
                          height: "100%",
                          background: isComplete ? "var(--green)" : goal.color,
                          borderRadius: 3,
                          transition: "width 0.6s ease",
                        }}
                      />
                    </div>

                    {/* Mark complete button */}
                    <button
                      onClick={() => toggleComplete(goal.id)}
                      id={`goal-complete-${goal.id}`}
                      style={{
                        width: "100%",
                        padding: "8px",
                        borderRadius: 8,
                        border: `1px solid ${isComplete ? "var(--green)" : "var(--border)"}`,
                        background: isComplete
                          ? "rgba(34,197,94,0.1)"
                          : "var(--bg-elevated)",
                        color: isComplete ? "var(--green)" : "var(--text-muted)",
                        fontSize: 12,
                        fontWeight: 700,
                        cursor: "pointer",
                        transition: "all 0.2s",
                      }}
                    >
                      {isComplete ? "✓ Completed! Tap to undo" : "Mark as Complete"}
                    </button>
                  </>
                )}
              </div>
            );
          })}
        </div>

        {/* ── ADD CUSTOM GOAL ───────────────────────────────────── */}
        {showAddGoal ? (
          <div className="card" style={{ padding: 16, marginBottom: 16 }}>
            <p style={{ fontSize: 13, fontWeight: 700, marginBottom: 12 }}>
              🎯 Add Custom Goal
            </p>
            <label className="input-label" htmlFor="new-goal-input">
              Goal Name
            </label>
            <input
              id="new-goal-input"
              className="input-field"
              placeholder="e.g., 30 Dragon Flags"
              value={newGoalLabel}
              onChange={(e) => setNewGoalLabel(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddGoal()}
              autoFocus
              style={{ marginBottom: 12 }}
            />
            <div style={{ display: "flex", gap: 8 }}>
              <button
                className="btn btn-secondary"
                style={{ flex: 1 }}
                onClick={() => setShowAddGoal(false)}
              >
                Cancel
              </button>
              <button
                className="btn btn-primary"
                style={{ flex: 1 }}
                onClick={handleAddGoal}
                disabled={!newGoalLabel.trim()}
                id="save-custom-goal-btn"
              >
                Add Goal
              </button>
            </div>
          </div>
        ) : (
          <button
            className="btn btn-secondary"
            style={{ width: "100%", justifyContent: "center", marginBottom: 16 }}
            onClick={() => setShowAddGoal(true)}
            id="add-goal-btn"
          >
            + Add Custom Goal
          </button>
        )}

        {/* ── QUICK LINK ────────────────────────────────────────── */}
        {plan && (
          <div
            className="card"
            style={{
              padding: "14px 16px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div>
              <p style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 2 }}>
                Current Program
              </p>
              <p style={{ fontSize: 14, fontWeight: 700 }}>{plan.title}</p>
            </div>
            <Link href="/dashboard/train" className="btn btn-primary btn-sm">
              Train →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
