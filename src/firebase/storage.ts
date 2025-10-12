'use client';

import { useFirebase } from './provider';
import { getStorage } from 'firebase/storage';

/**
 * Hook to access Firebase Storage instance.
 * Ensures that the app is initialized before returning the storage instance.
 */
export const useStorage = () => {
  const { firebaseApp } = useFirebase();
  return getStorage(firebaseApp);
};
