"use client"

import { useState, useMemo, Fragment } from "react"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  ArrowUp,
  ArrowDown,
  List,
  Grid3x3,
  FileText,
  AlertTriangle,
  Clock,
  SlidersHorizontal,
} from "lucide-react"
import { dummyStockTransactions, getProductById } from "@/lib/dummy-data"
import { StockTransactionType, ResponseStatus, type StockTransaction } from "@/lib/types"

// ─── helpers ─────────────────────────────────────────────────────────────────

function formatDate(s: string) {
  return new Date(s).toISOString().split("T")[0]
}

function formatTime(s: string) {
  const d = new Date(s)
  const h = d.getHours() % 12 || 12
  const m = String(d.getMinutes()).padStart(2, "0")
  return `${String(h).padStart(2, "0")}:${m} ${d.getHours() >= 12 ? "PM" : "AM"}`
}

function formatCurrency(n: number) {
  return `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

function txnTotalUnits(txn: StockTransaction) {
  return txn.products.reduce((s, p) => s + p.quantity, 0)
}

function txnTotalValue(txn: StockTransaction) {
  return txn.products.reduce((s, p) => s + p.quantity * p.unit_price, 0)
}

function isLowStock(productId: string) {
  const p = getProductById(productId)
  return p ? p.quantity < p.low_stock_threshold : false
}

function isExpiringSoon(productId: string, today: Date) {
  const p = getProductById(productId)
  if (!p?.expiry_date) return false
  const days = Math.ceil((new Date(p.expiry_date).getTime() - today.getTime()) / 86400000)
  return days <= 30 && days > 0
}

function humanizeDestType(s: string) {
  return s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
}

// ─── badges ──────────────────────────────────────────────────────────────────

function TypeBadge({ type }: { type: StockTransactionType }) {
  return type === StockTransactionType.IN ? (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-700 bg-green-500/10 px-2 py-0.5 rounded-full whitespace-nowrap">
      <ArrowUp className="w-3 h-3" /> IN
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 bg-red-500/10 px-2 py-0.5 rounded-full whitespace-nowrap">
      <ArrowDown className="w-3 h-3" /> OUT
    </span>
  )
}

function StatusBadge({ status }: { status: ResponseStatus }) {
  const cfg: Record<ResponseStatus, { label: string; cls: string }> = {
    [ResponseStatus.APPROVED]: { label: "Approved", cls: "bg-green-500/10 text-green-700" },
    [ResponseStatus.PENDING]:  { label: "Pending",  cls: "bg-yellow-500/10 text-yellow-700" },
    [ResponseStatus.REJECTED]: { label: "Rejected", cls: "bg-red-500/10 text-red-700" },
  }
  const { label, cls } = cfg[status]
  return (
    <span className={`inline-flex items-center text-xs font-medium px-2 py-0.5 rounded-full whitespace-nowrap ${cls}`}>
      {label}
    </span>
  )
}

// ─── chronological table ─────────────────────────────────────────────────────

function ChronologicalTable({
  transactions,
  today,
  showDetails,
}: {
  transactions: StockTransaction[]
  today: Date
  showDetails: boolean
}) {
  if (transactions.length === 0) {
    return (
      <div className="text-center py-16 text-muted-foreground text-sm">
        No transactions match your filters.
      </div>
    )
  }

  const grandTotalUnits = transactions.reduce((s, t) => s + txnTotalUnits(t), 0)
  const grandTotalValue = transactions.reduce((s, t) => s + txnTotalValue(t), 0)

  // Columns: expand chevron | Ref | Date | Type | From/To | products inline | total units | [unit price col] | [total value col] | status | invoice
  return (
    <div className="border border-border rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50 hover:bg-muted/50">
            <TableHead className="text-xs font-semibold uppercase tracking-wide pl-4 w-[140px]">Reference</TableHead>
            <TableHead className="text-xs font-semibold uppercase tracking-wide w-[110px]">Date</TableHead>
            <TableHead className="text-xs font-semibold uppercase tracking-wide w-[70px]">Type</TableHead>
            <TableHead className="text-xs font-semibold uppercase tracking-wide w-[160px]">From / To</TableHead>
            <TableHead className="text-xs font-semibold uppercase tracking-wide">Products moved</TableHead>
            <TableHead className="text-xs font-semibold uppercase tracking-wide text-right w-[80px]">Units</TableHead>
            {showDetails && (
              <TableHead className="text-xs font-semibold uppercase tracking-wide text-right w-[100px]">Value</TableHead>
            )}
            <TableHead className="text-xs font-semibold uppercase tracking-wide w-[90px]">Status</TableHead>
            <TableHead className="w-[60px]" />
          </TableRow>
        </TableHeader>

        <TableBody>
          {transactions.map((txn, txnIdx) => {
            const hasAlert = txn.products.some(
              (p) => isLowStock(p.product_id) || isExpiringSoon(p.product_id, today)
            )
            const totalUnits = txnTotalUnits(txn)
            const totalValue = txnTotalValue(txn)
            const invoiceHref = txn.invoice_signed_url || txn.invoice_url

            return (
              <Fragment key={txn.id}>
                {/* ── transaction header row ── */}
                <TableRow
                  className={`border-b-0 hover:bg-transparent ${txnIdx % 2 === 0 ? "" : "bg-muted/20"}`}
                >
                  {/* Reference */}
                  <TableCell className="pl-4 pt-3 pb-1 align-top">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-sm font-semibold text-foreground leading-tight">
                        {txn.reference_number}
                      </span>
                      {hasAlert && (
                        <AlertTriangle className="w-3 h-3 text-orange-500 flex-shrink-0" title="Flagged items" />
                      )}
                    </div>
                  </TableCell>

                  {/* Date */}
                  <TableCell className="pt-3 pb-1 align-top">
                    <span className="text-sm text-foreground">{formatDate(txn.date)}</span>
                    <span className="block text-xs text-muted-foreground">{formatTime(txn.created_at)}</span>
                  </TableCell>

                  {/* Type */}
                  <TableCell className="pt-3 pb-1 align-top">
                    <TypeBadge type={txn.type} />
                  </TableCell>

                  {/* From / To */}
                  <TableCell className="pt-3 pb-1 align-top">
                    <span className="text-sm text-foreground font-medium">{txn.destination_name}</span>
                    <span className="block text-xs text-muted-foreground">{humanizeDestType(txn.destination_type)}</span>
                  </TableCell>

                  {/* Products — first product inline on the header row */}
                  <TableCell className="pt-3 pb-1 align-top">
                    <ProductLines txn={txn} today={today} showDetails={showDetails} />
                  </TableCell>

                  {/* Total units */}
                  <TableCell className="pt-3 pb-1 align-top text-right">
                    <span className="text-sm font-semibold tabular-nums">{totalUnits}</span>
                  </TableCell>

                  {/* Total value — details only */}
                  {showDetails && (
                    <TableCell className="pt-3 pb-1 align-top text-right">
                      <span className="text-sm tabular-nums">{formatCurrency(totalValue)}</span>
                    </TableCell>
                  )}

                  {/* Status */}
                  <TableCell className="pt-3 pb-1 align-top">
                    <StatusBadge status={txn.response_status} />
                  </TableCell>

                  {/* Invoice */}
                  <TableCell className="pt-3 pb-1 align-top text-center">
                    {invoiceHref && (
                      <button
                        title="View invoice"
                        onClick={() => window.open(invoiceHref!, "_blank")}
                        className="text-muted-foreground hover:text-foreground transition-colors"
                      >
                        <FileText className="w-4 h-4" />
                      </button>
                    )}
                  </TableCell>
                </TableRow>

                {/* ── spacer row between transactions ── */}
                <TableRow className={`hover:bg-transparent ${txnIdx % 2 === 0 ? "" : "bg-muted/20"}`}>
                  <TableCell colSpan={showDetails ? 9 : 8} className="pt-0 pb-3" />
                </TableRow>
              </Fragment>
            )
          })}
        </TableBody>

        <TableFooter>
          <TableRow>
            <TableCell colSpan={5} className="pl-4 text-xs text-muted-foreground">
              {transactions.length} transaction{transactions.length !== 1 ? "s" : ""}
            </TableCell>
            <TableCell className="text-right text-sm font-semibold tabular-nums">{grandTotalUnits}</TableCell>
            {showDetails && (
              <TableCell className="text-right text-sm font-semibold tabular-nums">{formatCurrency(grandTotalValue)}</TableCell>
            )}
            <TableCell colSpan={2} />
          </TableRow>
        </TableFooter>
      </Table>
    </div>
  )
}

// ─── product lines (always visible inside transaction row) ───────────────────

function ProductLines({
  txn,
  today,
  showDetails,
}: {
  txn: StockTransaction
  today: Date
  showDetails: boolean
}) {
  return (
    <div className="space-y-1">
      {txn.products.map((p) => {
        const prod = getProductById(p.product_id)
        const low = isLowStock(p.product_id)
        const expiring = isExpiringSoon(p.product_id, today)
        return (
          <div key={p.product_id} className="flex items-center gap-2 flex-wrap">
            {/* Direction arrow */}
            {txn.type === StockTransactionType.IN ? (
              <ArrowUp className="w-3 h-3 text-green-600 flex-shrink-0" />
            ) : (
              <ArrowDown className="w-3 h-3 text-red-600 flex-shrink-0" />
            )}

            {/* Product name */}
            <span className="text-sm text-foreground font-medium">
              {prod?.name ?? p.product_id}
            </span>

            {/* Qty pill */}
            <span className={`text-xs font-semibold px-1.5 py-0.5 rounded tabular-nums ${
              txn.type === StockTransactionType.IN
                ? "bg-green-500/10 text-green-700"
                : "bg-red-500/10 text-red-700"
            }`}>
              {txn.type === StockTransactionType.IN ? "+" : "−"}{p.quantity}
            </span>

            {/* SKU — details mode */}
            {showDetails && prod?.sku && (
              <span className="text-xs text-muted-foreground font-mono">{prod.sku}</span>
            )}

            {/* Unit price — details mode */}
            {showDetails && (
              <span className="text-xs text-muted-foreground tabular-nums">
                @ {formatCurrency(p.unit_price)} = {formatCurrency(p.quantity * p.unit_price)}
              </span>
            )}

            {/* Flags */}
            {low && <AlertTriangle className="w-3 h-3 text-orange-500 flex-shrink-0" title="Low stock" />}
            {expiring && <Clock className="w-3 h-3 text-red-500 flex-shrink-0" title="Expiring soon" />}
          </div>
        )
      })}
    </div>
  )
}

// ─── grouped tables ───────────────────────────────────────────────────────────

function GroupedTables({
  transactions,
  today,
  showDetails,
}: {
  transactions: StockTransaction[]
  today: Date
  showDetails: boolean
}) {
  type GroupRow = {
    txnId: string
    reference: string
    date: string
    createdAt: string
    type: StockTransactionType
    destinationName: string
    destinationType: string
    responseStatus: ResponseStatus
    quantity: number
    unitPrice: number
    lineTotal: number
    invoiceUrl: string | null
    low: boolean
    expiring: boolean
    notes?: string
  }

  const groups = useMemo(() => {
    const map = new Map<string, { productName: string; sku: string; rows: GroupRow[] }>()
    for (const txn of transactions) {
      for (const p of txn.products) {
        const prod = getProductById(p.product_id)
        if (!map.has(p.product_id)) {
          map.set(p.product_id, {
            productName: prod?.name ?? p.product_id,
            sku: prod?.sku ?? "",
            rows: [],
          })
        }
        map.get(p.product_id)!.rows.push({
          txnId: txn.id,
          reference: txn.reference_number,
          date: txn.date,
          createdAt: txn.created_at,
          type: txn.type,
          destinationName: txn.destination_name,
          destinationType: txn.destination_type,
          responseStatus: txn.response_status,
          quantity: p.quantity,
          unitPrice: p.unit_price,
          lineTotal: p.quantity * p.unit_price,
          invoiceUrl: txn.invoice_signed_url || txn.invoice_url || null,
          low: isLowStock(p.product_id),
          expiring: isExpiringSoon(p.product_id, today),
          notes: p.notes,
        })
      }
    }
    for (const g of map.values()) {
      g.rows.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    }
    return Array.from(map.values()).sort((a, b) => a.productName.localeCompare(b.productName))
  }, [transactions, today])

  if (groups.length === 0) {
    return (
      <div className="text-center py-16 text-muted-foreground text-sm">
        No transactions match your filters.
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {groups.map((group) => {
        const totalIn    = group.rows.filter((r) => r.type === StockTransactionType.IN).reduce((s, r) => s + r.quantity, 0)
        const totalOut   = group.rows.filter((r) => r.type === StockTransactionType.OUT).reduce((s, r) => s + r.quantity, 0)
        const totalValue = group.rows.reduce((s, r) => s + r.lineTotal, 0)
        const hasAlert   = group.rows.some((r) => r.low || r.expiring)
        const net        = totalIn - totalOut

        return (
          <div key={group.productName} className="border border-border rounded-lg overflow-hidden">
            {/* Group header */}
            <div className="flex items-center justify-between px-4 py-3 bg-muted/50 border-b border-border">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-sm text-foreground">{group.productName}</span>
                {group.sku && (
                  <span className="font-mono text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded">{group.sku}</span>
                )}
                {hasAlert && (
                  <AlertTriangle className="w-3.5 h-3.5 text-orange-500" title="Flagged items" />
                )}
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="text-green-700 font-semibold">+{totalIn} in</span>
                <span className="text-red-700 font-semibold">−{totalOut} out</span>
                <span className={`font-semibold ${net >= 0 ? "text-foreground" : "text-red-600"}`}>
                  net {net >= 0 ? "+" : ""}{net}
                </span>
                {showDetails && (
                  <span className="text-muted-foreground tabular-nums">{formatCurrency(totalValue)}</span>
                )}
              </div>
            </div>

            <Table>
              <TableHeader>
                <TableRow className="bg-muted/20 hover:bg-muted/20">
                  <TableHead className="text-xs font-semibold uppercase tracking-wide pl-4 w-[140px]">Reference</TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wide w-[110px]">Date</TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wide w-[70px]">Type</TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wide">From / To</TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wide text-right w-[80px]">Qty</TableHead>
                  {showDetails && (
                    <>
                      <TableHead className="text-xs font-semibold uppercase tracking-wide text-right w-[100px]">Unit Price</TableHead>
                      <TableHead className="text-xs font-semibold uppercase tracking-wide text-right w-[110px]">Line Total</TableHead>
                    </>
                  )}
                  <TableHead className="text-xs font-semibold uppercase tracking-wide w-[90px]">Status</TableHead>
                  <TableHead className="w-[60px]" />
                </TableRow>
              </TableHeader>

              <TableBody>
                {group.rows.map((row, i) => (
                  <TableRow key={`${row.txnId}-${i}`}>
                    <TableCell className="pl-4">
                      <span className="font-mono text-sm font-medium">{row.reference}</span>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm">{formatDate(row.date)}</span>
                      <span className="block text-xs text-muted-foreground">{formatTime(row.createdAt)}</span>
                    </TableCell>
                    <TableCell>
                      <TypeBadge type={row.type} />
                    </TableCell>
                    <TableCell>
                      <span className="text-sm font-medium">{row.destinationName}</span>
                      <span className="block text-xs text-muted-foreground">{humanizeDestType(row.destinationType)}</span>
                    </TableCell>
                    <TableCell className="text-right">
                      <span className={`text-sm font-semibold tabular-nums ${
                        row.type === StockTransactionType.IN ? "text-green-700" : "text-red-700"
                      }`}>
                        {row.type === StockTransactionType.IN ? "+" : "−"}{row.quantity}
                      </span>
                    </TableCell>
                    {showDetails && (
                      <>
                        <TableCell className="text-right text-sm tabular-nums text-muted-foreground">
                          {formatCurrency(row.unitPrice)}
                        </TableCell>
                        <TableCell className="text-right text-sm tabular-nums font-medium">
                          {formatCurrency(row.lineTotal)}
                        </TableCell>
                      </>
                    )}
                    <TableCell>
                      <StatusBadge status={row.responseStatus} />
                    </TableCell>
                    <TableCell className="text-center">
                      <span className="flex gap-1 justify-center items-center">
                        {row.low && <AlertTriangle className="w-3.5 h-3.5 text-orange-500" title="Low stock" />}
                        {row.expiring && <Clock className="w-3.5 h-3.5 text-red-500" title="Expiring soon" />}
                        {row.invoiceUrl && (
                          <button
                            title="View invoice"
                            onClick={() => window.open(row.invoiceUrl!, "_blank")}
                            className="text-muted-foreground hover:text-foreground transition-colors"
                          >
                            <FileText className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>

              <TableFooter>
                <TableRow>
                  <TableCell colSpan={4} className="pl-4 text-xs text-muted-foreground">
                    {group.rows.length} movement{group.rows.length !== 1 ? "s" : ""}
                  </TableCell>
                  <TableCell className="text-right text-sm font-semibold tabular-nums">
                    {group.rows.reduce((s, r) => s + r.quantity, 0)}
                  </TableCell>
                  {showDetails && (
                    <>
                      <TableCell />
                      <TableCell className="text-right text-sm font-semibold tabular-nums">
                        {formatCurrency(totalValue)}
                      </TableCell>
                    </>
                  )}
                  <TableCell colSpan={2} />
                </TableRow>
              </TableFooter>
            </Table>
          </div>
        )
      })}
    </div>
  )
}

// ─── main ─────────────────────────────────────────────────────────────────────

interface TasksContentProps {
  searchTerm: string
}

export function TasksContent({ searchTerm }: TasksContentProps) {
  const [viewMode, setViewMode]     = useState<"chronological" | "grouped">("chronological")
  const [typeFilter, setTypeFilter] = useState<"all" | "in" | "out">("all")
  const [showDetails, setShowDetails] = useState(false)

  const today = useMemo(() => new Date("2026-06-27"), [])

  const filtered = useMemo(() => {
    const term = searchTerm.toLowerCase()
    return dummyStockTransactions.filter((txn) => {
      if (typeFilter === "in"  && txn.type !== StockTransactionType.IN)  return false
      if (typeFilter === "out" && txn.type !== StockTransactionType.OUT) return false
      if (term) {
        const matchRef  = txn.reference_number.toLowerCase().includes(term)
        const matchDest = txn.destination_name.toLowerCase().includes(term)
        const matchProd = txn.products.some((p) => {
          const prod = getProductById(p.product_id)
          return prod?.name.toLowerCase().includes(term) || prod?.sku.toLowerCase().includes(term)
        })
        if (!matchRef && !matchDest && !matchProd) return false
      }
      return true
    })
  }, [searchTerm, typeFilter])

  const sorted = useMemo(
    () => [...filtered].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [filtered]
  )

  const inCount  = dummyStockTransactions.filter((t) => t.type === StockTransactionType.IN).length
  const outCount = dummyStockTransactions.filter((t) => t.type === StockTransactionType.OUT).length

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        {/* Type filter */}
        <div className="flex gap-2 flex-wrap">
          <Button variant={typeFilter === "all" ? "default" : "outline"} onClick={() => setTypeFilter("all")} size="sm">
            All ({dummyStockTransactions.length})
          </Button>
          <Button variant={typeFilter === "in" ? "default" : "outline"} onClick={() => setTypeFilter("in")} size="sm" className="gap-1">
            <ArrowUp className="w-3.5 h-3.5" /> Stock In ({inCount})
          </Button>
          <Button variant={typeFilter === "out" ? "default" : "outline"} onClick={() => setTypeFilter("out")} size="sm" className="gap-1">
            <ArrowDown className="w-3.5 h-3.5" /> Stock Out ({outCount})
          </Button>
        </div>

        <div className="flex gap-2 sm:ml-auto flex-wrap">
          {/* Details toggle */}
          <Button
            variant={showDetails ? "default" : "outline"}
            onClick={() => setShowDetails((v) => !v)}
            size="sm"
            className="gap-1.5"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            {showDetails ? "Hide Details" : "Show Details"}
          </Button>

          {/* View toggle */}
          <Button variant={viewMode === "chronological" ? "default" : "outline"} onClick={() => setViewMode("chronological")} size="sm" className="gap-1.5">
            <List className="w-3.5 h-3.5" /> Chronological
          </Button>
          <Button variant={viewMode === "grouped" ? "default" : "outline"} onClick={() => setViewMode("grouped")} size="sm" className="gap-1.5">
            <Grid3x3 className="w-3.5 h-3.5" /> By Product
          </Button>
        </div>
      </div>

      {/* Table */}
      {viewMode === "chronological" ? (
        <ChronologicalTable transactions={sorted} today={today} showDetails={showDetails} />
      ) : (
        <GroupedTables transactions={sorted} today={today} showDetails={showDetails} />
      )}
    </div>
  )
}
