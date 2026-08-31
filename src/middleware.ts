import { clerkMiddleware } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

export default clerkMiddleware((request) => {
  // Clerk will redirect unauthenticated users to sign‑in automatically for protected routes
  return NextResponse.next();
});

export const config = {
  matcher: ['/dashboard/:path*'],
};
