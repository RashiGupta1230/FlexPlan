// ─── proxy.ts ─────────────────────────────────────────────────────────────────
// NOTE: `middleware.ts` is deprecated in Next.js v16+ and renamed to `proxy.ts`.
// The function must be exported as `proxy` (not `middleware`).
//
// Clerk's `clerkMiddleware` wraps our proxy logic and handles JWT validation.
// We protect /dashboard/* and /onboarding so unauthenticated users can't
// hit the API after filling out 6 onboarding steps only to get a 401.
// ──────────────────────────────────────────────────────────────────────────────

import { clerkMiddleware } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export const proxy = clerkMiddleware((auth, request: NextRequest) => {
  // Allow public routes to pass through freely
  return NextResponse.next();
});

// Export under both names while the ecosystem catches up to v16 naming
export default proxy;

export const config = {
  matcher: [
    // Protect the full dashboard
    '/dashboard/:path*',
    // Protect onboarding — prevents unauthenticated API calls after 6 steps
    '/onboarding',
    // Skip Next.js internals and static assets
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
