'use client'

import { useState } from 'react'
import Layout from '@/components/Layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { logWorkout } from '@/lib/actions'
import { Dumbbell, ArrowLeft, CheckCircle2, Plus, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { MuscleGroup, WorkoutSet } from '@/lib/types'

const MUSCLE_GROUPS: MuscleGroup[] = ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Abs', 'Cardio']

export default function ExercisesPage() {
    const [success, setSuccess] = useState(false)
    const [loading, setLoading] = useState(false)

    // State for dynamic sets
    const [sets, setSets] = useState<WorkoutSet[]>([
        { reps: 0, weight: 0, rpe: 0 }
    ])

    const addSet = () => {
        setSets([...sets, { reps: 0, weight: 0, rpe: 0 }])
    }

    const removeSet = (index: number) => {
        if (sets.length > 1) {
            const newSets = [...sets]
            newSets.splice(index, 1)
            setSets(newSets)
        }
    }

    const updateSet = (index: number, field: keyof WorkoutSet, value: string) => {
        const newSets = [...sets]
        const numValue = parseFloat(value) || 0
        newSets[index] = { ...newSets[index], [field]: numValue }
        setSets(newSets)
    }

    async function handleSubmit(formData: FormData) {
        setLoading(true)

        // Inject sets data
        formData.append('sets', JSON.stringify(sets))

        const res = await logWorkout(formData)
        setLoading(false)
        if (res?.success) {
            setSuccess(true)
            setTimeout(() => setSuccess(false), 3000)

            const form = document.getElementById('workout-form') as HTMLFormElement
            form?.reset()
            setSets([{ reps: 0, weight: 0, rpe: 0 }])
        }
    }

    return (
        <Layout>
            <div className="space-y-6">
                <header className="flex items-center space-x-4 pt-4">
                    <Link href="/dashboard">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                    </Link>
                    <h1 className="text-2xl font-bold tracking-tight">Log Workout</h1>
                </header>

                <Card className="bg-zinc-900 border-zinc-800">
                    <CardHeader>
                        <CardTitle className="flex items-center space-x-2 text-blue-400">
                            <Dumbbell className="h-5 w-5" />
                            <span>New Entry</span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {success ? (
                            <div className="flex flex-col items-center justify-center py-8 space-y-4 animate-in fade-in zoom-in">
                                <CheckCircle2 className="h-16 w-16 text-green-500" />
                                <p className="text-xl font-medium text-white">Workout Logged!</p>
                                <Button onClick={() => setSuccess(false)} variant="outline" className="mt-4">
                                    Log Another
                                </Button>
                            </div>
                        ) : (
                            <form id="workout-form" action={handleSubmit} className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-zinc-400">Muscle Group</label>
                                    <select
                                        name="muscleGroup"
                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 appearance-none bg-zinc-800 text-white"
                                        required
                                    >
                                        <option value="" disabled selected>Select a muscle group</option>
                                        {MUSCLE_GROUPS.map(g => (
                                            <option key={g} value={g}>{g}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-zinc-400">Exercise Name</label>
                                    <Input name="exerciseName" placeholder="e.g. Bench Press" required className="bg-zinc-800 border-zinc-700" />
                                </div>

                                <div className="space-y-3 pt-2">
                                    <div className="flex justify-between items-center">
                                        <label className="text-sm font-medium text-zinc-400">Sets</label>
                                    </div>

                                    {sets.map((set, index) => (
                                        <div key={index} className="flex gap-2 items-start animate-in slide-in-from-left-2">
                                            <div className="w-8 pt-2 text-center text-zinc-500 text-sm font-mono">#{index + 1}</div>
                                            <div className="grid grid-cols-3 gap-2 flex-1">
                                                <div>
                                                    <Input
                                                        type="number"
                                                        placeholder="lbs"
                                                        className="bg-zinc-800 border-zinc-700"
                                                        onChange={(e) => updateSet(index, 'weight', e.target.value)}
                                                    />
                                                    <span className="text-[10px] text-zinc-500 pl-1">Weight</span>
                                                </div>
                                                <div>
                                                    <Input
                                                        type="number"
                                                        placeholder="Reps"
                                                        className="bg-zinc-800 border-zinc-700"
                                                        required
                                                        onChange={(e) => updateSet(index, 'reps', e.target.value)}
                                                    />
                                                    <span className="text-[10px] text-zinc-500 pl-1">Reps</span>
                                                </div>
                                                <div>
                                                    <Input
                                                        type="number"
                                                        min="1"
                                                        max="10"
                                                        placeholder="RPE"
                                                        className="bg-zinc-800 border-zinc-700"
                                                        onChange={(e) => updateSet(index, 'rpe', e.target.value)}
                                                    />
                                                    <span className="text-[10px] text-zinc-500 pl-1">RPE (1-10)</span>
                                                </div>
                                            </div>
                                            {sets.length > 1 && (
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    className="text-red-400 hover:text-red-300 hover:bg-red-900/20"
                                                    onClick={() => removeSet(index)}
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </Button>
                                            )}
                                        </div>
                                    ))}

                                    <Button
                                        type="button"
                                        variant="outline"
                                        className="w-full mt-2 border-dashed border-zinc-700 text-zinc-400 hover:text-white hover:bg-zinc-800"
                                        onClick={addSet}
                                    >
                                        <Plus className="w-4 h-4 mr-2" /> Add Set
                                    </Button>
                                </div>

                                <Button type="submit" className="w-full h-12 text-lg font-bold bg-blue-600 hover:bg-blue-500 mt-6" disabled={loading}>
                                    {loading ? 'Saving...' : 'Save Workout'}
                                </Button>
                            </form>
                        )}
                    </CardContent>
                </Card>
            </div>
        </Layout>
    )
}
