"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

// ─── Step Types ──────────────────────────────────────────────────────────────

type Goal = "Strength" | "Skill Mastery" | "Weight Loss" | "Muscle Gain" | "Endurance";
type Level = "Beginner" | "Intermediate" | "Advanced";
type Equipment = "none" | "pull_up_bar" | "rings" | "parallettes" | "resistance_bands";
type BodyPart = "Chest" | "Back" | "Shoulders" | "Arms" | "Core" | "Legs";

interface OnboardingData {
  goal: Goal | null;
  experience_level: Level | null;
  equipment: Equipment[];
  days_per_week: number;
  injuries: string[];
  body_parts: BodyPart[];
  display_name: string;
}

const GOALS: { value: Goal; label: string; icon: string; desc: string }[] = [
  { value: "Strength", label: "Build Strength", icon: "💪", desc: "Max force, dense muscle" },
  { value: "Skill Mastery", label: "Skill Mastery", icon: "🤸", desc: "Handstands, planche, levers" },
  { value: "Weight Loss", label: "Weight Loss", icon: "🔥", desc: "Burn fat, stay lean" },
  { value: "Muscle Gain", label: "Muscle Gain", icon: "⚡", desc: "Hypertrophy & mass" },
  { value: "Endurance", label: "Endurance", icon: "🏃", desc: "Stamina & conditioning" },
];

const LEVELS: { value: Level; label: string; icon: string; desc: string }[] = [
  { value: "Beginner", label: "Beginner", icon: "🌱", desc: "0–6 months of training" },
  { value: "Intermediate", label: "Intermediate", icon: "⚡", desc: "6 months – 2 years" },
  { value: "Advanced", label: "Advanced", icon: "🦅", desc: "2+ years consistent" },
];

const EQUIPMENT_OPTIONS: { value: Equipment; label: string; icon: string }[] = [
  { value: "none", label: "No Equipment", icon: "🤲" },
  { value: "pull_up_bar", label: "Pull-up Bar", icon: "🏋️" },
  { value: "rings", label: "Gymnastic Rings", icon: "⭕" },
  { value: "parallettes", label: "Parallettes", icon: "🔧" },
  { value: "resistance_bands", label: "Resistance Bands", icon: "🎗️" },
];

const BODY_PARTS: { value: BodyPart; icon: string }[] = [
  { value: "Chest", icon: "💎" },
  { value: "Back", icon: "🦷" },
  { value: "Shoulders", icon: "🫱" },
  { value: "Arms", icon: "💪" },
  { value: "Core", icon: "🎯" },
  { value: "Legs", icon: "🦵" },
];

const INJURY_OPTIONS = [
  "Wrist Pain", "Shoulder Injury", "Lower Back", "Knee Pain",
  "Elbow Tendinitis", "Neck Stiffness", "Hip Flexor", "None",
];

