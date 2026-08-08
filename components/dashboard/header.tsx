"use client"

import { Mail, LogOut, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { StockAlertsDropdown } from "@/components/stock-alerts-dropdown"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { MobileNav } from "./mobile-nav"
import { useAuth } from "@/components/auth-context"
import type { ReactNode } from "react"

interface HeaderProps {
  title: string
  description: string
  actions?: ReactNode
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

export function Header({ title, description, actions }: HeaderProps) {
  const { user } = useAuth()

  const name = user?.user_metadata?.name || user?.email?.split("@")[0] || "User"
  const email = user?.email || ""
  const avatarUrl = user?.user_metadata?.avatar_url || null
  const initials = getInitials(name)

  return (
    <>
      {/* Sticky top nav bar */}
      <div className="sticky top-0 z-50 bg-background py-2" suppressHydrationWarning>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <MobileNav />
          </div>

          <div className="flex items-center gap-1.5 md:gap-2 flex-shrink-0">
            <Button
              variant="ghost"
              size="icon"
              className="relative hover:bg-secondary transition-all duration-300 hover:scale-110 h-8 w-8"
            >
              <Mail className="w-4 h-4" />
            </Button>
            <StockAlertsDropdown />

            <div className="pl-2 md:pl-3 border-l border-border">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="p-0 h-8 w-8 rounded-full overflow-hidden ring-2 ring-primary/20 transition-all duration-300 hover:ring-primary/40">
                    <Avatar className="w-8 h-8">
                      <AvatarImage src={avatarUrl || undefined} alt={name} />
                      <AvatarFallback className="text-xs">{initials}</AvatarFallback>
                    </Avatar>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel className="flex flex-col space-y-1">
                    <p className="text-sm font-semibold text-foreground">{name}</p>
                    <p className="text-xs text-muted-foreground">{email}</p>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <a href="/settings" className="flex items-center gap-2 cursor-pointer">
                      <User className="w-4 h-4" />
                      <span>Profile</span>
                    </a>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <a href="/logout" className="flex items-center gap-2 cursor-pointer">
                      <LogOut className="w-4 h-4" />
                      <span>Logout</span>
                    </a>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </div>

      {/* Page title — scrolls with content */}
      <header className="mt-4 mb-6 text-center">
        <h1 className="text-xl md:text-2xl lg:text-3xl font-bold text-foreground mb-1">
          {title}
        </h1>
        <p className="text-xs md:text-sm text-muted-foreground">{description}</p>

        {actions && (
          <div className="mt-3 flex flex-col sm:flex-row gap-2 justify-center">{actions}</div>
        )}
      </header>
    </>
  )
}
