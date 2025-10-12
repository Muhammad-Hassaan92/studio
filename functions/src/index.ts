import { initializeApp } from 'firebase-admin/app';

// Initialize the Firebase Admin SDK
initializeApp();

// Export functions from other files as we create them
export * from './alerts';
