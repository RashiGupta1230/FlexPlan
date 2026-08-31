"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

// ─── Ring Component ──────────────────────────────────────────────────────────
function Ring({
  size = 80,
  strokeWidth = 7,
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
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--bg-elevated)" strokeWidth={strokeWidth} />
        <circle
          cx={size / 2} cy={size / 2} r={r}
          fill="none" stroke={color}
          strokeWidth={strokeWidth} strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.8s ease" }}
        />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        {children}
      </div>
    </div>
  );
}

// ─── Consistency Heatmap ──────────────────────────────────────────────────────
function ConsistencyMap({ activeDays }: { activeDays: number }) {
  const total = 30;
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <span style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 600 }}>
          {activeDays} days active this month
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 10, color: "var(--text-muted)" }}>
          <span>Less</span>
          {["var(--bg-elevated)", "rgba(0,212,170,0.3)", "var(--teal)", "var(--accent)"].map((c, i) => (
            <div key={i} style={{ width: 12, height: 12, borderRadius: 2, background: c }} />
          ))}
          <span>More</span>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(10, 1fr)", gap: 4 }}>
        {Array.from({ length: total }, (_, i) => {
          const active = i < activeDays;
          const intensity = active
            ? i < activeDays - 5
              ? "var(--teal)"
              : i === activeDays - 1
              ? "var(--accent)"
              : "rgba(0,212,170,0.5)"
            : "var(--bg-elevated)";
          return (
            <div
              key={i}
              style={{ aspectRatio: "1", borderRadius: 3, background: intensity }}
              title={`Day ${i + 1}`}
            />
          );
        })}
      </div>
    </div>
  );
}

