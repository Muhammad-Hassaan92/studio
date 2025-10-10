'use client';

import { useState, useEffect } from 'react';
import {
  onSnapshot,
  doc,
  DocumentReference,
  DocumentData,
  FirestoreError,
} from 'firebase/firestore';
import { db } from '@/firebase';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { WithId } from './use-collection';

/**
 * Interface for the return value of the useDoc hook.
 * @template T Type of the document data.
 */
export interface UseDocResult<T> {
  data: WithId<T> | null; // Document data with ID, or null.
  isLoading: boolean; // True if loading.
  error: FirestoreError | Error | null; // Error object, or null.
}

/**
 * React hook to subscribe to a single Firestore document in real-time.
 * It is safe for SSR and includes safeguards against common issues like invalid
 * paths and infinite re-renders.
 *
 * IMPORTANT: The document reference passed to this hook MUST be memoized,
 * ideally using the `useMemoFirebase` helper. This is enforced by a runtime check.
 *
 * @template T The expected type of the document.
 * @param {DocumentReference<DocumentData> | null | undefined} memoizedDocRef
 * The memoized Firestore DocumentReference. If null or undefined, the hook
 * will not execute a query and will return a non-loading state with null data.
 * @returns {UseDocResult<T>} An object with `data`, `isLoading`, and `error` properties.
 */
export function useDoc<T = any>(
  memoizedDocRef: (DocumentReference<DocumentData> & { __memo?: boolean }) | null | undefined
): UseDocResult<T> {
  const [data, setData] = useState<WithId<T> | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<FirestoreError | Error | null>(null);

  if (memoizedDocRef && !memoizedDocRef.__memo) {
    throw new Error(
      'A document reference passed to useDoc was not properly memoized using useMemoFirebase. This will cause infinite render loops.'
    );
  }

  useEffect(() => {
    if (!memoizedDocRef) {
      setData(null);
      setIsLoading(false);
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);
    setData(null);

    const unsubscribe = onSnapshot(
      memoizedDocRef,
      (doc) => {
        if (doc.exists()) {
          setData({ ...(doc.data() as T), id: doc.id });
        } else {
          // When the document does not exist, it's not an error, but there is no data.
          setData(null);
        }
        setIsLoading(false);
      },
      (error: FirestoreError) => {
        const contextualError = new FirestorePermissionError({
          operation: 'read',
          path: memoizedDocRef.path,
        });
        console.error(`Firestore permission error on path: '${memoizedDocRef.path}'`, error);
        setError(contextualError);
        setData(null);
        setIsLoading(false);
        errorEmitter.emit('permission-error', contextualError);
      }
    );

    return () => unsubscribe();
  }, [memoizedDocRef]);

  return { data, isLoading, error };
}
