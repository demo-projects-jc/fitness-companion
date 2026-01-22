'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { logMeal, saveGoalsAction } from '@/lib/actions'
import { Utensils, CheckCircle2, History, Settings, Target } from 'lucide-react'
import { Meal, MacroGoals, DailyLog } from '@/lib/types'
import { PieChart, Pie, Cell, ResponsiveContainer, Label } from 'recharts'

interface MacrosFormProps {
    recentMeals: Meal[]
    currentGoals?: MacroGoals
    todayLog?: DailyLog // Added prop
}

export default function MacrosForm({ recentMeals, currentGoals, todayLog }: MacrosFormProps) {
    const [success, setSuccess] = useState(false)
    const [loading, setLoading] = useState(false)
    const [showGoalForm, setShowGoalForm] = useState(!currentGoals)
    const [goals, setGoals] = useState<MacroGoals | undefined>(currentGoals)

    const [formData, setFormData] = useState({
        name: '',
        calories: '',
        protein: '',
        carbs: ''
    })

    // Calculate consumed totals
    const consumed = {
        calories: todayLog?.meals.reduce((a: number, m: Meal) => a + m.calories, 0) || 0,
        protein: todayLog?.meals.reduce((a: number, m: Meal) => a + m.protein, 0) || 0,
        carbs: todayLog?.meals.reduce((a: number, m: Meal) => a + m.carbs, 0) || 0
    }

    async function handleSubmit(data: FormData) {
        setLoading(true)
        const res = await logMeal(data)
        setLoading(false)
        if (res?.success) {
            setSuccess(true)
            setTimeout(() => setSuccess(false), 3000)
            setFormData({ name: '', calories: '', protein: '', carbs: '' })
            // Ideally we should trigger a revalidation or update local state
        }
    }

    async function handleGoalSubmit(data: FormData) {
        const res = await saveGoalsAction(data)
        if (res?.success) {
            setShowGoalForm(false)
            setGoals({
                calories: parseInt(data.get('calories') as string),
                protein: parseInt(data.get('protein') as string),
                carbs: parseInt(data.get('carbs') as string),
            })
        }
    }

    const fillMeal = (meal: Meal) => {
        setFormData({
            name: meal.name,
            calories: meal.calories.toString(),
            protein: meal.protein.toString(),
            carbs: meal.carbs.toString()
        })
    }

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
    }

    // New logic: Percentage of REMAINING
    const getPercentage = (valStr: string, goal: number, currentConsumed: number) => {
        if (!goal || !valStr) return 0
        const val = parseInt(valStr)
        const remaining = goal - currentConsumed

        // If we already exceeded, remaining is <= 0.
        // What does percentage mean then? 
        // If remaining is 0, any addition is effectively infinite percent of "remaining" (which doesn't exist).
        // Let's assume user wants to know impact relative to what they have left.
        // If remaining is <= 0, we can default to showing it against the total goal? Or just 100%?
        // Requirement: "percentage should be out of the current remaining nutrient totals"

        if (remaining <= 0) {
            // Fallback: If no budget left, maybe show relative to total goal? 
            // Or just cap at 100?
            // "percentage contribution should be out of the current remaining nutrient totals"
            // If remaining is 0, 500 / 0 is undefined.
            // Let's use 1 as floor for remaining to avoid div check, or handle explicitly.
            return 100 // It consumes >100% of what's left.
        }

        return Math.min(100, Math.round((val / remaining) * 100))
    }

    return (
        <div className="space-y-6">
            {/* Goals / Progress Section */}
            {goals ? (
                <Card className="bg-zinc-900 border-zinc-800">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-zinc-400">Daily Targets</CardTitle>
                        <Button variant="ghost" size="icon" onClick={() => setShowGoalForm(true)}>
                            <Settings className="w-4 h-4 text-zinc-500" />
                        </Button>
                    </CardHeader>
                    <CardContent className="grid grid-cols-3 gap-4">
                        {/* Circular Indicators */}
                        {[
                            { label: 'Cals', val: formData.calories, goal: goals.calories, consumed: consumed.calories, color: '#3b82f6' },
                            { label: 'Pro', val: formData.protein, goal: goals.protein, consumed: consumed.protein, color: '#22c55e' },
                            { label: 'Carbs', val: formData.carbs, goal: goals.carbs, consumed: consumed.carbs, color: '#eab308' }
                        ].map(item => {
                            const pct = getPercentage(item.val as string, item.goal, item.consumed)
                            const remaining = Math.max(0, item.goal - item.consumed)

                            const data = [
                                { value: pct, color: item.color },
                                { value: Math.max(0, 100 - pct), color: '#27272a' }
                            ]

                            return (
                                <div key={item.label} className="flex flex-col items-center">
                                    <div className="h-16 w-16 relative">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie
                                                    data={data}
                                                    innerRadius={20}
                                                    outerRadius={25}
                                                    dataKey="value"
                                                    startAngle={90}
                                                    endAngle={-270}
                                                    stroke="none"
                                                >
                                                    {data.map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                                    ))}
                                                </Pie>
                                            </PieChart>
                                        </ResponsiveContainer>
                                        <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white">
                                            {pct}%
                                        </div>
                                    </div>
                                    <span className="text-xs text-zinc-400 mt-1">{item.label}</span>
                                    <span className="text-[10px] text-zinc-500">
                                        {remaining} left
                                    </span>
                                </div>
                            )
                        })}
                    </CardContent>
                </Card>
            ) : (
                <Card className="bg-blue-900/10 border-blue-900/30">
                    <CardContent className="p-6 text-center">
                        <Target className="w-10 h-10 text-blue-500 mx-auto mb-2" />
                        <h3 className="font-bold text-blue-400">Set Daily Goals</h3>
                        <p className="text-sm text-blue-200/60 mb-4">Define your macro targets to track progress.</p>
                        <Button onClick={() => setShowGoalForm(true)} variant="outline" className="border-blue-500/50 text-blue-400 hover:bg-blue-900/20">
                            Configure Goals
                        </Button>
                    </CardContent>
                </Card>
            )}

            {/* Goal Configuration Modal/Card */}
            {showGoalForm && (
                <Card className="bg-zinc-900 border-zinc-700 animate-in fade-in zoom-in absolute top-20 left-4 right-4 z-50 shadow-2xl">
                    <CardHeader>
                        <CardTitle className="text-white">Configure Macro Goals</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form action={handleGoalSubmit} className="space-y-4">
                            <div className="grid grid-cols-3 gap-2">
                                <div className="space-y-1">
                                    <label className="text-xs text-zinc-400">Calories</label>
                                    <Input name="calories" type="number" defaultValue={goals?.calories} required className="bg-zinc-800" />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs text-zinc-400">Protein (g)</label>
                                    <Input name="protein" type="number" defaultValue={goals?.protein} required className="bg-zinc-800" />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs text-zinc-400">Carbs (g)</label>
                                    <Input name="carbs" type="number" defaultValue={goals?.carbs} required className="bg-zinc-800" />
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <Button type="button" variant="ghost" className="flex-1" onClick={() => setShowGoalForm(false)}>Cancel</Button>
                                <Button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-500">Save Goals</Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            )}

            <Card className="bg-zinc-900 border-zinc-800">
                <CardHeader>
                    <CardTitle className="flex items-center space-x-2 text-green-400">
                        <Utensils className="h-5 w-5" />
                        <span>New Meal Entry</span>
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {success ? (
                        <div className="flex flex-col items-center justify-center py-8 space-y-4 animate-in fade-in zoom-in">
                            <CheckCircle2 className="h-16 w-16 text-green-500" />
                            <p className="text-xl font-medium text-white">Meal Logged!</p>
                            <Button onClick={() => setSuccess(false)} variant="outline" className="mt-4">
                                Log Another
                            </Button>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            <form action={handleSubmit} className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-zinc-400">Meal Name</label>
                                    <Input
                                        name="name"
                                        placeholder="e.g. Chicken Rice Bowl"
                                        required
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        className="bg-zinc-800 border-zinc-700"
                                    />
                                </div>

                                <div className="grid grid-cols-3 gap-2">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-zinc-400">Calories</label>
                                        <Input
                                            name="calories"
                                            type="number"
                                            placeholder="500"
                                            required
                                            value={formData.calories}
                                            onChange={handleInputChange}
                                            className="bg-zinc-800 border-zinc-700"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-zinc-400">Protein (g)</label>
                                        <Input
                                            name="protein"
                                            type="number"
                                            placeholder="40"
                                            required
                                            value={formData.protein}
                                            onChange={handleInputChange}
                                            className="bg-zinc-800 border-zinc-700"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-zinc-400">Carbs (g)</label>
                                        <Input
                                            name="carbs"
                                            type="number"
                                            placeholder="60"
                                            required
                                            value={formData.carbs}
                                            onChange={handleInputChange}
                                            className="bg-zinc-800 border-zinc-700"
                                        />
                                    </div>
                                </div>

                                <Button type="submit" className="w-full h-12 text-lg font-bold bg-green-600 hover:bg-green-500" disabled={loading}>
                                    {loading ? 'Saving...' : 'Save Meal'}
                                </Button>
                            </form>

                            {recentMeals.length > 0 && (
                                <div className="pt-4 border-t border-zinc-800">
                                    <h3 className="text-sm font-medium text-zinc-400 mb-3 flex items-center gap-2">
                                        <History className="w-4 h-4" /> Recent Meals
                                    </h3>
                                    <div className="flex flex-wrap gap-2">
                                        {recentMeals.map(meal => (
                                            <button
                                                key={meal.id}
                                                onClick={() => fillMeal(meal)}
                                                className="text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-200 px-3 py-1.5 rounded-full transition-colors"
                                            >
                                                {meal.name}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
