"use client"

import { useState, useRef } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Search, Plus, Upload, Trash2, Loader2 } from "lucide-react"
import { getProducts } from "@/lib/dummy-data"
import { Product, ProductStatus } from "@/lib/types"
import { createSupabaseBrowserClient } from "@/lib/supabase-browser"

interface ProductLineItem {
  product: Product
  quantity: string
  purchaseUnit: string
  sellingUnitPrice: string
  expirationDate: string
  reorderLevel: string
}

interface StockMovementDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const statusColors: Record<ProductStatus, "default" | "secondary" | "destructive" | "outline"> = {
  [ProductStatus.ACTIVE]: "default",
  [ProductStatus.INACTIVE]: "secondary",
  [ProductStatus.DISCONTINUED]: "destructive",
}

function StockInTab({ onClose }: { onClose: () => void }) {
  const [sourceCompany, setSourceCompany] = useState("")
  const [invoiceFile, setInvoiceFile] = useState<File | null>(null)
  const [products, setProducts] = useState<ProductLineItem[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [showSearch, setShowSearch] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const allProducts = getProducts()
  const filteredProducts = allProducts.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const addProduct = (product: Product) => {
    setProducts((prev) => [
      ...prev,
      { product, quantity: "", purchaseUnit: "", sellingUnitPrice: "", expirationDate: "", reorderLevel: "" },
    ])
    setSearchQuery("")
    setShowSearch(false)
  }

  const updateProduct = (index: number, field: keyof ProductLineItem, value: string) => {
    setProducts((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    )
  }

  const removeProduct = (index: number) => {
    setProducts((prev) => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = async () => {
    setUploading(true)
    let invoiceUrl: string | null = null
    let invoiceSignedUrl: string | null = null

    if (invoiceFile) {
      try {
        const supabase = createSupabaseBrowserClient()
        const bucket = process.env.NEXT_PUBLIC_SUPABASE_INVOICE_BUCKET || "invoices"
        const fileExt = invoiceFile.name.split(".").pop()
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${fileExt}`
        const filePath = `stock-in/${fileName}`

        const { error: uploadError } = await supabase.storage
          .from(bucket)
          .upload(filePath, invoiceFile)

        if (uploadError) {
          console.error("Invoice upload failed:", uploadError)
        } else {
          invoiceUrl = filePath
          const { data: signedUrlData, error: signedUrlError } = await supabase.storage
            .from(bucket)
            .createSignedUrl(filePath, 60 * 60 * 24 * 365)

          if (signedUrlError) {
            console.error("Signed URL generation failed:", signedUrlError)
          } else {
            invoiceSignedUrl = signedUrlData.signedUrl
          }
        }
      } catch (err) {
        console.error("Invoice upload error:", err)
      }
    }

    console.log("[Stock In]", { sourceCompany, invoiceFile, products, invoiceUrl, invoiceSignedUrl })
    setUploading(false)
    setSourceCompany("")
    setInvoiceFile(null)
    setProducts([])
    onClose()
  }

  return (
    <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
      <div className="space-y-2">
        <Label htmlFor="sourceCompany">Source Company (Optional)</Label>
        <Input
          id="sourceCompany"
          placeholder="e.g., Supplier ABC"
          value={sourceCompany}
          onChange={(e) => setSourceCompany(e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <Label>Upload Invoice (Optional)</Label>
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept=".pdf,.jpg,.jpeg,.png"
          onChange={(e) => setInvoiceFile(e.target.files?.[0] ?? null)}
        />
        <Button
          type="button"
          variant="outline"
          onClick={() => fileInputRef.current?.click()}
          className="w-full justify-start gap-2"
        >
          <Upload className="w-4 h-4" />
          {invoiceFile ? invoiceFile.name : "Choose invoice file"}
        </Button>
        {invoiceFile && (
          <p className="text-xs text-muted-foreground">{invoiceFile.name}</p>
        )}
      </div>

      <div className="border-t pt-4">
        <div className="flex items-center justify-between mb-3">
          <Label>Products</Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowSearch(!showSearch)}
            className="gap-1"
          >
            <Plus className="w-3 h-3" />
            Add Product
          </Button>
        </div>

        {showSearch && (
          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              autoFocus
            />
            {searchQuery && (
              <div className="absolute z-10 top-full left-0 right-0 mt-1 bg-card border border-border rounded-lg shadow-lg max-h-48 overflow-y-auto">
                {filteredProducts.length > 0 ? (
                  filteredProducts.map((product) => (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => addProduct(product)}
                      className="w-full p-2.5 text-left hover:bg-secondary transition-colors flex items-center justify-between"
                    >
                      <div>
                        <p className="text-sm font-medium">{product.name}</p>
                        <p className="text-xs text-muted-foreground">{product.sku}</p>
                      </div>
                      <Badge variant={statusColors[product.status]} className="text-xs">
                        {product.quantity}
                      </Badge>
                    </button>
                  ))
                ) : (
                  <p className="p-2.5 text-sm text-muted-foreground">No products found</p>
                )}
              </div>
            )}
          </div>
        )}

        {products.length === 0 && !showSearch && (
          <p className="text-sm text-muted-foreground text-center py-4">
            No products added yet. Click &quot;Add Product&quot; to start.
          </p>
        )}

        <div className="space-y-3">
          {products.map((item, index) => (
            <div key={`${item.product.id}-${index}`} className="p-3 rounded-lg border border-border bg-secondary/30 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">{item.product.name}</p>
                  <p className="text-xs text-muted-foreground">{item.product.sku}</p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeProduct(index)}
                  className="h-7 w-7 text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label className="text-xs">Quantity *</Label>
                  <Input
                    type="number"
                    placeholder="Qty"
                    value={item.quantity}
                    onChange={(e) => updateProduct(index, "quantity", e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Purchase Unit</Label>
                  <Input
                    placeholder="e.g., box, pcs"
                    value={item.purchaseUnit}
                    onChange={(e) => updateProduct(index, "purchaseUnit", e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Selling Unit Price *</Label>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="e.g., 25.99"
                    value={item.sellingUnitPrice}
                    onChange={(e) => updateProduct(index, "sellingUnitPrice", e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Expiration Date</Label>
                  <Input
                    type="date"
                    value={item.expirationDate}
                    onChange={(e) => updateProduct(index, "expirationDate", e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Reorder Level</Label>
                  <Input
                    type="number"
                    placeholder="Optional"
                    value={item.reorderLevel}
                    onChange={(e) => updateProduct(index, "reorderLevel", e.target.value)}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <DialogFooter>
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={uploading || products.length === 0 || products.some((p) => !p.quantity || !p.sellingUnitPrice)}
        >
          {uploading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Uploading...
            </>
          ) : (
            "Record Stock In"
          )}
        </Button>
      </DialogFooter>
    </div>
  )
}

function StockOutTab({ onClose }: { onClose: () => void }) {
  const [destination, setDestination] = useState("")
  const [products, setProducts] = useState<ProductLineItem[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [showSearch, setShowSearch] = useState(false)

  const allProducts = getProducts()
  const filteredProducts = allProducts.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const addProduct = (product: Product) => {
    setProducts((prev) => [
      ...prev,
      { product, quantity: "", purchaseUnit: "", sellingUnitPrice: "", expirationDate: "", reorderLevel: "" },
    ])
    setSearchQuery("")
    setShowSearch(false)
  }

  const updateProduct = (index: number, field: keyof ProductLineItem, value: string) => {
    setProducts((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    )
  }

  const removeProduct = (index: number) => {
    setProducts((prev) => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = () => {
    console.log("[Stock Out]", { destination, products })
    setDestination("")
    setProducts([])
    onClose()
  }

  return (
    <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
      <div className="space-y-2">
        <Label htmlFor="destination">Destination / Customer (Optional)</Label>
        <Input
          id="destination"
          placeholder="e.g., Customer Order #123"
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
        />
      </div>

      <div className="border-t pt-4">
        <div className="flex items-center justify-between mb-3">
          <Label>Products</Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowSearch(!showSearch)}
            className="gap-1"
          >
            <Plus className="w-3 h-3" />
            Add Product
          </Button>
        </div>

        {showSearch && (
          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              autoFocus
            />
            {searchQuery && (
              <div className="absolute z-10 top-full left-0 right-0 mt-1 bg-card border border-border rounded-lg shadow-lg max-h-48 overflow-y-auto">
                {filteredProducts.length > 0 ? (
                  filteredProducts.map((product) => (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => addProduct(product)}
                      className="w-full p-2.5 text-left hover:bg-secondary transition-colors flex items-center justify-between"
                    >
                      <div>
                        <p className="text-sm font-medium">{product.name}</p>
                        <p className="text-xs text-muted-foreground">{product.sku}</p>
                      </div>
                      <Badge variant={statusColors[product.status]} className="text-xs">
                        {product.quantity}
                      </Badge>
                    </button>
                  ))
                ) : (
                  <p className="p-2.5 text-sm text-muted-foreground">No products found</p>
                )}
              </div>
            )}
          </div>
        )}

        {products.length === 0 && !showSearch && (
          <p className="text-sm text-muted-foreground text-center py-4">
            No products added yet. Click &quot;Add Product&quot; to start.
          </p>
        )}

        <div className="space-y-3">
          {products.map((item, index) => (
            <div key={`${item.product.id}-${index}`} className="p-3 rounded-lg border border-border bg-secondary/30 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">{item.product.name}</p>
                  <p className="text-xs text-muted-foreground">{item.product.sku}</p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeProduct(index)}
                  className="h-7 w-7 text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label className="text-xs">Quantity *</Label>
                  <Input
                    type="number"
                    placeholder="Qty"
                    value={item.quantity}
                    onChange={(e) => updateProduct(index, "quantity", e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Unit Price *</Label>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="e.g., 25.99"
                    value={item.sellingUnitPrice}
                    onChange={(e) => updateProduct(index, "sellingUnitPrice", e.target.value)}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <DialogFooter>
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={products.length === 0 || products.some((p) => !p.quantity || !p.sellingUnitPrice)}
        >
          Record Stock Out
        </Button>
      </DialogFooter>
    </div>
  )
}

export function StockMovementDialog({ open, onOpenChange }: StockMovementDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Stock Movement</DialogTitle>
          <DialogDescription>Record incoming or outgoing stock</DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="stock-in" className="w-full">
          <TabsList className="w-full">
            <TabsTrigger value="stock-in" className="flex-1">Stock In</TabsTrigger>
            <TabsTrigger value="stock-out" className="flex-1">Stock Out</TabsTrigger>
          </TabsList>
          <TabsContent value="stock-in">
            <StockInTab onClose={() => onOpenChange(false)} />
          </TabsContent>
          <TabsContent value="stock-out">
            <StockOutTab onClose={() => onOpenChange(false)} />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
