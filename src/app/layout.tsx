import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "FlexPlan — AI Calisthenics Coach",
  description:
    "Master your bodyweight with AI-powered personalized calisthenics workout plans and nutrition guides. Get your custom plan in 30 seconds.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body
        className="min-h-screen flex flex-col"
        style={{
          background: "var(--bg-primary)",
          color: "var(--text-primary)",
          fontFamily: "var(--font-inter, Inter, system-ui, sans-serif)",
        }}
      >
        <ClerkProvider>{children}</ClerkProvider>
      </body>
    </html>
  );
}
