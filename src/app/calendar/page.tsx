import Layout from '@/components/Layout'
import MonthlyCalendar from './MonthlyCalendar'
import { getMonthLogs } from '@/lib/db'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'

// Server Component with searchParams
export default async function CalendarPage({
    searchParams,
}: {
    searchParams?: Promise<{ [key: string]: string | string[] | undefined }>
}) {
    const params = await searchParams;
    const now = new Date();
    const year = params?.year ? parseInt(params.year as string) : now.getFullYear();
    const month = params?.month ? parseInt(params.month as string) : now.getMonth();

    const logs = await getMonthLogs(year, month);

    return (
        <Layout>
            <div className="space-y-6">
                <header className="flex items-center space-x-4 pt-4">
                    <Link href="/dashboard">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                    </Link>
                    <h1 className="text-2xl font-bold tracking-tight">Progress</h1>
                </header>

                <MonthlyCalendar initialLogs={logs} initialYear={year} initialMonth={month} />
            </div>
        </Layout>
    )
}
