'use client';

import { useMemo, DependencyList } from 'react';

/**
 * A generic type for Firestore queries or document references that includes
 * a memoization flag.
 */
type MemoizableFirebaseObject = {
  __memo?: boolean;
};

/**
 * Custom hook to memoize Firebase query or document references.
 *
 * This hook is a lightweight wrapper around `React.useMemo` that adds a
 * `__memo` flag to the created object. Hooks like `useCollection` and `useDoc`
 * can check for this flag to enforce memoization, preventing costly re-renders
 * and query re-executions.
 *
 * By wrapping your Firestore reference creators with this hook, you ensure that
 * the reference object remains stable across component renders unless its
 * dependencies change, which is a critical performance optimization.
 *
 * @template T The type of the Firebase object being memoized (e.g., Query, DocumentReference).
 * @param {() => T | null | undefined} factory A function that creates the Firebase object.
 * It should return null or undefined if the inputs are not ready (e.g., a required ID is missing).
 * @param {DependencyList} deps The dependency array for the `useMemo` hook. The factory
 * function will only be re-executed if one of these dependencies changes.
 * @returns {T | null | undefined} The memoized Firebase object, or null/undefined if the
 * factory returns a falsy value.
 *
 * @example
 * const memoizedQuery = useMemoFirebase(() => {
 *   if (!userId) return null;
 *   return query(collection(db, 'users', userId, 'posts'));
 * }, [userId]);
 *
 * const { data } = useCollection(memoizedQuery);
 */
export function useMemoFirebase<T extends object>(
  factory: () => T | null | undefined,
  deps: DependencyList
): T | null | undefined {

  const memoizedObject = useMemo(() => {
    const obj = factory();
    if (obj) {
      // Attach the __memo flag to enforce memoization in consumer hooks.
      (obj as MemoizableFirebaseObject).__memo = true;
    }
    return obj;
  }, deps);

  return memoizedObject;
}
