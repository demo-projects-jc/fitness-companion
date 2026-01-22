import fs from 'fs/promises';
import path from 'path';
import { Database, DailyLog, Workout, Meal, MacroGoals } from './types';

const DB_PATH = path.join(process.cwd(), 'data', 'db.json');

async function ensureDB() {
    try {
        await fs.access(DB_PATH);
    } catch {
        await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
        // Initialize with settings
        await fs.writeFile(DB_PATH, JSON.stringify({ settings: {}, logs: {} }, null, 2));
    }
}

async function readDB(): Promise<Database> {
    await ensureDB();
    const data = await fs.readFile(DB_PATH, 'utf-8');
    const parsed = JSON.parse(data);
    // Migration for existing DBs that might lack settings
    if (!parsed.settings) parsed.settings = {};
    return parsed;
}

async function writeDB(data: Database) {
    await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2));
}

export async function getDayLog(date: string): Promise<DailyLog> {
    const db = await readDB();
    // Ensure goals overlap if they exist in DB but not on day log yet? 
    // For now simple retrieval
    return db.logs[date] || { date, workouts: [], meals: [] };
}

export async function saveWorkout(workout: Workout) {
    const db = await readDB();
    const dateKey = workout.date.split('T')[0]; // YYYY-MM-DD

    if (!db.logs[dateKey]) {
        db.logs[dateKey] = {
            date: dateKey,
            workouts: [],
            meals: [],
            goals: db.settings.currentGoals // Inherit current goals
        };
    }

    db.logs[dateKey].workouts.push(workout);
    await writeDB(db);
    return workout;
}

export async function saveMeal(meal: Meal) {
    const db = await readDB();
    const dateKey = meal.date.split('T')[0];

    if (!db.logs[dateKey]) {
        db.logs[dateKey] = {
            date: dateKey,
            workouts: [],
            meals: [],
            goals: db.settings.currentGoals
        };
    } else if (!db.logs[dateKey].goals && db.settings.currentGoals) {
        // Backfill goal if missing for today
        db.logs[dateKey].goals = db.settings.currentGoals
    }

    db.logs[dateKey].meals.push(meal);
    await writeDB(db);
    return meal;
}

export async function getRecentMeals(limit: number = 5): Promise<Meal[]> {
    const db = await readDB();
    const allMeals: Meal[] = [];

    // Iterate all days and collect meals
    Object.values(db.logs).forEach(log => {
        allMeals.push(...log.meals);
    });

    const uniqueMeals = new Map<string, Meal>();
    // Process in chronological order
    allMeals.forEach(m => uniqueMeals.set(m.name, m));

    // Convert back to array and reverse to get most recent first
    return Array.from(uniqueMeals.values()).reverse().slice(0, limit);
}

export async function getWeekLogs(): Promise<DailyLog[]> {
    const db = await readDB();
    const today = new Date();
    const logs: DailyLog[] = [];

    // Get last 7 days
    for (let i = 6; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        const dateKey = d.toISOString().split('T')[0];

        if (db.logs[dateKey]) {
            logs.push(db.logs[dateKey]);
        } else {
            // Return dummy with current goals for display
            logs.push({ date: dateKey, workouts: [], meals: [], goals: db.settings.currentGoals });
        }
    }
    return logs;
}

export async function getMonthLogs(year: number, month: number): Promise<DailyLog[]> {
    const db = await readDB();
    const logs: DailyLog[] = [];
    // Key prefix: "YYYY-MM-"
    // month is 0-11
    const prefix = `${year}-${String(month + 1).padStart(2, '0')}`;

    // Sort keys just in case
    const keys = Object.keys(db.logs).filter(k => k.startsWith(prefix)).sort();

    keys.forEach(k => logs.push(db.logs[k]));

    return logs;
}

export async function saveGoals(goals: MacroGoals) {
    const db = await readDB();
    db.settings.currentGoals = goals;
    const todayKey = new Date().toISOString().split('T')[0];

    // Update today's log if exists
    if (db.logs[todayKey]) {
        db.logs[todayKey].goals = goals;
    }

    await writeDB(db);
    return goals;
}

export async function getGoals(): Promise<MacroGoals | undefined> {
    const db = await readDB();
    return db.settings.currentGoals;
}
