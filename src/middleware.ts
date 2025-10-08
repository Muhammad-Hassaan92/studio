import { NextResponse, type NextRequest } from 'next/server';
import { auth } from 'firebase-admin';
import { cookies } from 'next/headers';

const PROTECTED_ROUTES = ['/dashboard'];
const PUBLIC_ROUTES = ['/', '/signup'];

// This is a simplified example. In a real app, you'd initialize the admin app elsewhere.
// IMPORTANT: Your service account credentials should be set as environment variables.
// See: https://firebase.google.com/docs/admin/setup#initialize-sdk
import { getApps, initializeApp, cert } from 'firebase-admin/app';

// It is safe to expose these values as they are not secrets.
const serviceAccount = {
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
  privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
}

if (!getApps().length) {
  initializeApp({
    credential: cert(serviceAccount),
  });
}


export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const cookieStore = cookies();
  const sessionCookie = cookieStore.get('session')?.value;

  // If trying to access a protected route without a session, redirect to login
  if (PROTECTED_ROUTES.some(path => pathname.startsWith(path))) {
    if (!sessionCookie) {
      return NextResponse.redirect(new URL('/', request.url));
    }
    try {
      // Verify the session cookie. This throws an error if invalid.
      await auth().verifySessionCookie(sessionCookie, true);
    } catch (error) {
      // Session cookie is invalid, redirect to login.
      console.error('Session cookie verification failed:', error);
      const response = NextResponse.redirect(new URL('/', request.url));
      // Clear the invalid cookie
      response.cookies.delete('session');
      return response;
    }
  }


  // If logged in (valid session) and trying to access login/signup, redirect to dashboard
  if (PUBLIC_ROUTES.includes(pathname)) {
     if (sessionCookie) {
      try {
        await auth().verifySessionCookie(sessionCookie, true);
        // If the cookie is valid, they are logged in, so redirect to dashboard
        return NextResponse.redirect(new URL('/dashboard', request.url));
      } catch (error) {
        // Cookie is invalid, let them stay on the public route
      }
    }
  }


  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - auth (for our api route)
     */
    '/((?!api|auth|_next/static|_next/image|favicon.ico).*)',
  ],
};
