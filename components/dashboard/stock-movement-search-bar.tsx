"use client"

import { useState } from "react"
import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"

export function StockMovementSearchBar() {
  const [searchTerm, setSearchTerm] = useState("")

  return (
    <div className="sticky top-0 z-50 pb-4 bg-background shadow-sm">
      <div className="flex justify-center">
        <div className="w-full max-w-2xl relative bg-background rounded-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            placeholder="Search products, SKU, category..."
            className="pl-10 py-2.5 text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>
    </div>
  )
}