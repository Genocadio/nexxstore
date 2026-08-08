"use client"

import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowUp, ArrowDown } from "lucide-react"

const recentProducts = [
  {
    id: 1,
    name: "Wireless Mouse",
    lastActivity: "Stock In - 50 units",
    date: "2024-11-20",
    quantity: 2,
    status: "Low Stock",
    type: "in",
  },
  {
    id: 2,
    name: "USB-C Cable",
    lastActivity: "Stock Out - 30 units",
    date: "2024-11-20",
    quantity: 8,
    status: "Low Stock",
    type: "out",
  },
  {
    id: 3,
    name: "Wireless Keyboard",
    lastActivity: "Stock In - 25 units",
    date: "2024-11-19",
    quantity: 45,
    status: "Optimal",
    type: "in",
  },
  {
    id: 4,
    name: "Monitor Stand",
    lastActivity: "Stock In - 15 units",
    date: "2024-11-18",
    quantity: 3,
    status: "Low Stock",
    type: "in",
  },
  {
    id: 5,
    name: "USB Hub 7-Port",
    lastActivity: "Stock Out - 45 units",
    date: "2024-11-18",
    quantity: 18,
    status: "Low Stock",
    type: "out",
  },
  {
    id: 6,
    name: "HDMI Cable 1.5M",
    lastActivity: "Stock Out - 100 units",
    date: "2024-11-19",
    quantity: 120,
    status: "Optimal",
    type: "out",
  },
]

export function RecentProductsCards() {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-foreground">Recent Activity</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {recentProducts.map((product, index) => (
          <Card
            key={product.id}
            className="p-4 hover:shadow-lg transition-all duration-300 animate-slide-in cursor-pointer"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <h4 className="font-semibold text-sm text-foreground">{product.name}</h4>
                  <p className="text-xs text-muted-foreground mt-1">{product.lastActivity}</p>
                </div>
                {product.type === "in" ? (
                  <div className="w-8 h-8 rounded-full bg-green-500/10 flex items-center justify-center flex-shrink-0">
                    <ArrowUp className="w-4 h-4 text-green-600" />
                  </div>
                ) : (
                  <div className="w-8 h-8 rounded-full bg-red-500/10 flex items-center justify-center flex-shrink-0">
                    <ArrowDown className="w-4 h-4 text-red-600" />
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-border">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">{product.date}</span>
                  <span className="text-xs font-semibold text-foreground">{product.quantity} units</span>
                </div>
                <Badge
                  variant={product.status === "Optimal" ? "default" : "secondary"}
                  className="text-xs"
                >
                  {product.status}
                </Badge>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
