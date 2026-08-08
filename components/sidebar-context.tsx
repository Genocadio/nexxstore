"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"

const COOKIE_KEY = "nexxstore_sidebar_minimized"

interface SidebarContextType {
  isMinimized: boolean
  setIsMinimized: (minimized: boolean) => void
}

const SidebarContext = createContext<SidebarContextType | undefined>(undefined)

export function SidebarProvider({ children, defaultMinimized = false }: { children: ReactNode; defaultMinimized?: boolean }) {
  const [isMinimized, setIsMinimized] = useState(defaultMinimized)

  useEffect(() => {
    document.cookie = `${COOKIE_KEY}=${isMinimized}; path=/; max-age=31536000`
    localStorage.setItem(COOKIE_KEY, String(isMinimized))
  }, [isMinimized])

  return (
    <SidebarContext.Provider value={{ isMinimized, setIsMinimized }}>
      {children}
    </SidebarContext.Provider>
  )
}

export function useSidebar() {
  const context = useContext(SidebarContext)
  if (context === undefined) {
    throw new Error("useSidebar must be used within SidebarProvider")
  }
  return context
}
