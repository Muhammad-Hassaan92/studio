
import { NextResponse, type NextRequest } from 'next/server';
import { auth } from 'firebase-admin';
import { cookies } from 'next/headers';

// This is a simplified example. In a real app, you'd initialize the admin app elsewhere.
// IMPORTANT: Your service account credentials should be set as environment variables.
// See: https://firebase.google.com/docs/admin/setup#initialize-sdk
import { getApps, initializeApp, cert } from 'firebase-admin/app';

// It is safe to expose these values as they are not secrets.
const serviceAccount = {
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
  privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
};

if (!getApps().length) {
  initializeApp({
    credential: cert(serviceAccount),
  });
}

// Function to handle POST requests to create a session
export async function POST(request: NextRequest) {
  const { idToken } = await request.json();

  if (!idToken) {
    return NextResponse.json({ error: 'ID token is required.' }, { status: 400 });
  }

  // Set session expiration to 5 days.
  const expiresIn = 60 * 60 * 24 * 5 * 1000;

  try {
    const sessionCookie = await auth().createSessionCookie(idToken, { expiresIn });
    const options = {
      name: 'session',
      value: sessionCookie,
      maxAge: expiresIn,
      httpOnly: true,
      secure: true,
    };

    // Set the cookie in the response
    cookies().set(options);

    return NextResponse.json({ status: 'success' }, { status: 200 });
  } catch (error) {
    console.error('Session cookie creation failed:', error);
    return NextResponse.json({ error: 'Failed to create session.' }, { status: 401 });
  }
}

// Function to handle DELETE requests to clear the session
export async function DELETE(request: NextRequest) {
  try {
    // Clear the 'session' cookie
    cookies().delete('session');
    return NextResponse.json({ status: 'success' }, { status: 200 });
  } catch (error) {
    console.error('Session cookie deletion failed:', error);
    return NextResponse.json({ error: 'Failed to delete session.' }, { status: 500 });
  }
}
