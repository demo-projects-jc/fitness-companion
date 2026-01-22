# Health Tracking App

A comprehensive health tracking application built with Next.js, allowing users to log workouts and meals, track macronutrients, and visualize progress.

## Features

-   **Workout Log**: Track exercises, sets, reps, and weights.
-   **Meal Log**: Log meals with calorie and macro breakdowns.
-   **Calendar View**: Visualize daily and monthly progress.
-   **Macro Tracking**: Set daily goals and track real-time progress.

## Tech Stack

-   **Framework**: Next.js 14 (App Router)
-   **Language**: TypeScript
-   **Styling**: Tailwind CSS
-   **UI Components**: Lucide React
-   **Charts**: Recharts

## Getting Started

1.  Clone the repository:
    ```bash
    git clone https://github.com/yourusername/health-app.git
    cd health-app
    ```

2.  Install dependencies:
    ```bash
    npm install
    # or
    yarn install
    ```

3.  Run the development server:
    ```bash
    npm run dev
    ```

4.  Open [http://localhost:3000](http://localhost:3000) with your browser.

## Deployment & Persistence Warning

This application currently uses a **local JSON file (`data/db.json`)** as its database.

### Deploying to Vercel
You can deploy this app to Vercel, but please be aware of the following limitation:

> [!WARNING]
> **Data Persistence on Vercel**
> Vercel's serverless environment is **read-only** (ephemeral).
> -   You **CAN** read the initial data from `db.json`.
> -   You **CANNOT** permanently write new data to `db.json` on Vercel. Any meals or workouts you log will **disappear** when the serverless function restarts (usually immediately or after a short period).

**Recommendation for Production**:
To make this app fully functional in production, you should migrate the data layer (`src/lib/db.ts`) to use an external database provider like:
-   Vercel Postgres
-   Supabase
-   MongoDB Atlas
-   PlanetScale

### Local Development
In local development (`npm run dev`), data changes **are** persisted to `data/db.json`.
