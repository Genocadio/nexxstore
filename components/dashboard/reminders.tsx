"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { AlertCircle, TrendingDown, Clock } from "lucide-react"

const alerts = [
  {
    id: 1,
    title: "Critical Stock Level",
    product: "Product SKU-401: Wireless Mouse",
    quantity: "2 units",
    severity: "critical",
    icon: AlertCircle,
  },
  {
    id: 2,
    title: "Low Stock Warning",
    product: "Product SKU-215: USB-C Cable",
    quantity: "8 units remaining",
    severity: "warning",
    icon: TrendingDown,
  },
  {
    id: 3,
    title: "Expiring Soon",
    product: "Product SKU-089: Keyboard (Batch 2024)",
    quantity: "Expires in 15 days",
    severity: "warning",
    icon: Clock,
  },
]

export function Reminders() {
  return (
    <Card
      className="p-6 transition-all duration-500 hover:shadow-xl animate-slide-in-up"
      style={{ animationDelay: "500ms" }}
    >
      <h2 className="text-xl font-semibold text-foreground mb-6">Stock Alerts</h2>
      <div className="space-y-3">
        {alerts.map((alert) => {
          const Icon = alert.icon
          const isError = alert.severity === "critical"
          return (
            <div
              key={alert.id}
              className={`border rounded-lg p-3 transition-all duration-300 hover:shadow-md ${
                isError
                  ? "bg-destructive/10 border-destructive/30"
                  : "bg-yellow-500/10 border-yellow-500/30"
              }`}
            >
              <div className="flex items-start gap-3">
                <Icon className={`w-5 h-5 flex-shrink-0 mt-0.5 ${isError ? "text-destructive" : "text-yellow-600"}`} />
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-sm text-foreground">{alert.title}</h3>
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
      <Button variant="outline" className="w-full mt-4 text-xs">
        View All Alerts
      </Button>
    </Card>
  )
}
