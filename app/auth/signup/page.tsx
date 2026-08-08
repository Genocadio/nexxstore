"use client"

import { useState } from "react"
import { createSupabaseBrowserClient } from "@/lib/supabase-browser"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card } from "@/components/ui/card"
import Link from "next/link"

const validateName = (value: string) =>
  !value.trim() ? "Full name is required" : ""

const validateEmail = (value: string) => {
  if (!value) return "Email is required"
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? "" : "Invalid email format"
}

const validatePhone = (value: string) => {
  if (!value) return ""
  return /^[\d\s\-\+\(\)]{7,20}$/.test(value)
    ? ""
    : "Invalid phone number format"
}

const validatePassword = (value: string) => {
  if (!value) return "Password is required"
  if (value.length < 6) return "Password must be at least 6 characters"
  return ""
}

const validateConfirm = (value: string, password: string) => {
  if (!value) return "Please confirm your password"
  return value !== password ? "Passwords do not match" : ""
}

export default function SignupPage() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")

  const [nameError, setNameError] = useState("")
  const [emailError, setEmailError] = useState("")
  const [phoneError, setPhoneError] = useState("")
  const [passwordError, setPasswordError] = useState("")
  const [confirmError, setConfirmError] = useState("")

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [message, setMessage] = useState("")

  const allValid =
    name.trim() &&
    email &&
    password &&
    confirmPassword &&
    !validateName(name) &&
    !validateEmail(email) &&
    !validatePassword(password) &&
    !validateConfirm(confirmPassword, password)

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()

    const ne = validateName(name)
    const ee = validateEmail(email)
    const pe = validatePassword(password)
    const ce = validateConfirm(confirmPassword, password)
    setNameError(ne)
    setEmailError(ee)
    setPasswordError(pe)
    setConfirmError(ce)
    if (ne || ee || pe || ce) return

    setLoading(true)
    setError("")
    setMessage("")

    try {
      const supabase = createSupabaseBrowserClient()

      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name: name.trim(),
            phone: phone.trim() || null,
            avatar_url: null,
          },
        },
      })

      if (signUpError) {
        setError(signUpError.message)
      } else if (data?.user) {
        setMessage(
          "Registration successful! Check your email to confirm your account.",
        )
      }
    } catch {
      setError("An unexpected error occurred")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md p-8">
        <div className="space-y-6">
          <div className="space-y-2 text-center">
            <h1 className="text-3xl font-bold">Nexxstore</h1>
            <p className="text-muted-foreground">Create Your Account</p>
          </div>

          <form onSubmit={handleSignup} noValidate className="space-y-4">
            {error && (
              <div className="p-3 bg-destructive/10 text-destructive rounded-md text-sm">
                {error}
              </div>
            )}
            {message && (
              <div className="p-3 bg-primary/10 text-primary rounded-md text-sm">
                {message}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="name">
                Full Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="name"
                type="text"
                placeholder="John Doe"
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  if (nameError) setNameError(validateName(e.target.value))
                }}
                className={nameError ? "border-destructive" : ""}
              />
              {nameError && (
                <p className="text-xs text-destructive">{nameError}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">
                Email <span className="text-destructive">*</span>
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (emailError)
                    setEmailError(validateEmail(e.target.value))
                }}
                className={emailError ? "border-destructive" : ""}
              />
              {emailError && (
                <p className="text-xs text-destructive">{emailError}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="+1 (555) 000-0000"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value)
                  if (phoneError)
                    setPhoneError(validatePhone(e.target.value))
                }}
                className={phoneError ? "border-destructive" : ""}
              />
              {phoneError && (
                <p className="text-xs text-destructive">{phoneError}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">
                Password <span className="text-destructive">*</span>
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  if (passwordError)
                    setPasswordError(validatePassword(e.target.value))
                }}
                className={passwordError ? "border-destructive" : ""}
              />
              {passwordError && (
                <p className="text-xs text-destructive">{passwordError}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">
                Confirm Password <span className="text-destructive">*</span>
              </Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value)
                  if (confirmError)
                    setConfirmError(
                      validateConfirm(e.target.value, password),
                    )
                }}
                className={confirmError ? "border-destructive" : ""}
              />
              {confirmError && (
                <p className="text-xs text-destructive">{confirmError}</p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={loading || !allValid}
            >
              {loading ? "Creating Account..." : "Sign Up"}
            </Button>
          </form>

          <div className="text-center text-sm">
            <span className="text-muted-foreground">
              Already have an account?{" "}
            </span>
            <Link href="/auth/login" className="text-primary hover:underline">
              Sign in
            </Link>
          </div>
        </div>
      </Card>
    </div>
  )
}
