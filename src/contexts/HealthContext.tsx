'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { Workout, Meal, MacroGoals, DailyLog } from '@/lib/types';
import { v4 as uuidv4 } from 'uuid';

interface HealthContextType {
    workouts: Workout[];
    meals: Meal[];
    goals: MacroGoals | undefined;
    addWorkout: (workout: Omit<Workout, 'id' | 'date'>) => void;
    addMeal: (meal: Omit<Meal, 'id' | 'date'>) => void;
    deleteWorkout: (id: string) => void;
    deleteMeal: (id: string) => void;
    updateGoals: (goals: MacroGoals) => void;
    getHistory: () => DailyLog[];
    getDayLog: (date: string) => DailyLog;
}

const HealthContext = createContext<HealthContextType | undefined>(undefined);

export function HealthProvider({ children }: { children: React.ReactNode }) {
    const [workouts, setWorkouts] = useState<Workout[]>([]);
    const [meals, setMeals] = useState<Meal[]>([]);
    const [goals, setGoals] = useState<MacroGoals | undefined>(undefined);
    const [isLoaded, setIsLoaded] = useState(false);

    // Load from localStorage on mount
    useEffect(() => {
        try {
            const savedWorkouts = localStorage.getItem('health_workouts');
            const savedMeals = localStorage.getItem('health_meals');
            const savedGoals = localStorage.getItem('health_goals');

            if (savedWorkouts) setWorkouts(JSON.parse(savedWorkouts));
            if (savedMeals) setMeals(JSON.parse(savedMeals));
            if (savedGoals) setGoals(JSON.parse(savedGoals));
        } catch (error) {
            console.error('Failed to load data from localStorage', error);
        } finally {
            setIsLoaded(true);
        }
    }, []);

    // Save to localStorage whenever state changes
    useEffect(() => {
        if (!isLoaded) return;
        localStorage.setItem('health_workouts', JSON.stringify(workouts));
        localStorage.setItem('health_meals', JSON.stringify(meals));
        if (goals) {
            localStorage.setItem('health_goals', JSON.stringify(goals));
        }
    }, [workouts, meals, goals, isLoaded]);

    const addWorkout = (workoutData: Omit<Workout, 'id' | 'date'>) => {
        const newWorkout: Workout = {
            ...workoutData,
            id: uuidv4(),
            date: new Date().toISOString(),
        };
        setWorkouts(prev => [...prev, newWorkout]);
    };

    const addMeal = (mealData: Omit<Meal, 'id' | 'date'>) => {
        const newMeal: Meal = {
            ...mealData,
            id: uuidv4(),
            date: new Date().toISOString(),
        };
        setMeals(prev => [...prev, newMeal]);
    };

    const deleteWorkout = (id: string) => {
        setWorkouts(prev => prev.filter(w => w.id !== id));
    };

    const deleteMeal = (id: string) => {
        setMeals(prev => prev.filter(m => m.id !== id));
    };

    const updateGoals = (newGoals: MacroGoals) => {
        setGoals(newGoals);
    };

    const getDayLog = (dateStr: string): DailyLog => {
        // dateStr is expected to be YYYY-MM-DD
        const dayWorkouts = workouts.filter(w => w.date.startsWith(dateStr));
        const dayMeals = meals.filter(m => m.date.startsWith(dateStr));

        return {
            date: dateStr,
            workouts: dayWorkouts,
            meals: dayMeals,
            goals: goals // Current goals apply to history for now, or we could snapshot them if we stored them differently
        };
    };

    const getHistory = (): DailyLog[] => {
        // Get all unique dates from workouts and meals
        const dates = new Set<string>();
        workouts.forEach(w => dates.add(w.date.split('T')[0]));
        meals.forEach(m => dates.add(m.date.split('T')[0]));

        const logs: DailyLog[] = [];
        Array.from(dates).sort().forEach(date => {
            logs.push(getDayLog(date));
        });

        return logs;
    };

    return (
        <HealthContext.Provider value={{
            workouts,
            meals,
            goals,
            addWorkout,
            addMeal,
            deleteWorkout,
            deleteMeal,
            updateGoals,
            getHistory,
            getDayLog
        }}>
            {children}
        </HealthContext.Provider>
    );
}

export function useHealth() {
    const context = useContext(HealthContext);
    if (context === undefined) {
        throw new Error('useHealth must be used within a HealthProvider');
    }
    return context;
}
