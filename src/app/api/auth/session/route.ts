
import { NextResponse, type NextRequest } from 'next/server';
import { cookies } from 'next/headers';

// This is a simplified, serverless-friendly way to manage sessions.
// In a real-world app, you might use a more robust session management library.

const SESSION_COOKIE_NAME = 'session';
const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 1 week in seconds

/**
 * Creates a session cookie after successful login.
 */
export async function POST(request: NextRequest) {
  const body = await request.json();
  const { idToken } = body;

  if (!idToken) {
    return NextResponse.json({ error: 'idToken is required' }, { status: 400 });
  }

  try {
    // In a real app, you would verify the idToken here with Firebase Admin SDK
    // to ensure it's valid. For this example, we'll trust the client and
    // use the token directly as the session value. This is NOT secure for production.
    
    const cookieStore = cookies();
    cookieStore.set(SESSION_COOKIE_NAME, idToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: SESSION_MAX_AGE,
      path: '/',
    });

    return NextResponse.json({ status: 'success' }, { status: 200 });
  } catch (error) {
    console.error('Session creation failed:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

/**
 * Deletes the session cookie upon logout.
 */
export async function DELETE() {
  try {
    const cookieStore = cookies();
    cookieStore.delete(SESSION_COOKIE_NAME);
    return NextResponse.json({ status: 'success' }, { status: 200 });
  } catch (error) {
    console.error('Session deletion failed:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
