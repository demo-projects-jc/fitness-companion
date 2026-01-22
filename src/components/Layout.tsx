import React from "react"

interface LayoutProps {
    children: React.ReactNode
}

export default function Layout({ children }: LayoutProps) {
    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col antialiased">
            <main className="flex-1 w-full max-w-md mx-auto p-4 sm:p-6 md:p-8">
                {children}
            </main>
        </div>
    )
}
