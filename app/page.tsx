"use client"

import { useState } from "react"
import { Search } from "lucide-react"
import { Sidebar } from "@/components/dashboard/sidebar"
import { Header } from "@/components/dashboard/header"
import { StatsCards } from "@/components/dashboard/stats-cards"
import { RecentProductsCards } from "@/components/recent-products-cards"
import { Input } from "@/components/ui/input"
import { useSidebar } from "@/components/sidebar-context"

export default function DashboardPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const { isMinimized } = useSidebar()

  return (
    <div className="flex min-h-screen bg-background">
      <div className="hidden lg:block">
        <Sidebar />
      </div>

      <main className={`flex-1 p-3 md:p-4 lg:p-5 transition-all duration-300 ${isMinimized ? "lg:ml-20" : "lg:ml-64"}`}>
        <Header
          title="Dashboard"
          description="Get an overview of your inventory status and pending alerts."
        />

        <div className="space-y-6 md:space-y-8 mx-auto max-w-7xl">
          {/* Search */}
          <div className="flex justify-center">
            <div className="w-full max-w-2xl relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search products, SKU, category..."
                className="pl-10 py-2.5 text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {/* Stats Cards */}
          <StatsCards />

          {/* Recent Activity */}
          <RecentProductsCards />
        </div>
      </main>
    </div>
  )
}
