import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Next.js Edge Middleware for Route Protection.
 * Runs on Vercel Edge Network before page rendering.
 * 
 * Logic:
 * 1. Read 'auth_token' cookie.
 * 2. If accessing /admin or /account without token -> redirect to /login.
 * 3. If accessing /login or /register with token -> redirect to /.
 * 4. Pass through otherwise.
 */

export function middleware(request: NextRequest) {
  // [PRIVATE LOGIC: Request parsing and redirection rules]
  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/account/:path*', '/login', '/register'],
};
