"use client"

import { useState } from "react"
import { AlertCircle, TrendingDown, Clock, ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const alerts = [
  {
    id: 1,
    title: "Critical Stock Level",
    product: "Wireless Mouse",
    quantity: "2 units",
    severity: "critical",
    icon: AlertCircle,
  },
  {
    id: 2,
    title: "Low Stock Warning",
    product: "USB-C Cable",
    quantity: "8 units remaining",
    severity: "warning",
    icon: TrendingDown,
  },
  {
    id: 3,
    title: "Expiring Soon",
    product: "Keyboard (Batch 2024)",
    quantity: "Expires in 15 days",
    severity: "warning",
    icon: Clock,
  },
]

export function StockAlertsDropdown() {
  const [open, setOpen] = useState(false)

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative h-9 w-9"
          title="Stock alerts"
        >
          <AlertCircle className="h-5 w-5" />
          {alerts.length > 0 && (
            <span className="absolute top-0 right-0 h-2 w-2 rounded-full bg-red-500" />
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <div className="p-4">
          <h3 className="font-semibold text-sm mb-4">Stock Alerts ({alerts.length})</h3>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {alerts.map((alert) => {
              const Icon = alert.icon
              const isError = alert.severity === "critical"
              return (
                <div
                  key={alert.id}
                  className={`border rounded-lg p-3 transition-all duration-300 ${
                    isError
                      ? "bg-destructive/10 border-destructive/30"
                      : "bg-yellow-500/10 border-yellow-500/30"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <Icon className={`w-4 h-4 flex-shrink-0 mt-0.5 ${isError ? "text-destructive" : "text-yellow-600"}`} />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-xs text-foreground">{alert.title}</h4>
                      <p className="text-xs text-muted-foreground mt-1">{alert.product}</p>
                      <p className={`text-xs font-medium mt-1 ${isError ? "text-destructive" : "text-yellow-600"}`}>
                        {alert.quantity}
                      </p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
