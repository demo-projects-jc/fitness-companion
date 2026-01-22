'use client'

import { useState } from 'react'
import { login } from '@/lib/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Lock } from 'lucide-react'

export default function LoginPage() {
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  async function handleSubmit(formData: FormData) {
    setIsLoading(true)
    setError('')

    const result = await login(formData)
      .catch(() => ({ error: 'An unexpected error occurred' }))

    if (result?.error) {
      setError(result.error)
      setIsLoading(false)
    }
    // If success, redirect happens on server
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-blue-950 p-4 relative overflow-hidden">
      {/* USF Rec Center Image - Gradient Overlay */}
      <div className="absolute inset-0 bg-blue-950/60 z-0"></div>
      <div className="absolute inset-0 bg-[url('/the-rec-photo.jpg')] bg-cover bg-center opacity-40 z-0 blur-[2px]"></div>

      <Card className="w-full max-w-md z-10 glass-effect border-blue-500/30 bg-blue-950/40 text-white backdrop-blur-xl shadow-2xl ring-1 ring-blue-500/20">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto bg-white/20 p-3 rounded-full w-fit">
            <Lock className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-3xl font-bold tracking-tight">Welcome Back</CardTitle>
          <CardDescription className="text-blue-100">
            Enter your password to access your health dashboard
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Input
                name="password"
                type="password"
                placeholder="Password"
                required
                className="bg-white/20 border-white/30 text-white placeholder:text-blue-200 focus:bg-white/30 focus:border-white/50 text-center text-lg h-12"
              />
            </div>
            {error && (
              <p className="text-red-300 text-sm text-center font-medium bg-red-900/20 py-1 rounded">
                {error}
              </p>
            )}
            <Button
              type="submit"
              className="w-full bg-white text-blue-600 hover:bg-blue-50 font-bold text-lg h-12 shadow-lg transition-all hover:scale-[1.02]"
              disabled={isLoading}
            >
              {isLoading ? 'Accessing...' : 'Enter Dashboard'}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="justify-center text-xs text-blue-200">
          HealthApp v1.0
        </CardFooter>
      </Card>
    </div>
  )
}