const TOTAL_STEPS = 6;

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [data, setData] = useState<OnboardingData>({
    goal: null,
    experience_level: null,
    equipment: [],
    days_per_week: 4,
    injuries: [],
    body_parts: [],
    display_name: "",
  });

  const progress = ((step + 1) / TOTAL_STEPS) * 100;

  // ─── Toggle helpers ───────────────────────────────────────────

  const toggleEquipment = (val: Equipment) => {
    if (val === "none") {
      setData((d) => ({ ...d, equipment: ["none"] }));
      return;
    }
    setData((d) => {
      const curr = d.equipment.filter((e) => e !== "none");
      return {
        ...d,
        equipment: curr.includes(val) ? curr.filter((e) => e !== val) : [...curr, val],
      };
    });
  };

  const toggleBodyPart = (val: BodyPart) => {
    setData((d) => ({
      ...d,
      body_parts: d.body_parts.includes(val)
        ? d.body_parts.filter((b) => b !== val)
        : [...d.body_parts, val],
    }));
  };

  const toggleInjury = (val: string) => {
    if (val === "None") {
      setData((d) => ({ ...d, injuries: [] }));
      return;
    }
    setData((d) => ({
      ...d,
      injuries: d.injuries.includes(val)
        ? d.injuries.filter((i) => i !== val)
        : [...d.injuries, val],
    }));
  };

  // ─── Validation ───────────────────────────────────────────────

  const canProceed = () => {
    switch (step) {
      case 0: return data.display_name.trim().length >= 2;
      case 1: return data.goal !== null;
      case 2: return data.experience_level !== null;
      case 3: return data.equipment.length > 0;
      case 4: return true;
      case 5: return data.body_parts.length > 0;
      default: return false;
    }
  };

  // ─── Submit ───────────────────────────────────────────────────

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/workout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goal: data.goal,
          experience_level: data.experience_level,
          equipment: data.equipment,
          days_per_week: data.days_per_week,
          injuries: data.injuries,
          body_parts: data.body_parts,
        }),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Failed to generate plan");
      }

      // Store plan in sessionStorage for dashboard to use
      sessionStorage.setItem("workoutPlan", JSON.stringify(result.workoutPlan));
      sessionStorage.setItem("displayName", data.display_name);
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ─── Render ───────────────────────────────────────────────────

  return (
    <div
      className="onboarding-container dot-bg"
      style={{ minHeight: "100vh", paddingTop: 32 }}
    >
      {/* Top Bar */}
      <div style={{ width: "100%", maxWidth: 480, marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <span className="navbar-logo" style={{ fontSize: 20 }}>
            Flex<span style={{ color: "var(--accent)" }}>Plan</span>
          </span>
          <span style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 600 }}>
            {step + 1} / {TOTAL_STEPS}
          </span>
        </div>
        {/* Progress bar */}
        <div className="onboarding-progress">
          <div
            className="onboarding-progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Step Content */}
      <div className="onboarding-card animate-fade-in" key={step}>
        {/* STEP 0: Name */}
        {step === 0 && (
          <div>
            <p style={{ fontSize: 13, color: "var(--accent)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 10 }}>
              Let&apos;s get started
            </p>
            <h2 className="text-h2" style={{ marginBottom: 8 }}>What should we call you?</h2>
            <p className="text-body" style={{ marginBottom: 28 }}>
              We&apos;ll personalize your entire experience around you.
            </p>
            <label className="input-label" htmlFor="display-name">Your Name</label>
            <input
              id="display-name"
              type="text"
              className="input-field"
              placeholder="e.g., Alex"
              value={data.display_name}
              onChange={(e) => setData((d) => ({ ...d, display_name: e.target.value }))}
              autoFocus
            />
          </div>
        )}

        {/* STEP 1: Goal */}
        {step === 1 && (
          <div>
            <p style={{ fontSize: 13, color: "var(--accent)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 10 }}>
              Your objective
            </p>
            <h2 className="text-h2" style={{ marginBottom: 8 }}>What&apos;s your primary goal?</h2>
            <p className="text-body" style={{ marginBottom: 24 }}>
              Your AI plan will be built around this.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {GOALS.map((g) => (
                <button
                  key={g.value}
                  className={`option-btn ${data.goal === g.value ? "selected" : ""}`}
                  onClick={() => setData((d) => ({ ...d, goal: g.value }))}
                  id={`goal-${g.value.toLowerCase().replace(/\s/g, "-")}`}
                >
                  <span style={{ fontSize: 22 }}>{g.icon}</span>
                  <div>
                    <div style={{ fontWeight: 700 }}>{g.label}</div>
                    <div style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 400 }}>{g.desc}</div>
                  </div>
                  {data.goal === g.value && (
                    <span style={{ marginLeft: "auto", color: "var(--accent)" }}>✓</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 2: Experience */}
        {step === 2 && (
          <div>
            <p style={{ fontSize: 13, color: "var(--accent)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 10 }}>
              Your level
            </p>
            <h2 className="text-h2" style={{ marginBottom: 8 }}>Your experience level?</h2>
            <p className="text-body" style={{ marginBottom: 24 }}>
              We&apos;ll scale exercises to exactly where you are.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {LEVELS.map((l) => (
                <button
                  key={l.value}
                  className={`option-btn ${data.experience_level === l.value ? "selected" : ""}`}
                  onClick={() => setData((d) => ({ ...d, experience_level: l.value }))}
                  id={`level-${l.value.toLowerCase()}`}
                >
                  <span style={{ fontSize: 24 }}>{l.icon}</span>
                  <div>
                    <div style={{ fontWeight: 700 }}>{l.label}</div>
                    <div style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 400 }}>{l.desc}</div>
                  </div>
                  {data.experience_level === l.value && (
                    <span style={{ marginLeft: "auto", color: "var(--accent)" }}>✓</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 3: Equipment */}
        {step === 3 && (
          <div>
            <p style={{ fontSize: 13, color: "var(--accent)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 10 }}>
              Your gear
            </p>
            <h2 className="text-h2" style={{ marginBottom: 8 }}>What equipment do you have?</h2>
            <p className="text-body" style={{ marginBottom: 24 }}>
              AI will only program exercises you can actually do.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {EQUIPMENT_OPTIONS.map((eq) => (
                <button
                  key={eq.value}
                  className={`option-btn ${data.equipment.includes(eq.value) ? "selected" : ""}`}
                  onClick={() => toggleEquipment(eq.value)}
                  id={`eq-${eq.value}`}
                >
                  <span style={{ fontSize: 22 }}>{eq.icon}</span>
                  <span style={{ fontWeight: 700 }}>{eq.label}</span>
                  {data.equipment.includes(eq.value) && (
                    <span style={{ marginLeft: "auto", color: "var(--accent)" }}>✓</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 4: Days & Injuries */}
        {step === 4 && (
          <div>
            <p style={{ fontSize: 13, color: "var(--accent)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 10 }}>
              Your schedule
            </p>
            <h2 className="text-h2" style={{ marginBottom: 8 }}>Days per week &amp; injuries?</h2>
            <p className="text-body" style={{ marginBottom: 28 }}>
              We&apos;ll structure your training split and avoid aggravating injuries.
            </p>

            {/* Days stepper */}
            <p className="input-label">Training Days Per Week</p>
            <div className="stepper" style={{ marginBottom: 32 }}>
              <button
                className="stepper-btn"
                onClick={() => setData((d) => ({ ...d, days_per_week: Math.max(1, d.days_per_week - 1) }))}
                id="days-decrease"
              >
                −
              </button>
              <span className="stepper-value">{data.days_per_week}</span>
              <button
                className="stepper-btn"
                onClick={() => setData((d) => ({ ...d, days_per_week: Math.min(7, d.days_per_week + 1) }))}
                id="days-increase"
              >
                +
              </button>
            </div>

            {/* Injuries */}
            <p className="input-label">Any Injuries or Limitations?</p>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 8,
              }}
            >
              {INJURY_OPTIONS.map((inj) => (
                <button
                  key={inj}
                  className={`checkbox-btn ${data.injuries.includes(inj) || (inj === "None" && data.injuries.length === 0) ? "selected" : ""}`}
                  onClick={() => toggleInjury(inj)}
                  id={`injury-${inj.toLowerCase().replace(/\s/g, "-")}`}
                >
                  {inj}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 5: Muscle Groups */}
        {step === 5 && (
          <div>
            <p style={{ fontSize: 13, color: "var(--accent)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 10 }}>
              Target muscles
            </p>
            <h2 className="text-h2" style={{ marginBottom: 8 }}>Which muscles to prioritize?</h2>
            <p className="text-body" style={{ marginBottom: 24 }}>
              Select one or more muscle groups. Your AI plan focuses here.
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 32 }}>
              {BODY_PARTS.map((bp) => (
                <button
                  key={bp.value}
                  className={`option-btn ${data.body_parts.includes(bp.value) ? "selected" : ""}`}
                  onClick={() => toggleBodyPart(bp.value)}
                  id={`muscle-${bp.value.toLowerCase()}`}
                  style={{ justifyContent: "center", padding: "18px 12px" }}
                >
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: 28, marginBottom: 6 }}>{bp.icon}</div>
                    <div style={{ fontWeight: 700, fontSize: 13 }}>{bp.value}</div>
                  </div>
                  {data.body_parts.includes(bp.value) && (
                    <div
                      style={{
                        position: "absolute",
                        top: 8, right: 8,
                        color: "var(--accent)",
                        fontSize: 14,
                        fontWeight: 700,
                      }}
                    >
                      ✓
                    </div>
                  )}
                </button>
              ))}
            </div>

            {/* Error */}
            {error && (
              <div
                style={{
                  background: "rgba(255,69,0,0.1)",
                  border: "1px solid var(--border-accent)",
                  borderRadius: 8,
                  padding: "12px 16px",
                  fontSize: 13,
                  color: "var(--accent)",
                  marginBottom: 16,
                }}
              >
                ⚠️ {error}
              </div>
            )}

            {/* Summary */}
            <div
              className="card"
              style={{ padding: "16px", marginBottom: 20, fontSize: 12, color: "var(--text-secondary)" }}
            >
              <div style={{ fontWeight: 700, color: "var(--text-primary)", marginBottom: 8, fontSize: 13 }}>
                📋 Your Plan Summary
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <span>🎯 Goal: <strong style={{ color: "var(--text-primary)" }}>{data.goal}</strong></span>
                <span>⚡ Level: <strong style={{ color: "var(--text-primary)" }}>{data.experience_level}</strong></span>
                <span>📅 Days: <strong style={{ color: "var(--text-primary)" }}>{data.days_per_week} per week</strong></span>
                <span>🏋️ Equipment: <strong style={{ color: "var(--text-primary)" }}>{data.equipment.join(", ") || "None"}</strong></span>
                <span>💪 Muscles: <strong style={{ color: "var(--text-primary)" }}>{data.body_parts.join(", ")}</strong></span>
              </div>
            </div>
          </div>
        )}

        {/* ── Navigation ───────────────────────────────────────── */}
        <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
          {step > 0 && (
            <button
              className="btn btn-secondary"
              style={{ flex: 1 }}
              onClick={() => setStep((s) => s - 1)}
              id="onboarding-back"
            >
              ← Back
            </button>
          )}

          {step < TOTAL_STEPS - 1 ? (
            <button
              className="btn btn-primary"
              style={{ flex: 1, opacity: canProceed() ? 1 : 0.5 }}
              disabled={!canProceed()}
              onClick={() => setStep((s) => s + 1)}
              id="onboarding-next"
            >
              Continue →
            </button>
          ) : (
            <button
              className="btn btn-primary"
              style={{ flex: 1, opacity: canProceed() && !loading ? 1 : 0.5 }}
              disabled={!canProceed() || loading}
              onClick={handleSubmit}
              id="onboarding-generate"
            >
              {loading ? (
                <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />
                  Generating Plan...
                </span>
              ) : (
                "⚡ Generate My Plan"
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
