"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Search, Package } from "lucide-react"
import { cn } from "@/lib/utils"

const products = [
  {
    id: 1,
    sku: "SKU-401",
    name: "Wireless Mouse",
    quantity: 2,
    status: "Critical",
    category: "Peripherals",
    price: "$25.99",
  },
  {
    id: 2,
    sku: "SKU-215",
    name: "USB-C Cable",
    quantity: 8,
    status: "Low",
    category: "Cables",
    price: "$9.99",
  },
  {
    id: 3,
    sku: "SKU-089",
    name: "Wireless Keyboard",
    quantity: 45,
    status: "Optimal",
    category: "Peripherals",
    price: "$49.99",
  },
  {
    id: 4,
    sku: "SKU-156",
    name: "HDMI Cable 1.5M",
    quantity: 120,
    status: "Optimal",
    category: "Cables",
    price: "$5.99",
  },
  {
    id: 5,
    sku: "SKU-203",
    name: "Monitor Stand",
    quantity: 3,
    status: "Critical",
    category: "Accessories",
    price: "$39.99",
  },
  {
    id: 6,
    sku: "SKU-312",
    name: "USB Hub 7-Port",
    quantity: 18,
    status: "Low",
    category: "Hubs",
    price: "$34.99",
  },
]

interface GlobalSearchModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function GlobalSearchModal({ open, onOpenChange }: GlobalSearchModalProps) {
  const [search, setSearch] = useState("")
  const [results, setResults] = useState(products)

  useEffect(() => {
    if (!search.trim()) {
      setResults(products)
      return
    }

    const query = search.toLowerCase()
    const filtered = products.filter(
      (product) =>
        product.name.toLowerCase().includes(query) ||
        product.sku.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query)
    )
    setResults(filtered)
  }, [search])

  const statusColors = {
    Critical: "destructive",
    Low: "secondary",
    Optimal: "default",
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>Search Inventory</DialogTitle>
        </DialogHeader>

        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by product name, SKU, or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            autoFocus
            className="pl-10"
          />
        </div>

        <div className="flex-1 overflow-y-auto space-y-2">
          {results.length > 0 ? (
            results.map((product) => (
              <div
                key={product.id}
                className="p-3 rounded-lg border border-border hover:bg-secondary/50 transition-colors cursor-pointer"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className="w-8 h-8 rounded bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Package className="w-4 h-4 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-sm text-foreground truncate">{product.name}</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-muted-foreground">{product.sku}</span>
                        <span className="text-xs text-muted-foreground">•</span>
                        <span className="text-xs text-muted-foreground">{product.category}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2 flex-shrink-0">
                    <Badge
                      variant={statusColors[product.status as keyof typeof statusColors]}
                      className="text-xs"
                    >
                      {product.status}
                    </Badge>
                    <div className="text-right">
                      <p className="text-xs font-semibold text-foreground">{product.quantity} units</p>
                      <p className="text-xs text-muted-foreground">{product.price}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
              <Package className="w-8 h-8 mb-2 opacity-50" />
              <p className="text-sm">No products found</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
