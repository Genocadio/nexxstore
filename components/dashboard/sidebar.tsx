"use client"

import { LayoutDashboard, Package, Calendar } from "lucide-react"
import { cn } from "@/lib/utils"
import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useSidebar } from "@/components/sidebar-context"

const menuItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/" },
  { icon: Package, label: "Inventory", href: "/stock" },
  { icon: Calendar, label: "Stock Calendar", href: "/calendar" },
]

export function Sidebar() {
  const [hoveredItem, setHoveredItem] = useState<string | null>(null)
  const { isMinimized, setIsMinimized } = useSidebar()
  const pathname = usePathname()

  return (
    <aside className={`fixed top-0 left-0 bg-card border-r border-border p-4 h-screen flex flex-col overflow-hidden transition-all duration-300 ${isMinimized ? "w-20" : "w-64"}`}>
      <div 
        className="flex items-center gap-2 mb-6 group cursor-pointer lg:cursor-pointer cursor-default"
        onClick={() => {
          if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
            setIsMinimized(!isMinimized)
          }
        }}
        title="Click to toggle sidebar"
      >
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center transition-transform group-hover:scale-110 duration-300 font-bold text-primary-foreground text-sm hover:shadow-lg hover:shadow-primary/30 lg:group-hover:scale-110 shrink-0">
          NX
        </div>
        <span className={`text-lg font-semibold text-foreground overflow-hidden whitespace-nowrap transition-all duration-300 ${isMinimized ? 'max-w-0 opacity-0' : 'max-w-40 opacity-100'}`}>Nexxstore</span>
      </div>

      <nav className="flex-1 flex flex-col justify-center space-y-0.5 w-full">
        {menuItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.label}
              href={item.href}
              onMouseEnter={() => setHoveredItem(item.label)}
              onMouseLeave={() => setHoveredItem(null)}
              className={cn(
                "flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm font-medium transition-all duration-300 w-full",
                isActive
                  ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                hoveredItem === item.label && !isActive && "translate-x-1",
              )}
              title={isMinimized ? item.label : undefined}
            >
              <item.icon className="w-4 h-4 shrink-0" />
              <span className={`text-sm overflow-hidden whitespace-nowrap transition-all duration-300 ${isMinimized ? 'max-w-0 opacity-0' : 'max-w-40 opacity-100'}`}>{item.label}</span>
              {item.badge && (
                <span className={`ml-auto bg-primary text-primary-foreground text-[10px] font-semibold px-1.5 py-0.5 rounded-full animate-pulse shrink-0 transition-all duration-300 ${isMinimized ? 'max-w-0 opacity-0' : 'max-w-16 opacity-100'}`}>
                  {item.badge}
                </span>
              )}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
