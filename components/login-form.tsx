"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { signIn } from "@/lib/actions"

function SubmitButton({ isLoading }: { isLoading: boolean }) {
  return (
    <Button
      type="submit"
      disabled={isLoading}
      className="w-full bg-blue-900 hover:bg-blue-800 text-white py-6 text-lg font-medium rounded-lg h-[60px] relative overflow-hidden"
    >
      {isLoading ? (
        <div className="flex items-center justify-center gap-2">
          <div className="flex gap-1">
            <div className="w-2 h-2 bg-white rounded-full animate-wave"></div>
            <div className="w-2 h-2 bg-white rounded-full animate-wave" style={{ animationDelay: "0.2s" }}></div>
            <div className="w-2 h-2 bg-white rounded-full animate-wave" style={{ animationDelay: "0.4s" }}></div>
          </div>
          <span className="ml-2">Signing in...</span>
        </div>
      ) : (
        "Sign In"
      )}
    </Button>
  )
}

export default function LoginForm() {
  const router = useRouter()
  const [state, setState] = useState<{ error?: string; success?: boolean } | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  // Handle successful login by redirecting
  useEffect(() => {
    if (state?.success) {
      router.push("/admin")
    }
  }, [state, router])

  const handleSubmit = async (formData: FormData) => {
    setIsLoading(true)
    setState(null)

    try {
      const result = await signIn(null, formData)
      setState(result)
    } catch (error) {
      setState({ error: "An unexpected error occurred" })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
        <div className="flex justify-center mb-4">
          <img
            src="/android-chrome-512x512.png"
            alt="Barangay Mancruz Official Seal"
            className="h-14 w-14 md:h-16 md:w-16 object-contain drop-shadow-[0_0_2px_rgba(0,0,0,0.3)]"
          />
        </div>
        <CardTitle className="text-2xl font-bold text-gray-800">Admin Login</CardTitle>
        <CardDescription>Barangay Complaint & Incident Reporting System</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={handleSubmit} className="space-y-6">
          {state?.error && (
            <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg text-sm">
              {state.error}
            </div>
          )}

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                Email Address
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="admin@barangay.gov.ph"
                required
                className="h-12"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-medium text-gray-700">
                Password
              </Label>
              <Input id="password" name="password" type="password" required className="h-12" />
            </div>
          </div>

          <SubmitButton isLoading={isLoading} />

          <div className="text-center text-sm text-gray-600">
            For admin access only. Contact your system administrator for credentials.
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
