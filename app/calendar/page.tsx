"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import { Sidebar } from "@/components/dashboard/sidebar"
import { Header } from "@/components/dashboard/header"
import { CalendarContent } from "@/components/calendar/calendar-content"
import { StockMovementDialog } from "@/components/stock-movement-dialog"

export default function CalendarPage() {
  const [dialogOpen, setDialogOpen] = useState(false)

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />

      <main className="flex-1 p-4 lg:p-6 lg:ml-64">
        <Header
          title="Stock Calendar"
          description="Track all stock in and out movements by date."
        />

        <div className="mt-6 mx-auto max-w-7xl">
          <CalendarContent />
        </div>
      </main>

      <button
        onClick={() => setDialogOpen(true)}
        className="fixed bottom-8 right-8 z-40 w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-lg hover:shadow-xl hover:scale-110 transition-all duration-300 flex items-center justify-center"
        title="Add Stock Movement"
      >
        <Plus className="w-6 h-6" />
      </button>

      <StockMovementDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </div>
  )
}
