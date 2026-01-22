import Layout from '@/components/Layout'
import MacrosForm from './MacrosForm'
import { getRecentMeals, getGoals, getDayLog } from '@/lib/db'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'

export default async function MacrosPage() {
    const recentMeals = await getRecentMeals(8)
    const currentGoals = await getGoals()
    const todayLog = await getDayLog(new Date().toISOString().split('T')[0])

    return (
        <Layout>
            <div className="space-y-6">
                <header className="flex items-center space-x-4 pt-4">
                    <Link href="/dashboard">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                    </Link>
                    <h1 className="text-2xl font-bold tracking-tight">Track Macros</h1>
                </header>

                <MacrosForm recentMeals={recentMeals} currentGoals={currentGoals} todayLog={todayLog} />
            </div>
        </Layout>
    )
}
