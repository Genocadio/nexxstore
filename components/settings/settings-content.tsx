"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useTheme } from "@/components/theme-provider"
import { useAuth } from "@/components/auth-context"
import { createSupabaseBrowserClient } from "@/lib/supabase-browser"
import { Sun, Moon, Monitor, Camera, Save, Key, CheckCircle, Send } from "lucide-react"
import { useEffect, useState, useRef } from "react"

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

export function SettingsContent() {
  const { theme, setTheme } = useTheme()
  const { user } = useAuth()
  const [mounted, setMounted] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [displayName, setDisplayName] = useState("")
  const [displayPhone, setDisplayPhone] = useState("")
  const [nameError, setNameError] = useState("")
  const [saving, setSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState("")
  const [editing, setEditing] = useState(false)

  const [showPasswordDialog, setShowPasswordDialog] = useState(false)
  const [passwordStep, setPasswordStep] = useState<"send" | "otp" | "done">("send")
  const [otp, setOtp] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmNewPassword, setConfirmNewPassword] = useState("")
  const [pwError, setPwError] = useState("")
  const [pwSending, setPwSending] = useState(false)

  const email = user?.email || ""
  const avatarUrl = user?.user_metadata?.avatar_url || null
  const initials = getInitials(displayName || email)

  useEffect(() => {
    if (user?.user_metadata) {
      setDisplayName(user.user_metadata.name || "")
      setDisplayPhone(user.user_metadata.phone || "")
    }
    setMounted(true)
  }, [user])

  const bucket = process.env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET
  const maxFileSize =
    Number(process.env.NEXT_PUBLIC_MAX_PROFILE_SIZE) || 10485760
  const maxFileSizeMB = Math.round(maxFileSize / (1024 * 1024))

  const validateName = (value: string) =>
    !value.trim() ? "Name is required" : ""

  const validatePhone = (value: string) => {
    if (!value) return ""
    return /^[\d\s\-\+\(\)]{7,20}$/.test(value)
      ? ""
      : "Invalid phone number format"
  }

  const handleCancel = () => {
    setDisplayName(user?.user_metadata?.name || "")
    setDisplayPhone(user?.user_metadata?.phone || "")
    setNameError("")
    setSaveMessage("")
    setEditing(false)
  }

  const handleSaveProfile = async () => {
    const err = validateName(displayName)
    setNameError(err)
    if (err) return

    setSaving(true)
    setSaveMessage("")
    try {
      const supabase = createSupabaseBrowserClient()
      const { error } = await supabase.auth.updateUser({
        data: {
          name: displayName.trim(),
          phone: displayPhone.trim() || null,
        },
      })
      if (error) throw error
      setSaveMessage("Profile saved")
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to save"
      setSaveMessage(msg)
    } finally {
      setSaving(false)
    }
  }

  const handleUploadPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > maxFileSize) {
      alert(`File too large. Max size is ${maxFileSizeMB}MB.`)
      if (fileInputRef.current) fileInputRef.current.value = ""
      return
    }

    setUploading(true)
    try {
      const supabase = createSupabaseBrowserClient()
      const ext = file.name.split(".").pop()
      const filePath = `${user?.id}/avatar.${ext}`

      const { error: uploadError } = await supabase.storage
        .from(bucket!)
        .upload(filePath, file, { upsert: true })

      if (uploadError) throw uploadError

      const {
        data: { publicUrl },
      } = supabase.storage.from(bucket!).getPublicUrl(filePath)

      const { error: updateError } = await supabase.auth.updateUser({
        data: { avatar_url: publicUrl },
      })

      if (updateError) throw updateError

      window.location.reload()
    } catch (err) {
      console.error("Upload failed", err)
    } finally {
      setUploading(false)
    }
  }

  const handleSendPasswordReset = async () => {
    setPwSending(true)
    setPwError("")
    try {
      const supabase = createSupabaseBrowserClient()
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/update-password`,
      })
      if (error) throw error
      setPasswordStep("done")
    } catch (err: unknown) {
      setPwError(
        err instanceof Error ? err.message : "Failed to send reset email",
      )
    } finally {
      setPwSending(false)
    }
  }

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl mx-auto">
      <Card className="p-6">
        <h3 className="font-semibold text-lg mb-6">Profile Information</h3>
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="relative">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleUploadPhoto}
              />
              <button
                type="button"
                disabled={!bucket || uploading}
                onClick={() => fileInputRef.current?.click()}
                className={bucket ? "cursor-pointer" : "cursor-default"}
              >
                <Avatar className="w-20 h-20 ring-2 ring-transparent transition-all duration-300 hover:ring-primary/40">
                  <AvatarImage src={avatarUrl || undefined} alt={displayName} />
                  <AvatarFallback className="text-lg">
                    {initials || <Camera className="w-6 h-6" />}
                  </AvatarFallback>
                </Avatar>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">
                Full Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="name"
                value={displayName}
                disabled={!editing}
                onChange={(e) => {
                  setDisplayName(e.target.value)
                  if (nameError) setNameError(validateName(e.target.value))
                }}
                className={nameError ? "border-destructive" : ""}
              />
              {nameError && (
                <p className="text-xs text-destructive">{nameError}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={email} disabled />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="+1 (555) 000-0000"
                value={displayPhone}
                disabled={!editing}
                onChange={(e) => setDisplayPhone(e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            {editing ? (
              <>
                <Button onClick={handleSaveProfile} disabled={saving}>
                  <Save className="w-4 h-4 mr-2" />
                  {saving ? "Saving..." : "Save Changes"}
                </Button>
                <Button variant="outline" onClick={handleCancel}>
                  Cancel
                </Button>
              </>
            ) : (
              <Button variant="outline" onClick={() => setEditing(true)}>
                Edit Profile
              </Button>
            )}
            {saveMessage && (
              <span
                className={`text-sm ${
                  saveMessage === "Profile saved"
                    ? "text-primary"
                    : "text-destructive"
                }`}
              >
                {saveMessage}
              </span>
            )}
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="font-semibold text-lg mb-6">Security</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between py-2">
            <div>
              <p className="font-medium">Password</p>
              <p className="text-sm text-muted-foreground">
                A strong password helps keep your account secure
              </p>
            </div>
            <Button
              variant="outline"
              onClick={() => {
                setPasswordStep("send")
                setPwError("")
                setShowPasswordDialog(true)
              }}
            >
              <Key className="w-4 h-4 mr-2" />
              Change Password
            </Button>
          </div>
        </div>
      </Card>

      <Dialog
        open={showPasswordDialog}
        onOpenChange={(open) => {
          if (!open) {
            setShowPasswordDialog(false)
            setPasswordStep("send")
            setOtp("")
            setNewPassword("")
            setConfirmNewPassword("")
            setPwError("")
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Change Password</DialogTitle>
            <DialogDescription>
              {passwordStep === "send" &&
                "We'll send a password reset link to your email."}
              {passwordStep === "done" &&
                "Check your email for the reset link."}
            </DialogDescription>
          </DialogHeader>

          {passwordStep === "send" && (
            <div className="space-y-4">
              {pwError && (
                <div className="p-3 bg-destructive/10 text-destructive rounded-md text-sm">
                  {pwError}
                </div>
              )}
              <p className="text-sm text-muted-foreground">
                A reset link will be sent to{" "}
                <strong className="text-foreground">{email}</strong>
              </p>
              <div className="flex gap-3 justify-end">
                <Button
                  variant="outline"
                  onClick={() => setShowPasswordDialog(false)}
                >
                  Cancel
                </Button>
                <Button onClick={handleSendPasswordReset} disabled={pwSending}>
                  <Send className="w-4 h-4 mr-2" />
                  {pwSending ? "Sending..." : "Send Reset Link"}
                </Button>
              </div>
            </div>
          )}

          {passwordStep === "done" && (
            <div className="space-y-4">
              <div className="flex justify-center">
                <CheckCircle className="w-10 h-10 text-primary" />
              </div>
              <p className="text-sm text-center text-muted-foreground">
                A password reset link has been sent to your email. Click the
                link to set a new password.
              </p>
              <Button
                className="w-full"
                onClick={() => setShowPasswordDialog(false)}
              >
                Done
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Card className="p-6">
        <h3 className="font-semibold text-lg mb-6">Stock Alerts</h3>
        <div className="space-y-4">
          {[
            {
              label: "Low stock alerts",
              description:
                "Get notified when stock falls below minimum threshold",
            },
            {
              label: "Critical level alerts",
              description: "Immediate alerts for critically low inventory",
            },
            {
              label: "Expiration alerts",
              description: "Get reminded about items expiring soon",
            },
            {
              label: "Stock movement notifications",
              description:
                "Notifications about all stock in/out movements",
            },
          ].map((item, index) => (
            <div
              key={item.label}
              className="flex items-center justify-between py-3 border-b border-border last:border-0"
            >
              <div>
                <p className="font-medium">{item.label}</p>
                <p className="text-sm text-muted-foreground">
                  {item.description}
                </p>
              </div>
              <Switch defaultChecked={index < 2} />
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="font-semibold text-lg mb-6">Appearance</h3>
        <div className="space-y-4">
          <div>
            <p className="font-medium mb-1">Theme</p>
            <p className="text-sm text-muted-foreground mb-4">
              Select your preferred theme
            </p>
            <div className="flex gap-3">
              {[
                { value: "light", label: "Light", icon: Sun },
                { value: "dark", label: "Dark", icon: Moon },
                { value: "system", label: "System", icon: Monitor },
              ].map((option) => (
                <Button
                  key={option.value}
                  variant={
                    mounted && theme === option.value ? "default" : "outline"
                  }
                  onClick={() => setTheme(option.value)}
                  className="flex items-center gap-2"
                >
                  <option.icon className="w-4 h-4" />
                  {option.label}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}
