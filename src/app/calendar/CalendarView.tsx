'use client'

import { useState } from 'react'
import { DailyLog, Workout, Meal } from '@/lib/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { Dumbbell, Utensils, ChevronDown, ChevronUp } from 'lucide-react'
import { cn } from '@/lib/utils'

interface CalendarViewProps {
    logs: DailyLog[]
}

export default function CalendarView({ logs }: CalendarViewProps) {
    const [selectedDate, setSelectedDate] = useState<string | null>(null)

    // Prepare data for chart
    const data = logs.map(day => ({
        name: new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' }),
        date: day.date,
        calories: day.meals.reduce((acc, m) => acc + m.calories, 0),
        workouts: day.workouts.length,
        fullDate: new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    }))

    const handleBarClick = (data: any) => {
        if (selectedDate === data.date) {
            setSelectedDate(null)
        } else {
            setSelectedDate(data.date)
        }
    }

    const selectedLog = logs.find(l => l.date === selectedDate)

    return (
        <div className="space-y-6">
            <Card className="bg-zinc-900 border-zinc-800">
                <CardHeader>
                    <CardTitle className="text-purple-400 text-lg">Weekly Calories</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="h-[200px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data} onClick={(e: any) => {
                                if (e && e.activePayload && e.activePayload[0]) {
                                    handleBarClick(e.activePayload[0].payload)
                                }
                            }}>
                                <XAxis
                                    dataKey="name"
                                    stroke="#71717a"
                                    fontSize={12}
                                    tickLine={false}
                                    axisLine={false}
                                />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '8px' }}
                                    labelStyle={{ color: '#a1a1aa' }}
                                    cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }}
                                />
                                <Bar dataKey="calories" radius={[4, 4, 0, 0]}>
                                    {data.map((entry, index) => (
                                        <Cell
                                            key={`cell-${index}`}
                                            fill={entry.date === selectedDate ? '#a855f7' : '#c084fc'}
                                            className="transition-colors hover:opacity-80 cursor-pointer"
                                        />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                    <p className="text-xs text-center text-zinc-500 mt-2">Tap a bar to view details</p>
                </CardContent>
            </Card>

            <div className="space-y-3">
                <h3 className="text-lg font-bold text-white pl-1">Daily Breakdown</h3>
                {logs.slice().reverse().map(day => { // Show new logs first
                    const isSelected = selectedDate === day.date
                    const totalCals = day.meals.reduce((a, m) => a + m.calories, 0)
                    const totalWorkouts = day.workouts.length
                    const dateStr = new Date(day.date).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })

                    return (
                        <Card
                            key={day.date}
                            className={cn(
                                "bg-zinc-900 border-zinc-800 transition-all duration-300",
                                isSelected ? "ring-2 ring-purple-500 bg-zinc-800" : ""
                            )}
                        >
                            <div
                                className="p-4 flex items-center justify-between cursor-pointer"
                                onClick={() => setSelectedDate(isSelected ? null : day.date)}
                            >
                                <div>
                                    <h4 className="font-medium text-zinc-200">{dateStr}</h4>
                                    <div className="flex space-x-3 text-sm text-zinc-400 mt-1">
                                        <span className="flex items-center"><Utensils className="w-3 h-3 mr-1" /> {totalCals} cal</span>
                                        <span className="flex items-center"><Dumbbell className="w-3 h-3 mr-1" /> {totalWorkouts} workouts</span>
                                    </div>
                                </div>
                                {isSelected ? <ChevronUp className="w-5 h-5 text-zinc-500" /> : <ChevronDown className="w-5 h-5 text-zinc-500" />}
                            </div>

                            {isSelected && (
                                <div className="px-4 pb-4 border-t border-zinc-700/50 pt-3 space-y-4 animate-in slide-in-from-top-2">
                                    {day.workouts.length > 0 && (
                                        <div>
                                            <h5 className="text-xs font-semibold text-blue-400 uppercase tracking-wider mb-2">Workouts</h5>
                                            <div className="space-y-2">
                                                {day.workouts.map((w, i) => (
                                                    <div key={i} className="bg-zinc-900/50 p-2 rounded flex flex-col items-start text-sm">
                                                        <span className="text-zinc-300 w-full mb-1">{w.exerciseName} ({w.muscleGroup})</span>
                                                        <div className="pl-2 border-l-2 border-zinc-700 space-y-1 w-full">
                                                            {w.sets.map((s, si) => (
                                                                <div key={si} className="text-zinc-500 font-mono text-xs flex justify-between">
                                                                    <span>Set {si + 1}</span>
                                                                    <span>{s.reps} reps {s.weight ? `@ ${s.weight}lbs` : ''} {s.rpe ? `(RPE ${s.rpe})` : ''}</span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {day.meals.length > 0 && (
                                        <div>
                                            <h5 className="text-xs font-semibold text-green-400 uppercase tracking-wider mb-2">Meals</h5>
                                            <div className="space-y-2">
                                                {day.meals.map((m, i) => (
                                                    <div key={i} className="bg-zinc-900/50 p-2 rounded flex justify-between items-center text-sm">
                                                        <span className="text-zinc-300">{m.name}</span>
                                                        <span className="text-zinc-500 font-mono">{m.calories} cal | {m.protein}g P | {m.carbs}g C</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {day.workouts.length === 0 && day.meals.length === 0 && (
                                        <p className="text-sm text-zinc-500 italic text-center py-2">No activity recorded</p>
                                    )}
                                </div>
                            )}
                        </Card>
                    )
                })}
            </div>
        </div>
    )
}
