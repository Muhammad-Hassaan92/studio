'use client';

import { useState, useEffect } from 'react';
import {
  Query,
  onSnapshot,
  DocumentData,
  FirestoreError,
  QuerySnapshot,
  CollectionReference,
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

/** Utility type to add an 'id' field to a given type T. */
export type WithId<T> = T & { id:string };

/**
 * Interface for the return value of the useCollection hook.
 * @template T Type of the document data.
 */
export interface UseCollectionResult<T> {
  data: WithId<T>[] | null;
  isLoading: boolean;
  error: FirestoreError | Error | null;
}

// This internal type is used to access the path of a query for logging and error reporting.
// It relies on internal properties of the Firebase SDK and may break in future updates.
interface InternalQuery extends Query<DocumentData> {
  _query: {
    path: {
      canonicalString(): string;
    }
  }
}

/**
 * React hook to subscribe to a Firestore collection or query in real-time.
 * It is safe for SSR and includes safeguards against common issues like invalid
 * paths and infinite re-renders.
 *
 * IMPORTANT: The query or collection reference passed to this hook MUST be memoized,
 * ideally using the `useMemoFirebase` helper. This is enforced by a runtime check.
 *
 * @template T The expected type of the documents in the collection.
 * @param {CollectionReference<DocumentData> | Query<DocumentData> | null | undefined} memoizedTargetRefOrQuery
 * The memoized Firestore CollectionReference or Query. If null or undefined, the hook
 * will not execute a query and will return a non-loading state with null data.
 * @returns {UseCollectionResult<T>} An object with `data`, `isLoading`, and `error` properties.
 */
export function useCollection<T = any>(
    memoizedTargetRefOrQuery: ((CollectionReference<DocumentData> | Query<DocumentData>) & {__memo?: boolean})  | null | undefined,
): UseCollectionResult<T> {
  const [data, setData] = useState<WithId<T>[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<FirestoreError | Error | null>(null);

  if (memoizedTargetRefOrQuery && !memoizedTargetRefOrQuery.__memo) {
    // This error is thrown to enforce memoization of the query object.
    // Without memoization, a new query object would be created on every render,
    // leading to an infinite loop of useEffect calls.
    throw new Error('A query passed to useCollection was not properly memoized using useMemoFirebase. This will cause infinite render loops.');
  }

  useEffect(() => {
    // When the query is not ready (e.g., waiting for an ID from user input),
    // reset the state and do not attempt to query Firestore.
    if (!memoizedTargetRefOrQuery) {
      setData(null);
      setIsLoading(false); // Not loading because we are not fetching; we are waiting.
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);
    setData(null); // Clear previous data while new data is loading.

    let path: string | undefined;
    try {
      if (memoizedTargetRefOrQuery.type === 'collection') {
        path = (memoizedTargetRefOrQuery as CollectionReference).path;
      } else if (memoizedTargetRefOrQuery.type === 'query') {
        path = (memoizedTargetRefOrQuery as unknown as InternalQuery)._query.path.canonicalString();
      }
    } catch (e) {
      console.error("useCollection: Could not determine query path. This might happen if Firestore's internal API has changed.", e);
    }

    // Prevent queries to the root of the database which are not allowed by Firestore security rules by default and are often a sign of a bug.
    if (!path || path === '/') {
      const invalidPathError = new Error('Root collection queries are not allowed, or the path is invalid.');
      console.error(invalidPathError.message, { query: memoizedTargetRefOrQuery });
      setError(invalidPathError);
      setIsLoading(false);
      setData(null);
      return;
    }

    const unsubscribe = onSnapshot(
      memoizedTargetRefOrQuery,
      (snapshot: QuerySnapshot<DocumentData>) => {
        const results: WithId<T>[] = snapshot.docs.map((doc) => ({
          ...(doc.data() as T),
          id: doc.id,
        }));
        setData(results);
        setError(null);
        setIsLoading(false);
      },
      (error: FirestoreError) => {
        const contextualError = new FirestorePermissionError({
          operation: 'list',
          path: path || 'unknown',
        });
        console.error(`Firestore permission error on path: '${path}'`, error);
        setError(contextualError);
        setData(null);
        setIsLoading(false);

        errorEmitter.emit('permission-error', contextualError);
      }
    );

    // Cleanup subscription on component unmount or when the query changes.
    return () => unsubscribe();
  }, [memoizedTargetRefOrQuery]);

  return { data, isLoading, error };
}
