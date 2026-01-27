// This file is deprecated as we migrated to Client-Side Storage (localStorage)
// to support Vercel's read-only file system enviornment.
// See src/contexts/HealthContext.tsx for the new implementation.

import { Database, DailyLog, Workout, Meal, MacroGoals } from './types';

export async function getDayLog(date: string): Promise<DailyLog> {
    return { date, workouts: [], meals: [] };
}

export async function saveWorkout(workout: Workout) {
    return workout;
}

export async function saveMeal(meal: Meal) {
    return meal;
}

export async function getRecentMeals(limit: number = 5): Promise<Meal[]> {
    return [];
}

export async function getWeekLogs(): Promise<DailyLog[]> {
    return [];
}

export async function getMonthLogs(year: number, month: number): Promise<DailyLog[]> {
    return [];
}

export async function saveGoals(goals: MacroGoals) {
    return goals;
}

export async function getGoals(): Promise<MacroGoals | undefined> {
    return undefined;
}
