import Layout from '@/components/Layout'
import MacrosForm from './MacrosForm'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'

export default function MacrosPage() {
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

                <MacrosForm />
            </div>
        </Layout>
    )
}
