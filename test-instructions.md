# Test Instructions

Follow these steps to test the changes made in this pull request.

## 1. Set up the local environment

1.  **Create a `.env.local` file**: Copy the contents of `.env.example` into a new file named `.env.local`. Replace the placeholder values with your Firebase project's configuration.

2.  **Install dependencies**: Run `npm install` to install all of the project's dependencies.

## 2. Test the build

1.  **Run the build command**: Run `npm run build` to compile the project. The build should complete successfully without any errors.

## 3. Test the application

1.  **Start the development server**: Run `npm run dev` to start the development server.

2.  **Test the application**: Open the application in your browser and perform the following actions:

    *   Sign up for a new account.
    *   Create a new farm.
    *   Add a crop to the farm.
    *   Verify that the farm and crop data are displayed correctly on the dashboard.
    *   Verify that the security rules are working correctly by trying to access data that you are not authorized to access.

## 4. Test the CI workflow

1.  **Create a pull request**: Create a new pull request and push your changes to it. The CI workflow should automatically run and report the status of the build and tests.
