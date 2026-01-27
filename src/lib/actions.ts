// This file is deprecated. Logic moved to client-side handlers in components.

'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export async function login(formData: FormData) {
    const password = formData.get('password')
    if (password === 'health123') {
        const cookieStore = await cookies()
        cookieStore.set('auth', 'true', {
            httpOnly: true,
            path: '/',
            maxAge: 60 * 60 * 24 * 7,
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

// Deprecated actions below
export async function logWorkout(formData: FormData) {
    return { success: true }
}

export async function saveGoalsAction(formData: FormData) {
    return { success: true }
}

export async function logMeal(formData: FormData) {
    return { success: true }
}
