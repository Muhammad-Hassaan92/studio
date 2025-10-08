# **App Name**: SmartAgro Advisor

## Core Features:

- User Authentication & Roles: Secure user authentication via Firebase Authentication (Email, Google, and Phone). Implements role-based access control for Farmer, Advisor, and Admin. User profiles stored in Firestore, containing farm ownership, preferred language, and access permissions. Integrated Firebase Security Rules ensure role-based data isolation and privacy.
- Farm & Crop Data Management: Manage farm locations and metadata (geo-coordinates, boundaries, soil type, and irrigation method). Use Google Maps API for mapping and field boundary visualization. Track key crop metrics: soil moisture, temperature, yield estimates, irrigation schedules. All data stored and synced in Firestore with offline persistence enabled.
- Precision Irrigation Automation: Agentic workflow in Firebase Studio automatically reads real-time or simulated soil moisture data. Compares readings with crop-specific water thresholds. If below threshold → triggers Firebase Cloud Messaging (FCM) alert to the farmer. Automatically updates the Next Irrigation Due field in Firestore. Workflow managed via Firebase Studio’s Agentic Builder for automation and monitoring.
- AI-Powered Crop Advisory: Gemini + Genkit integration analyzes yield, weather, and soil data. Generates AI-driven recommendations such as “Increase irrigation frequency” or “Add nitrogen fertilizer.” Advisories stored in Firestore and distributed to farmers via FCM. Optional voice assistant mode (Text-to-Speech) provides audio playback of advisory messages.
- Localization & Accessibility: Multilingual UI (English + Urdu) using Google Translate API with real-time language switching. Voice output (Text-to-Speech) for low-literacy accessibility. Offline caching and Firestore persistence support use in low-bandwidth environments. Optimized synchronization minimizes data usage and cost.
- Analytics & Dashboard: Firebase Analytics monitors user engagement and app performance. Cloud Functions handle backend triggers (e.g., “low moisture” → alert). Advisor dashboard displays farms, yield trends, and irrigation efficiency. Automatic report generation via Firestore data aggregation.
- Tailwind-Based UI Components: Clean, modern dashboard layout built with Next.js, TypeScript, and Tailwind CSS. Main sections: Home (Overview), My Farm, Crop Health, Irrigation Alerts, Advisory Feed, Settings (Language, Profile) Focus on simplicity, clarity, large typography, and color-coded indicators (green = healthy, red = critical).

## Style Guidelines:

- Color Palette: Earth tones (greens, browns, beige) — familiar and natural to the agricultural context.
- Headline → PT Sans, sans-serif (modern yet approachable).
- Body → Inter, sans-serif (clean and readable).
- Iconography: Minimalist agricultural icons for crops, soil, irrigation, and advisories.
- Animation: Subtle transitions (e.g., data refresh fade-in) to enhance UX without distraction.