export default function StatsPage() {
  const [plan, setPlan] = useState<any>(null);
  const [dietPlan, setDietPlan] = useState<any>(null);
  const [loadingDiet, setLoadingDiet] = useState(false);

  // Mock stats (in production these come from Supabase completed_sessions)
  const heartRate = 72;
  const calories = 1840;
  const activeMins = 142;
  const streak = 12;
  const totalWorkouts = 28;
  const completionRate = 87;
  const vitalityScore = 75;
  const intensity = 12;
  const recovery = -4;

  useEffect(() => {
    const stored = sessionStorage.getItem("workoutPlan");
    const diet = sessionStorage.getItem("dietPlan");
    if (stored) setPlan(JSON.parse(stored));
    if (diet) setDietPlan(JSON.parse(diet));
  }, []);

  const generateDiet = async () => {
    setLoadingDiet(true);
    try {
      const res = await fetch("/api/diet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goal: "Muscle Gain",
          weight_kg: 75,
          activity_level: "Moderately Active",
          country: "India",
        }),
      });
      const data = await res.json();
      if (data.dietPlan) {
        sessionStorage.setItem("dietPlan", JSON.stringify(data.dietPlan));
        setDietPlan(data.dietPlan);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingDiet(false);
    }
  };

  return (
    <div className="dot-bg" style={{ minHeight: "calc(100vh - 64px)" }}>
      <div className="dashboard-page">
        {/* ── HEADER ───────────────────────────────────────────── */}
        <div style={{ marginBottom: 20 }}>
          <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 4 }}>Your Progress</h2>
          <p className="text-body" style={{ fontSize: 12 }}>
            Track how your body responds to training
          </p>
        </div>

        {/* ── KEY METRICS ───────────────────────────────────────── */}
        {[
          { label: "Heart Rate", value: heartRate, unit: "bpm", icon: "❤️", color: "#FF4D6D", bg: "rgba(255,77,109,0.1)", prog: 72, max: 100 },
          { label: "Calories", value: calories, unit: "kcal", icon: "🔥", color: "var(--accent)", bg: "var(--accent-glow-soft)", prog: calories, max: 2500 },
          { label: "Active Mins", value: activeMins, unit: "min", icon: "⚡", color: "var(--blue)", bg: "var(--blue-glow)", prog: activeMins, max: 180 },
        ].map((m) => (
          <div
            key={m.label}
            className="card"
            style={{ padding: "14px 16px", marginBottom: 12 }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  background: m.bg,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 18,
                  flexShrink: 0,
                }}
              >
                {m.icon}
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: 11, color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 2 }}>
                  {m.label}
                </p>
                <p style={{ fontSize: 22, fontWeight: 800, color: m.color, lineHeight: 1, marginBottom: 6 }}>
                  {m.value.toLocaleString()}
                  <span style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 600, marginLeft: 4 }}>{m.unit}</span>
                </p>
                <div style={{ height: 4, background: "var(--bg-elevated)", borderRadius: 2, overflow: "hidden" }}>
                  <div
                    style={{
                      width: `${(m.prog / m.max) * 100}%`,
                      height: "100%",
                      background: m.color,
                      borderRadius: 2,
                      transition: "width 0.8s ease",
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* ── CONSISTENCY MAP ─────────────────────────────────────── */}
        <div className="card" style={{ padding: "18px", marginBottom: 16 }}>
          <div className="section-header">
            <span className="section-title">Consistency Map</span>
            <span className="badge badge-teal">{streak}-day streak</span>
          </div>
          <ConsistencyMap activeDays={streak} />
        </div>

        {/* ── ACHIEVEMENTS ─────────────────────────────────────────── */}
        <div className="card" style={{ padding: "18px", marginBottom: 16 }}>
          <div className="section-header">
            <span className="section-title">Achievements</span>
            <a href="#" className="section-link">View All</a>
          </div>
          <div style={{ display: "flex", gap: 16, justifyContent: "space-around" }}>
            {[
              { icon: "🔥", label: "12-Day Streak", earned: true },
              { icon: "🏆", label: "PR Goal", earned: true },
              { icon: "⭐", label: "Daily Bird", earned: false },
              { icon: "💎", label: "Consistency", earned: false },
            ].map((a) => (
              <div key={a.label} className="achievement">
                <div
                  className={`achievement-icon ${a.earned ? "earned" : ""}`}
                  style={{
                    width: 54,
                    height: 54,
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 22,
                    background: a.earned ? "rgba(234,179,8,0.15)" : "var(--bg-card)",
                    border: `2px solid ${a.earned ? "var(--yellow)" : "var(--border)"}`,
                    opacity: a.earned ? 1 : 0.4,
                  }}
                >
                  {a.icon}
                </div>
                <span style={{ fontSize: 10, color: "var(--text-muted)", fontWeight: 600, maxWidth: 60, textAlign: "center" }}>
                  {a.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* ── MINDSET / PERFORMANCE ─────────────────────────────────── */}
        <div className="card" style={{ padding: "18px", marginBottom: 16 }}>
          <div className="section-header">
            <span className="section-title">Mindset Review</span>
          </div>
          <p style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 14 }}>
            Confidence: <strong style={{ color: "var(--text-secondary)" }}>Strong</strong> between HIT and
          </p>
          {[
            { label: "Pre-Workout Flow", val: 88, color: "var(--accent)" },
            { label: "Mental Clarity", val: 73, color: "var(--blue)" },
          ].map((m) => (
            <div key={m.label} style={{ marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ fontSize: 12, color: "var(--text-secondary)", fontWeight: 600 }}>{m.label}</span>
                <span style={{ fontSize: 12, color: m.color, fontWeight: 800 }}>{m.val}%</span>
              </div>
              <div style={{ height: 5, background: "var(--bg-elevated)", borderRadius: 3, overflow: "hidden" }}>
                <div
                  style={{
                    width: `${m.val}%`,
                    height: "100%",
                    background: m.color,
                    borderRadius: 3,
                    transition: "width 0.8s ease",
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* ── WEEKLY COMPARISON ────────────────────────────────────── */}
        <div
          style={{
            background: "linear-gradient(135deg, #1a237e, #283593, #1565c0)",
            borderRadius: 16,
            padding: "20px",
            marginBottom: 16,
          }}
        >
          <p style={{ fontSize: 12, color: "rgba(255,255,255,0.7)", marginBottom: 4 }}>Weekly Comparison</p>
          <p style={{ fontSize: 12, color: "rgba(255,255,255,0.6)", marginBottom: 16 }}>
            You&apos;re outperforming 86% of your peer group this week.
          </p>
          <div style={{ display: "flex", gap: 20 }}>
            <div>
              <p style={{ fontSize: 36, fontWeight: 900, color: "#fff" }}>
                +{intensity}%
              </p>
              <p style={{ fontSize: 11, color: "rgba(255,255,255,0.6)", textTransform: "uppercase", fontWeight: 700 }}>
                INTENSITY
              </p>
            </div>
            <div style={{ width: 1, background: "rgba(255,255,255,0.15)" }} />
            <div>
              <p style={{ fontSize: 36, fontWeight: 900, color: "#fff" }}>
                {recovery}m
              </p>
              <p style={{ fontSize: 11, color: "rgba(255,255,255,0.6)", textTransform: "uppercase", fontWeight: 700 }}>
                RECOVERY
              </p>
            </div>
          </div>
        </div>

        {/* ── PLAN OVERVIEW ──────────────────────────────────────────── */}
        {plan && (
          <div className="card" style={{ padding: "18px", marginBottom: 16 }}>
            <div className="section-header">
              <span className="section-title">Active Plan</span>
              <Link href="/dashboard/train" className="section-link">Go Train →</Link>
            </div>
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 6 }}>{plan.title}</h3>
            <p className="text-body" style={{ fontSize: 12, marginBottom: 12 }}>{plan.description}</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, textAlign: "center" }}>
              {[
                { label: "Sessions", value: plan.sessions?.length || 0 },
                { label: "Completed", value: totalWorkouts },
                { label: "Rate", value: `${completionRate}%` },
              ].map((s) => (
                <div key={s.label} style={{ background: "var(--bg-elevated)", borderRadius: 8, padding: "10px 6px" }}>
                  <p style={{ fontSize: 18, fontWeight: 800, color: "var(--text-primary)" }}>{s.value}</p>
                  <p style={{ fontSize: 10, color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase" }}>{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── NUTRITION / DIET SECTION ───────────────────────────────── */}
        <div className="card" style={{ padding: "18px" }}>
          <div className="section-header">
            <span className="section-title">Nutrition</span>
          </div>
          {dietPlan ? (
            <div>
              <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
                {[
                  { label: "Calories", val: dietPlan.daily_calories_target, unit: "kcal", color: "var(--accent)" },
                  { label: "Protein", val: dietPlan.protein_grams, unit: "g", color: "var(--blue)" },
                  { label: "Carbs", val: dietPlan.carbs_grams, unit: "g", color: "var(--teal)" },
                  { label: "Fats", val: dietPlan.fats_grams, unit: "g", color: "var(--yellow)" },
                ].map((m) => (
                  <div
                    key={m.label}
                    className="macro-pill"
                    style={{ flex: 1, padding: "10px 6px", textAlign: "center" }}
                  >
                    <span className="macro-val" style={{ color: m.color, fontSize: 16 }}>{m.val}</span>
                    <span className="macro-unit" style={{ fontSize: 10 }}>{m.unit}</span>
                    <span className="macro-name" style={{ fontSize: 9 }}>{m.label}</span>
                  </div>
                ))}
              </div>
              <p style={{ fontSize: 12, color: "var(--text-muted)", fontStyle: "italic" }}>
                {dietPlan.dietary_notes}
              </p>
            </div>
          ) : (
            <div style={{ textAlign: "center", padding: "20px 0" }}>
              <p className="text-body" style={{ marginBottom: 16, fontSize: 13 }}>
                Generate your personalized nutrition plan based on your goals.
              </p>
              <button
                className="btn btn-primary"
                onClick={generateDiet}
                disabled={loadingDiet}
                id="generate-diet-btn"
              >
                {loadingDiet ? (
                  <>
                    <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />
                    Calculating...
                  </>
                ) : (
                  "🥗 Generate Nutrition Plan"
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
