import Link from "next/link";

export default function Home() {
  return (
    <main
      className="min-h-screen dot-bg flex flex-col"
      style={{ background: "var(--bg-primary)" }}
    >
      {/* ── NAV ─────────────────────────────────────────────────── */}
      <nav className="app-navbar" role="navigation">
        <span className="navbar-logo">
          Flex<span>Plan</span>
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <Link
            href="/sign-in"
            className="btn btn-ghost btn-sm"
            style={{ color: "var(--text-secondary)" }}
          >
            Log in
          </Link>
          <Link href="/onboarding" className="btn btn-primary btn-sm" id="nav-cta">
            Get Started
          </Link>
        </div>
      </nav>

      {/* ── HERO ────────────────────────────────────────────────── */}
      <section
        className="animate-fade-in"
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          padding: "60px 20px 80px",
          maxWidth: 600,
          margin: "0 auto",
        }}
      >
        <div className="badge badge-accent" style={{ marginBottom: 20 }}>
          <span>⚡</span> AI-POWERED FITNESS COACH
        </div>

        <h1
          className="text-h1"
          style={{ marginBottom: 20, color: "var(--text-primary)" }}
        >
          Rise &amp; Grind.<br />
          <span style={{ color: "var(--accent)" }}>Your Way.</span>
        </h1>

        <p
          className="text-body"
          style={{
            maxWidth: 480,
            fontSize: 16,
            marginBottom: 40,
            lineHeight: 1.7,
          }}
        >
          Get a hyper-personalized calisthenics workout plan in 30 seconds.
          Track your vitality score, streak, and daily metrics — all in one
          dark, premium dashboard.
        </p>

        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
          <Link href="/onboarding" className="btn btn-primary btn-lg" id="hero-cta">
            Generate My Plan Free →
          </Link>
          <a href="#features" className="btn btn-secondary btn-lg">
            See How It Works
          </a>
        </div>

        <p style={{ marginTop: 20, fontSize: 13, color: "var(--text-muted)" }}>
          ✓ Free forever &nbsp;·&nbsp; ✓ No credit card &nbsp;·&nbsp; ✓ 30 seconds setup
        </p>
      </section>

      {/* ── FEATURE CARDS ──────────────────────────────────────── */}
      <section
        id="features"
        style={{
          padding: "0 20px 80px",
          maxWidth: 1100,
          margin: "0 auto",
          width: "100%",
        }}
      >
        <p
          style={{
            textAlign: "center",
            fontSize: 13,
            fontWeight: 700,
            color: "var(--accent)",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            marginBottom: 12,
          }}
        >
          Everything You Need
        </p>
        <h2
          className="text-h2"
          style={{ textAlign: "center", marginBottom: 40 }}
        >
          Built for Real Performance
        </h2>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: 16,
          }}
        >
          {[
            {
              icon: "🧠",
              color: "var(--accent)",
              title: "AI Workout Generator",
              desc: "30-second personalized plans based on your goals, equipment, experience, and injuries.",
            },
            {
              icon: "📊",
              color: "var(--teal)",
              title: "Vitality Score",
              desc: "Track your metabolic health with a live vitality score that updates as you train and log.",
            },
            {
              icon: "🔥",
              color: "var(--yellow)",
              title: "Streak & Consistency",
              desc: "Daily streak tracking and a GitHub-style consistency heatmap keep you accountable.",
            },
            {
              icon: "🥗",
              color: "var(--green)",
              title: "AI Nutrition Plans",
              desc: "Macro targets and localized meal recommendations powered by AI and your TDEE.",
            },
            {
              icon: "⏱️",
              color: "var(--blue)",
              title: "Guided Workouts",
              desc: "Live workout mode with countdown timers, exercise cues, and set completion tracking.",
            },
            {
              icon: "🏆",
              color: "var(--purple)",
              title: "Achievements",
              desc: "Unlock milestone badges as you hit your 7-day streak, PR goals, and consistency targets.",
            },
          ].map((f) => (
            <div
              key={f.title}
              className="card"
              style={{ padding: 24 }}
            >
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 12,
                  background: `${f.color}18`,
                  border: `1px solid ${f.color}30`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 22,
                  marginBottom: 14,
                }}
              >
                {f.icon}
              </div>
              <h3
                style={{
                  fontSize: 15,
                  fontWeight: 700,
                  marginBottom: 8,
                  color: "var(--text-primary)",
                }}
              >
                {f.title}
              </h3>
              <p className="text-body" style={{ fontSize: 13 }}>
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA BOTTOM ──────────────────────────────────────────── */}
      <section
        style={{
          background: "linear-gradient(135deg, var(--accent-dark), var(--accent))",
          padding: "60px 20px",
          textAlign: "center",
        }}
      >
        <h2
          style={{
            fontSize: "clamp(24px, 4vw, 36px)",
            fontWeight: 800,
            color: "#fff",
            marginBottom: 16,
          }}
        >
          Start Training Smarter Today
        </h2>
        <p
          style={{
            color: "rgba(255,255,255,0.8)",
            fontSize: 16,
            marginBottom: 32,
          }}
        >
          Join thousands of athletes already using FlexPlan.
        </p>
        <Link
          href="/onboarding"
          className="btn"
          id="bottom-cta"
          style={{
            background: "#fff",
            color: "var(--accent)",
            padding: "16px 36px",
            fontSize: 16,
            fontWeight: 800,
            borderRadius: 9999,
            boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          Generate My Free Plan →
        </Link>
      </section>

      {/* ── FOOTER ───────────────────────────────────────────────── */}
      <footer
        style={{
          background: "var(--bg-secondary)",
          borderTop: "1px solid var(--border)",
          padding: "24px 20px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <span className="navbar-logo">
          Flex<span>Plan</span>
        </span>
        <span style={{ fontSize: 13, color: "var(--text-muted)" }}>
          © 2026 FlexPlan. All rights reserved.
        </span>
      </footer>
    </main>
  );
}
