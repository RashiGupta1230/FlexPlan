"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";

// ─── Ring Component ──────────────────────────────────────────────────────────
function Ring({
  size = 120,
  strokeWidth = 10,
  value,
  max,
  color,
  children,
}: {
  size?: number;
  strokeWidth?: number;
  value: number;
  max: number;
  color: string;
  children?: React.ReactNode;
}) {
  const r = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (Math.min(value, max) / max) * circ;
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg
        width={size}
        height={size}
        style={{ transform: "rotate(-90deg)" }}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--bg-elevated)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.8s ease" }}
        />
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {children}
      </div>
    </div>
  );
}

// ─── Consistency Grid ─────────────────────────────────────────────────────────
function ConsistencyGrid({ activeDays }: { activeDays: number }) {
  const dots = Array.from({ length: 30 }, (_, i) => i < activeDays);
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(10, 1fr)", gap: 4 }}>
      {dots.map((active, i) => (
        <div
          key={i}
          style={{
            aspectRatio: "1",
            borderRadius: 3,
            background: active
              ? i === activeDays - 1
                ? "var(--accent)"
                : "var(--teal)"
              : "var(--bg-elevated)",
          }}
        />
      ))}
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useUser();
  const [workoutPlan, setWorkoutPlan] = useState<any>(null);
  const [displayName, setDisplayName] = useState("Athlete");
  const [vitalityScore] = useState(75);
  const [streak] = useState(12);
  const [heartRate] = useState(72);
  const [calories] = useState(842);
  const [steps] = useState(8400);
  const [sleep] = useState("7h 20m");
  const [energyLevel] = useState<"Low" | "Medium" | "High">("High");

  useEffect(() => {
    const plan = sessionStorage.getItem("workoutPlan");
    const name = sessionStorage.getItem("displayName");
    if (plan) setWorkoutPlan(JSON.parse(plan));
    if (name) setDisplayName(name);
    else if (user?.firstName) setDisplayName(user.firstName);
  }, [user]);

  const todaySession = workoutPlan?.sessions?.[0];

  return (
    <div className="dot-bg" style={{ minHeight: "calc(100vh - 64px)" }}>
      <div className="dashboard-page">
        {/* ── TOP NAV ────────────────────────────────────────────── */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 20,
          }}
        >
          <span className="navbar-logo" style={{ fontSize: 18 }}>
            Flex<span style={{ color: "var(--accent)" }}>Plan</span>
          </span>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: "50%",
                background: "var(--accent)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 14,
                fontWeight: 700,
                color: "#fff",
              }}
            >
              {displayName.charAt(0).toUpperCase()}
            </div>
          </div>
        </div>

        {/* ── GREETING ──────────────────────────────────────────── */}
        <div style={{ marginBottom: 20 }}>
          <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 4 }}>
            Rise &amp; Grind, {displayName} 👊
          </h1>
          <p className="text-body" style={{ fontSize: 13 }}>
            Ready to crush today&apos;s objectives?
          </p>
        </div>

        {/* ── ENERGY CHECK-IN ───────────────────────────────────── */}
        <div
          className="card"
          style={{
            padding: "12px 16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 16,
          }}
        >
          <div>
            <p style={{ fontSize: 10, color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 2 }}>
              Energy Check-In
            </p>
            <p style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)" }}>How do you feel today?</p>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            {(["Low", "Medium", "High"] as const).map((level) => (
              <div
                key={level}
                style={{
                  padding: "4px 10px",
                  borderRadius: 9999,
                  fontSize: 11,
                  fontWeight: 700,
                  background:
                    energyLevel === level
                      ? level === "High"
                        ? "var(--accent)"
                        : level === "Medium"
                        ? "var(--yellow)"
                        : "var(--bg-elevated)"
                      : "var(--bg-elevated)",
                  color:
                    energyLevel === level
                      ? "#fff"
                      : "var(--text-muted)",
                  border: `1px solid ${energyLevel === level ? "transparent" : "var(--border)"}`,
                }}
              >
                {level}
              </div>
            ))}
          </div>
        </div>

        {/* ── TODAY'S WORKOUT CARD ──────────────────────────────── */}
        <div className="workout-card" style={{ marginBottom: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12, position: "relative", zIndex: 1 }}>
            <div>
              <div style={{ display: "flex", gap: 6, marginBottom: 8 }}>
                <span className="badge badge-accent">STRENGTH</span>
                <span style={{ fontSize: 11, color: "var(--text-muted)", display: "flex", alignItems: "center", gap: 4 }}>
                  ⏱ {todaySession?.estimated_duration_minutes || 40} min
                </span>
              </div>
              <h3 style={{ fontSize: 20, fontWeight: 800, color: "#fff", marginBottom: 4 }}>
                {workoutPlan?.title || "Total Body Power"}
              </h3>
              <p style={{ fontSize: 12, color: "rgba(255,255,255,0.6)", maxWidth: 220 }}>
                {workoutPlan?.description || "Harness explosive movements to build functional strength and metabolic endurance."}
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/train"
            className="btn btn-primary"
            id="start-workout-btn"
            style={{
              width: "100%",
              justifyContent: "center",
              borderRadius: 12,
              position: "relative",
              zIndex: 1,
            }}
          >
            START WORKOUT ▶
          </Link>
        </div>

        {/* ── VITALITY SCORE ────────────────────────────────────── */}
        <div
          className="card"
          style={{
            padding: 20,
            display: "flex",
            alignItems: "center",
            gap: 20,
            marginBottom: 16,
          }}
        >
          <Ring size={100} strokeWidth={9} value={vitalityScore} max={100} color="var(--teal)">
            <span style={{ fontSize: 26, fontWeight: 900, color: "var(--text-primary)", lineHeight: 1 }}>
              {vitalityScore}
            </span>
            <span style={{ fontSize: 10, color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700 }}>
              Score
            </span>
          </Ring>
          <div style={{ flex: 1 }}>
            <h3 className="text-h3" style={{ marginBottom: 6 }}>Vitality Score</h3>
            <p className="text-body" style={{ fontSize: 12, marginBottom: 12 }}>
              Your metabolic health is peaking, keep the momentum!
            </p>
            <div style={{ height: 6, background: "var(--bg-elevated)", borderRadius: 3, overflow: "hidden" }}>
              <div
                style={{
                  width: `${vitalityScore}%`,
                  height: "100%",
                  background: "linear-gradient(90deg, var(--teal), var(--blue))",
                  borderRadius: 3,
                  transition: "width 0.8s ease",
                }}
              />
            </div>
          </div>
        </div>

        {/* ── STREAK BANNER ─────────────────────────────────────── */}
        <div className="streak-banner" style={{ marginBottom: 16 }}>
          <div>
            <p style={{ fontSize: 12, color: "rgba(255,255,255,0.7)", marginBottom: 4 }}>🔥 Current Streak</p>
            <p style={{ fontSize: 24, fontWeight: 900, color: "#fff" }}>{streak} Day Streak</p>
          </div>
          <div style={{ textAlign: "right" }}>
            <div className="streak-avatars" style={{ justifyContent: "flex-end", marginBottom: 6 }}>
              {["🏋️", "🤸", "💪", "⚡"].map((e, i) => (
                <div key={i} className="streak-avatar">{e}</div>
              ))}
            </div>
            <p style={{ fontSize: 11, color: "rgba(255,255,255,0.7)" }}>Keep going!</p>
          </div>
        </div>

        {/* ── DAILY METRICS ─────────────────────────────────────── */}
        <div style={{ marginBottom: 20 }}>
          <div className="section-header">
            <span className="section-title">Daily Metrics</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {[
              { icon: "❤️", label: "Heart Rate", value: heartRate, unit: "bpm", color: "#FF4D6D", bg: "rgba(255,77,109,0.1)" },
              { icon: "🔥", label: "Calories", value: calories, unit: "kcal", color: "var(--accent)", bg: "var(--accent-glow-soft)" },
              { icon: "👟", label: "Steps", value: steps.toLocaleString(), unit: "/ day", color: "var(--blue)", bg: "var(--blue-glow)" },
              { icon: "😴", label: "Sleep", value: sleep, unit: "", color: "var(--purple)", bg: "rgba(168,85,247,0.1)" },
            ].map((m) => (
              <div
                key={m.label}
                className="card"
                style={{ padding: "14px 16px", display: "flex", alignItems: "center", gap: 10 }}
              >
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 10,
                    background: m.bg,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 16,
                    flexShrink: 0,
                  }}
                >
                  {m.icon}
                </div>
                <div>
                  <p style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 2, fontWeight: 600 }}>{m.label}</p>
                  <p style={{ fontSize: 18, fontWeight: 800, color: m.color, lineHeight: 1 }}>
                    {m.value}
                    {m.unit && <span style={{ fontSize: 11, color: "var(--text-muted)", fontWeight: 600, marginLeft: 3 }}>{m.unit}</span>}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── QUICK LINKS ───────────────────────────────────────── */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <Link
            href="/dashboard/goals"
            className="card"
            style={{
              padding: 16,
              textAlign: "center",
              textDecoration: "none",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 8,
            }}
          >
            <span style={{ fontSize: 28 }}>🎯</span>
            <span style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)" }}>View Goals</span>
          </Link>
          <Link
            href="/dashboard/stats"
            className="card"
            style={{
              padding: 16,
              textAlign: "center",
              textDecoration: "none",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 8,
            }}
          >
            <span style={{ fontSize: 28 }}>📊</span>
            <span style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)" }}>Full Stats</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
