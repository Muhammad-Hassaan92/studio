// This file is a barrel for all Firebase-related functionality.
// It is intended to be used in Server Components where you can't
// initialize the full client-side SDK.

// For client-side components, use the providers and hooks from
// other files in this directory.

export * from './provider';
export * from './hooks/use-memo-firebase';
export * from './firestore/use-collection';
export * from './firestore/use-doc';
export * from './non-blocking-updates';
export * from './client-provider';
export * from './storage';
