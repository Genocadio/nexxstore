"use client"

import { useState } from "react"
import { Plus, Search } from "lucide-react"
import { Sidebar } from "@/components/dashboard/sidebar"
import { Header } from "@/components/dashboard/header"
import { TasksContent } from "@/components/tasks/tasks-content"
import { StockMovementDialog } from "@/components/stock-movement-dialog"
import { Input } from "@/components/ui/input"
import { useSidebar } from "@/components/sidebar-context"

export default function TasksPage() {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const { isMinimized } = useSidebar()

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />

      <main
        className={`flex-1 p-4 lg:p-6 transition-all duration-300 ${
          isMinimized ? "lg:ml-20" : "lg:ml-64"
        }`}
      >
        <Header
          title="Inventory"
          description="Manage and monitor all products and stock levels."
        />

        <div className="mx-auto max-w-7xl space-y-4">
          {/* Search */}
          <div className="flex justify-center">
            <div className="w-full max-w-2xl relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search by reference, source, or product name..."
                className="pl-10 py-2.5 text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {/* Filters + transaction list */}
          <TasksContent searchTerm={searchTerm} />
        </div>
      </main>

      <button
        onClick={() => setDialogOpen(true)}
        className="fixed bottom-8 right-8 z-40 w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-lg hover:shadow-xl hover:scale-110 transition-all duration-300 flex items-center justify-center"
        title="Add Stock"
      >
        <Plus className="w-6 h-6" />
      </button>

      <StockMovementDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </div>
  )
}
