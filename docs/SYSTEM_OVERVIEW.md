# System Overview: Urban Harvest

This document provides a comprehensive overview of the Urban Harvest application, including its functionality, technical architecture, and design system.

## 1. Core Functionality

Urban Harvest is a web application designed for agricultural technicians to plan, monitor, and optimize operations across a network of urban vertical farms.

### Key Features:

*   **Interactive Operations Calendar:**
    *   Displays a full-month calendar view.
    *   Populates the calendar with scheduled farming tasks from a data source (`src/lib/data.ts`).
    *   Tasks are visually marked on the calendar days.
    *   Users can navigate between months.

*   **Task Visualization & Details:**
    *   Within each calendar cell, a summary of tasks for that day is shown, including an icon for the task type, the task description, and badges for the farm location and activity type.
    *   Clicking on a day selects it and displays a full list of that day's tasks in a right-hand sidebar.
    *   Clicking on any task (either in the calendar cell or the sidebar) opens a "Task Details" dialog.

*   **Task Management:**
    *   In the details dialog, users can:
        *   Add or edit completion notes for a task.
        *   Set a "Completion Date" using a date picker.
        *   Set a "Reminder Date" for follow-up.
        *   Save these changes.

*   **Filtering:**
    *   The main header contains dropdown filters that allow users to filter the displayed calendar tasks by **Farm** (Downtown Spire, Riverbend Greenhouse) and **Activity** (Planting, Harvest, Maintenance).

## 2. AI-Powered Features

The application is enhanced with generative AI capabilities powered by Google's Gemini models through the Genkit library. An API key stored in the `.env` file is required for these features to function.

*   **AI Crop Idea Generation:**
    *   A "Generate Crop Ideas" button in the header opens a dialog.
    *   The user can enter any category (e.g., "fast-growing winter greens").
    *   The app sends this topic to an AI flow (`generate-crop-ideas`).
    *   The AI brainstorms and returns a list of 5 crop ideas, each containing a crop name, a growing tip, and a suggested culinary use.
    *   These ideas are then displayed as formatted cards in the dialog.

*   **AI Yield Optimization:**
    *   Inside the "Task Details" dialog, a button labeled "Optimize Yield" is available.
    *   When clicked, the app sends the current task's details (farm, crop name, growth stage, etc.) to an AI flow (`optimize-yield`).
    *   The AI analyzes this information and provides a list of actionable suggestions to improve the crop's yield, flavor, or growth rate based on agricultural best practices.
    *   The suggestions are displayed in an accordion section within the dialog.

## 3. Technical Stack & Architecture

*   **Framework:** [Next.js](https://nextjs.org/) 15 (with App Router)
*   **Language:** [TypeScript](https://www.typescriptlang.org/)
*   **UI Library:** [React](https://react.dev/)
*   **Component Library:** [ShadCN/UI](https://ui.shadcn.com/) - A collection of accessible and reusable components.
*   **Styling:** [Tailwind CSS](https://tailwindcss.com/) for utility-first styling.
*   **Generative AI:** [Genkit](https://firebase.google.com/docs/genkit) (v1.x) orchestrates calls to the Gemini API via the `@genkit-ai/google-genai` plugin.
*   **Server Logic:** Next.js Server Actions (`src/app/actions.ts`) are used to securely call the server-side Genkit flows from client components.
*   **Form Management:** [React Hook Form](https://react-hook-form.com/) for managing form state and validation.
*   **Schema Validation:** [Zod](https://zod.dev/) for type-safe schema definition and validation, used in both forms and AI flow inputs/outputs.
*   **Date/Time:** [date-fns](https://date-fns.org/) for robust date manipulation and formatting.
*   **Icons:** [Lucide React](https://lucide.dev/) for a clean and consistent icon set.
*   **Deployment:** The application is configured for deployment on **Firebase App Hosting**, as defined in `apphosting.yaml`.

## 4. Design System & Theming

The visual identity is managed through a theming system built on CSS variables, allowing for consistent light and dark modes.

*   **Fonts:**
    *   **Headlines:** 'Space Grotesk' (via Google Fonts)
    *   **Body/UI:** 'PT Sans' (via Google Fonts)

*   **Color Palette:**
    The core colors are defined as HSL variables in `src/app/globals.css`.

    *   **Light Mode:**
        *   `--background`: `208 100% 97%` (Very light, airy blue)
        *   `--foreground`: `224 71.4% 4.1%` (Near-black, desaturated blue)
        *   `--primary`: `180 100% 25.1%` (A strong, dark teal for primary actions)
        *   `--primary-foreground`: `180 100% 95%` (High-contrast light text for primary elements)
        *   `--accent`: `51 100% 50%` (Vibrant yellow-gold for highlights and indicators)
        *   `--border`: `220 13% 91%` (Light gray for borders and separators)

    *   **Dark Mode:**
        *   `--background`: `224 71.4% 4.1%` (Very dark, near-black blue)
        *   `--foreground`: `210 20% 98%` (Soft white/light gray for text)
        *   `--primary`: `180 100% 35%` (A brighter, more vivid teal than in light mode)
        *   `--accent`: `51 100% 60%` (A brighter, more luminous gold)
        *   `--border`: `215 27.9% 16.9%` (Dark, subtle blue-gray for borders)

*   **UI Elements:**
    *   **Radius:** A consistent corner radius of `0.5rem` is used for a modern, rounded look on cards, buttons, and inputs.
    *   **Shadows:** Subtle shadows are used on cards and dialogs to create depth.

## 5. Configuration & "Power"

*   **AI Power Source:** The application's intelligence is powered by **Google's Gemini API**.
*   **API Key Management:** A valid Gemini API key is **required** for the AI features to work. This key must be placed in the `.env` file at the root of the project:
    ```
    GEMINI_API_KEY="YOUR_API_KEY_HERE"
    ```
*   **Hosting:** The `apphosting.yaml` file configures the application for deployment on Firebase App Hosting. By default, it is set to run with a maximum of 1 server instance, which can be scaled up for higher traffic.
