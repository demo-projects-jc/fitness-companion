import { redirect } from 'next/navigation'
import { checkAuth } from '@/lib/actions'

export default async function CalendarLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const isAuthenticated = await checkAuth()

    if (!isAuthenticated) {
        redirect('/')
    }

    return <>{children}</>
}
