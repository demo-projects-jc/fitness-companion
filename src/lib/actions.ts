'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { saveWorkout, saveMeal, getDayLog } from './db'
import { Meal, Workout } from './types'
import { v4 as uuidv4 } from 'uuid'

export async function login(formData: FormData) {
    const password = formData.get('password')

    // Simple password check
    if (password === 'health123') {
        const cookieStore = await cookies()
        cookieStore.set('auth', 'true', {
            httpOnly: true,
            path: '/',
            maxAge: 60 * 60 * 24 * 7, // 1 week
        })
        redirect('/dashboard')
    }

    return { error: 'Invalid password' }
}

export async function logout() {
    const cookieStore = await cookies()
    cookieStore.delete('auth')
    redirect('/')
}

export async function checkAuth() {
    const cookieStore = await cookies()
    return cookieStore.has('auth')
}

export async function logWorkout(formData: FormData) {
    const exerciseName = formData.get('exerciseName') as string
    const muscleGroup = formData.get('muscleGroup') as any
    const setsJson = formData.get('sets') as string

    if (!exerciseName || !muscleGroup || !setsJson) {
        return { error: 'Missing required fields' }
    }

    let sets: Workout['sets'] = []
    try {
        sets = JSON.parse(setsJson)
    } catch {
        return { error: 'Invalid sets data' }
    }

    const workout: Workout = {
        id: uuidv4(),
        date: new Date().toISOString(),
        muscleGroup,
        exerciseName,
        sets
    }

    await saveWorkout(workout)
    return { success: true }
}

export async function saveGoalsAction(formData: FormData) {
    const calories = parseInt(formData.get('calories') as string)
    const protein = parseInt(formData.get('protein') as string)
    const carbs = parseInt(formData.get('carbs') as string)

    if (isNaN(calories) || isNaN(protein) || isNaN(carbs)) {
        return { error: 'Invalid goals data' }
    }

    const { saveGoals } = await import('./db')
    await saveGoals({ calories, protein, carbs })
    return { success: true }
}

export async function logMeal(formData: FormData) {
    const name = formData.get('name') as string
    const calories = parseInt(formData.get('calories') as string)
    const protein = parseInt(formData.get('protein') as string)
    const carbs = parseInt(formData.get('carbs') as string)

    if (!name || isNaN(calories) || isNaN(protein) || isNaN(carbs)) {
        return { error: 'Invalid meal data' }
    }

    const meal: Meal = {
        id: uuidv4(),
        date: new Date().toISOString(),
        name,
        calories,
        protein,
        carbs
    }

    await saveMeal(meal)
    return { success: true }
}
