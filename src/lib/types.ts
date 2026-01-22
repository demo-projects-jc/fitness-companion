export type MuscleGroup = 'Chest' | 'Back' | 'Legs' | 'Shoulders' | 'Arms' | 'Abs' | 'Cardio';

export interface WorkoutSet {
    reps: number;
    weight?: number;
    rpe?: number; // 1-10
}

export interface Workout {
    id: string;
    date: string; // ISO string
    muscleGroup: MuscleGroup;
    exerciseName: string;
    sets: WorkoutSet[];
}

export interface Meal {
    id: string;
    date: string; // ISO string
    name: string;
    calories: number;
    protein: number;
    carbs: number;
}

export interface MacroGoals {
    calories: number;
    protein: number;
    carbs: number;
}

export interface DailyLog {
    date: string; // YYYY-MM-DD
    workouts: Workout[];
    meals: Meal[];
    goals?: MacroGoals; // Snapshot of goals for that day
}

export interface Database {
    settings: {
        currentGoals?: MacroGoals;
    };
    logs: Record<string, DailyLog>; // Keyed by date YYYY-MM-DD
}
