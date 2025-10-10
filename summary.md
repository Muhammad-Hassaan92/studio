# Summary of Changes

This pull request addresses several critical issues related to Firebase integration in a Next.js application. The changes are designed to fix build-time and runtime errors, improve security, and streamline the development workflow.

## Key Changes

- **Firebase Initialization**: Corrected the Firebase initialization logic in `src/firebase/index.ts` to use the `getApps()` and `getApp()` functions. This ensures that Firebase is initialized only once, preventing the `app/no-options` error during server-side rendering and hot-reloading.

- **Firestore Hooks**: Refactored the `useCollection` and `useDoc` hooks to be more robust. They now handle `null` or `undefined` references gracefully, preventing runtime crashes. Additionally, a new `useMemoFirebase` hook was introduced to enforce memoization of Firestore queries, which prevents infinite re-renders and improves performance.

- **Security Rules**: The `firestore.rules` file has been updated with a more secure set of rules. The new rules implement role-based access control, allowing only authorized users to access specific data.

- **Environment Variables**: A `.env.example` file has been added to the project to make it easier for new developers to set up their local environment.

- **Continuous Integration**: A GitHub Actions workflow has been set up to automatically run linting and build checks on every pull request. This will help to ensure code quality and prevent regressions.

## Rationale

The previous implementation had several issues that made the application unstable and insecure. The most critical issue was the incorrect initialization of Firebase, which caused the application to crash frequently. The Firestore hooks were also not robust enough to handle all edge cases, which led to runtime errors.

By addressing these issues, we have made the application more stable, secure, and easier to maintain. The new CI workflow will also help to ensure that the codebase remains in a good state over time.
