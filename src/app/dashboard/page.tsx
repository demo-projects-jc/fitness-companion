import Link from 'next/link'
import Layout from '@/components/Layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dumbbell, Utensils, Calendar } from 'lucide-react'

export default function DashboardPage() {
    return (
        <Layout>
            <div className="space-y-6">
                <header className="space-y-2 pt-4">
                    <h1 className="text-3xl font-bold tracking-tight">Welcome Back</h1>
                    <p className="text-muted-foreground">
                        Track your progress and stay healthy.
                    </p>
                </header>

                <div className="grid gap-4">
                    <Link href="/exercises" className="block group">
                        <Card className="transition-all hover:border-blue-500 hover:shadow-md group-hover:scale-[1.02] bg-zinc-900 border-zinc-800">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium text-blue-400">
                                    Exercises
                                </CardTitle>
                                <Dumbbell className="h-5 w-5 text-blue-500" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-white">Log Workout</div>
                                <p className="text-xs text-zinc-400 mt-1">
                                    Track sets, reps, and muscle groups
                                </p>
                            </CardContent>
                        </Card>
                    </Link>

                    <Link href="/macros" className="block group">
                        <Card className="transition-all hover:border-green-500 hover:shadow-md group-hover:scale-[1.02] bg-zinc-900 border-zinc-800">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium text-green-400">
                                    Nutrition
                                </CardTitle>
                                <Utensils className="h-5 w-5 text-green-500" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-white">Track Macros</div>
                                <p className="text-xs text-zinc-400 mt-1">
                                    Log meals, calories, and protein
                                </p>
                            </CardContent>
                        </Card>
                    </Link>

                    <Link href="/calendar" className="block group">
                        <Card className="transition-all hover:border-purple-500 hover:shadow-md group-hover:scale-[1.02] bg-zinc-900 border-zinc-800">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium text-purple-400">
                                    Progress
                                </CardTitle>
                                <Calendar className="h-5 w-5 text-purple-500" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-white">View History</div>
                                <p className="text-xs text-zinc-400 mt-1">
                                    Check your weekly streak and stats
                                </p>
                            </CardContent>
                        </Card>
                    </Link>
                </div>
            </div>
        </Layout>
    )
}
