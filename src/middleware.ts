
import { NextResponse, type NextRequest } from 'next/server';

const PROTECTED_ROUTES = ['/dashboard'];
const PUBLIC_ROUTES = ['/', '/signup'];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionCookie = request.cookies.get('session');

  const headers = new Headers(request.headers);
  headers.set('x-pathname', pathname);

  const isProtectedRoute = PROTECTED_ROUTES.some(path => pathname.startsWith(path));
  const isPublicRoute = PUBLIC_ROUTES.includes(pathname);

  // If trying to access a protected route without a session cookie, redirect to login
  if (isProtectedRoute && !sessionCookie) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  // If the user has a session cookie and tries to access a public-only route (like login/signup),
  // redirect them to the dashboard.
  if (isPublicRoute && sessionCookie) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next({
    request: {
      headers,
    },
  });
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
