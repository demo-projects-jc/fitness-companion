'use client'

import { useState } from 'react'
import { DailyLog, WorkoutSet, MacroGoals } from '@/lib/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Dumbbell, Utensils, ChevronLeft, ChevronRight, X, Check, XCircle, CheckCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

interface MonthlyCalendarProps {
    initialLogs: DailyLog[]
    initialYear: number
    initialMonth: number
    // Ideally we would fetch logs dynamically when month changes, 
    // but for simplicity in this server component pattern, we might need a server action to fetch new month data 
    // OR we pass a "fetchMonth" prop if we use client data fetching.
    // Given the current architecture (Server Components + Actions), we can simple navigate to ?year=...&month=...
}

export default function MonthlyCalendar({ initialLogs, initialYear, initialMonth }: MonthlyCalendarProps) {
    const [selectedDate, setSelectedDate] = useState<string | null>(null)

    // Navigation helpers
    const prevMonthDate = new Date(initialYear, initialMonth - 1, 1)
    const nextMonthDate = new Date(initialYear, initialMonth + 1, 1)

    const currentMonthName = new Date(initialYear, initialMonth).toLocaleString('default', { month: 'long', year: 'numeric' })

    // Calendar Grid Logic
    const daysInMonth = new Date(initialYear, initialMonth + 1, 0).getDate()
    const firstDayOfMonth = new Date(initialYear, initialMonth, 1).getDay() // 0 = Sunday

    const days = []
    for (let i = 0; i < firstDayOfMonth; i++) {
        days.push(null)
    }
    for (let i = 1; i <= daysInMonth; i++) {
        days.push(i)
    }

    const getLogForDay = (day: number) => {
        const dateStr = `${initialYear}-${String(initialMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
        return initialLogs.find(l => l.date === dateStr)
    }

    const selectedLog = selectedDate ? initialLogs.find(l => l.date === selectedDate) : null

    const checkGoalsMet = (log: DailyLog) => {
        // If no goals were set that day, maybe we don't show check/x?
        // Or we assume failure? Requirement: "Display 'X' or 'Check' ... wether or not the goals that day were reached"
        // If goals exist in log, compare.
        if (!log.goals) return null // No goals set that day

        const meals = log.meals || []
        const totalCals = meals.reduce((a, m) => a + m.calories, 0)
        const totalPro = meals.reduce((a, m) => a + m.protein, 0)
        const totalCarbs = meals.reduce((a, m) => a + m.carbs, 0)

        // Simple logic: all must be >= goal? Or within range?
        // Usually "reaching goal" means hitting the target. 
        // Let's go with >= 90% of goal? Or just >= goal?
        // Let's assume >= 95% of goal is "hit".
        const hit = (val: number, target: number) => val >= (target * 0.95)

        const calsHit = hit(totalCals, log.goals.calories)
        const proHit = hit(totalPro, log.goals.protein)
        const carbsHit = hit(totalCarbs, log.goals.carbs)

        return calsHit && proHit && carbsHit
    }

    return (
        <div className="space-y-6">
            {/* Navigation Header */}
            <div className="flex items-center justify-between">
                <Button variant="ghost" size="icon" onClick={() => window.location.href = `/calendar?year=${prevMonthDate.getFullYear()}&month=${prevMonthDate.getMonth()}`}>
                    <ChevronLeft className="w-5 h-5 text-white" />
                </Button>
                <h2 className="text-xl font-bold text-white">{currentMonthName}</h2>
                <Button variant="ghost" size="icon" onClick={() => window.location.href = `/calendar?year=${nextMonthDate.getFullYear()}&month=${nextMonthDate.getMonth()}`}>
                    <ChevronRight className="w-5 h-5 text-white" />
                </Button>
            </div>

            {/* Grid */}
            <Card className="bg-zinc-900 border-zinc-800 p-4">
                <div className="grid grid-cols-7 gap-1 text-center mb-2">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                        <div key={d} className="text-xs font-bold text-zinc-500 uppercase">{d}</div>
                    ))}
                </div>
                <div className="grid grid-cols-7 gap-1">
                    {days.map((day, idx) => {
                        if (!day) return <div key={idx} className="aspect-square"></div>

                        const log = getLogForDay(day)
                        const hasWorkout = log && log.workouts && log.workouts.length > 0
                        const hasMeals = log && log.meals && log.meals.length > 0
                        const goalMet = log ? checkGoalsMet(log) : null
                        const dateStr = `${initialYear}-${String(initialMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
                        const isSelected = selectedDate === dateStr

                        return (
                            <div
                                key={idx}
                                onClick={() => setSelectedDate(isSelected ? null : dateStr)}
                                className={cn(
                                    "aspect-square rounded-md border border-zinc-800 flex flex-col items-center justify-center cursor-pointer hover:bg-zinc-700 transition-colors relative",
                                    isSelected ? "bg-zinc-800 border-blue-500 ring-1 ring-blue-500" : "bg-zinc-900/50"
                                )}
                            >
                                <span className={cn("text-sm font-medium", isSelected ? "text-blue-400" : "text-zinc-400")}>{day}</span>

                                <div className="flex gap-1 mt-1">
                                    {hasWorkout && <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>}
                                    {hasMeals && <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>}
                                </div>

                                {/* Goal Indicator */}
                                {goalMet !== null && (
                                    <div className="absolute top-0.5 right-0.5">
                                        {goalMet ? (
                                            <CheckCircle className="w-3 h-3 text-green-500" />
                                        ) : (
                                            <XCircle className="w-3 h-3 text-red-500" />
                                        )}
                                    </div>
                                )}
                            </div>
                        )
                    })}
                </div>
            </Card>

            {/* Selected Day Details */}
            {selectedLog && (
                <Card className="bg-zinc-900 border-zinc-800 animate-in slide-in-from-bottom-2">
                    <CardHeader>
                        <CardTitle className="text-lg">Details for {selectedDate}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {/* Workouts */}
                        <div>
                            <h4 className="text-xs font-bold text-blue-400 uppercase tracking-wider mb-3">Workouts</h4>
                            {selectedLog.workouts && selectedLog.workouts.length > 0 ? (
                                <div className="space-y-3">
                                    {selectedLog.workouts.map((w, i) => (
                                        <div key={i} className="bg-zinc-950/50 border border-zinc-800 p-3 rounded-lg">
                                            <div className="flex justify-between items-start mb-2">
                                                <span className="font-medium text-white">{w.exerciseName}</span>
                                                <span className="text-xs text-blue-300 bg-blue-900/20 px-2 py-0.5 rounded-full">{w.muscleGroup}</span>
                                            </div>
                                            <div className="space-y-1">
                                                {(() => {
                                                    let setsToRender: WorkoutSet[] = []
                                                    if (Array.isArray(w.sets)) {
                                                        setsToRender = w.sets
                                                    } else if (typeof w.sets === 'number') {
                                                        // Handle legacy data where sets is a count, and reps/weight are on the parent
                                                        const count = w.sets
                                                        // @ts-ignore: Handle legacy properties not in current Workout type
                                                        const { reps, weight } = w
                                                        setsToRender = Array(count).fill({ reps, weight })
                                                    }

                                                    return setsToRender.map((s, si) => (
                                                        <div key={si} className="flex justify-between text-xs text-zinc-400 border-b border-zinc-800/50 last:border-0 py-1">
                                                            <span>Set {si + 1}</span>
                                                            <span>{s.weight ? `${s.weight}lbs x ` : ''}{s.reps} reps {s.rpe ? `(@${s.rpe})` : ''}</span>
                                                        </div>
                                                    ))
                                                })()}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-sm text-zinc-500 italic">No workouts logged.</p>
                            )}
                        </div>

                        {/* Meals */}
                        <div>
                            <h4 className="text-xs font-bold text-green-400 uppercase tracking-wider mb-3">Meals</h4>
                            {selectedLog.meals && selectedLog.meals.length > 0 ? (
                                <div className="space-y-2">
                                    {selectedLog.meals.map((m, i) => (
                                        <div key={i} className="bg-zinc-950/50 border border-zinc-800 p-2 rounded flex justify-between items-center text-sm">
                                            <span className="text-zinc-300">{m.name}</span>
                                            <span className="text-zinc-500 font-mono">{m.calories}cal</span>
                                        </div>
                                    ))}
                                    {selectedLog.goals && (
                                        <div className="mt-4 pt-3 border-t border-zinc-800">
                                            <div className="flex justify-between text-xs text-zinc-400 mb-1">
                                                <span>Goal Progress</span>
                                                <span>{selectedLog.meals.reduce((a, m) => a + m.calories, 0)} / {selectedLog.goals.calories} cal</span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <p className="text-sm text-zinc-500 italic">No meals logged.</p>
                            )}
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    )
}
