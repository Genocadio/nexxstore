"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  ChevronLeft,
  ChevronRight,
  ArrowUp,
  ArrowDown,
  FileText,
} from "lucide-react"
import { useState, useMemo } from "react"

interface StockEvent {
  id: number
  title: string
  quantity: string
  time: string
  source?: string
  destination?: string
  type: "in" | "out"
  color: string
  day: number
  invoice_url?: string
  invoice_signed_url?: string
}

const stockEvents: StockEvent[] = [
  {
    id: 1,
    title: "Stock In: USB Cables",
    quantity: "500 units",
    time: "09:00 AM",
    source: "Supplier ABC",
    type: "in",
    color: "bg-green-500",
    day: 17,
    invoice_url: "https://example.com/invoices/po-2024-5001.pdf",
  },
  {
    id: 2,
    title: "Stock Out: Wireless Mouse",
    quantity: "48 units",
    time: "11:00 AM",
    destination: "Order #2024-1001",
    type: "out",
    color: "bg-red-500",
    day: 17,
  },
  {
    id: 3,
    title: "Stock In: Keyboards",
    quantity: "120 units",
    time: "02:00 PM",
    source: "Warehouse Main",
    type: "in",
    color: "bg-green-500",
    day: 19,
  },
  {
    id: 4,
    title: "Stock Out: Monitors",
    quantity: "15 units",
    time: "03:30 PM",
    destination: "Retail Partner",
    type: "out",
    color: "bg-red-500",
    day: 22,
  },
]

const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate()
}

function getFirstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay()
}

export function CalendarContent() {
  const [currentDate, setCurrentDate] = useState(() => new Date())
  const [selectedDay, setSelectedDay] = useState<number | null>(
    new Date().getDate(),
  )

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const daysInMonth = useMemo(
    () => getDaysInMonth(year, month),
    [year, month],
  )
  const firstDay = useMemo(
    () => getFirstDayOfMonth(year, month),
    [year, month],
  )

  const monthName = currentDate.toLocaleString("default", {
    month: "long",
    year: "numeric",
  })

  const selectedEvents = stockEvents.filter((e) => e.day === selectedDay)

  const prevMonth = () =>
    setCurrentDate(new Date(year, month - 1, 1))
  const nextMonth = () =>
    setCurrentDate(new Date(year, month + 1, 1))

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="icon" onClick={prevMonth}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <span className="font-semibold min-w-[180px] text-center">
            {monthName}
          </span>
          <Button variant="outline" size="icon" onClick={nextMonth}>
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 p-6">
          <div className="grid grid-cols-7 gap-2 mb-4">
            {weekDays.map((day) => (
              <div
                key={day}
                className="text-center text-sm font-semibold text-muted-foreground py-2"
              >
                {day}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: firstDay }).map((_, i) => (
              <div key={`empty-${i}`} />
            ))}
            {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(
              (day) => {
                const dayEvents = stockEvents.filter(
                  (e) => e.day === day,
                )
                const isSelected = day === selectedDay
                return (
                  <button
                    key={day}
                    onClick={() => setSelectedDay(day)}
                    className={`
                      aspect-square rounded-lg flex flex-col items-center justify-center text-sm font-medium
                      transition-all duration-300 hover:scale-110 relative
                      ${
                        isSelected
                          ? "bg-primary text-primary-foreground shadow-lg scale-105"
                          : "hover:bg-secondary text-foreground"
                      }
                    `}
                  >
                    <span>{day}</span>
                    {dayEvents.length > 0 && (
                      <div className="flex gap-0.5 mt-1">
                        {dayEvents.map((evt) => (
                          <div
                            key={evt.id}
                            className={`w-1.5 h-1.5 rounded-full ${evt.color}`}
                            title={evt.title}
                          />
                        ))}
                      </div>
                    )}
                  </button>
                )
              },
            )}
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="font-semibold text-lg mb-4">
            {monthName} {selectedDay}
          </h3>
          <div className="space-y-3">
            {selectedEvents.length > 0 ? (
              selectedEvents.map((event, index) => (
                <div
                  key={event.id}
                  className="p-3 rounded-lg border border-border hover:shadow-md transition-all duration-300 cursor-pointer animate-slide-in"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-1 h-full rounded-full ${event.color}`}
                    />
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        {event.type === "in" ? (
                          <ArrowUp className="w-3.5 h-3.5 text-green-600" />
                        ) : (
                          <ArrowDown className="w-3.5 h-3.5 text-red-600" />
                        )}
                        <h4 className="font-medium text-sm">
                          {event.title}
                        </h4>
                      </div>
                      <p className="text-xs text-muted-foreground font-semibold">
                        {event.quantity}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {event.type === "in" ? "From: " : "To: "}
                        {event.type === "in"
                          ? event.source
                          : event.destination}
                      </p>
                      <Badge variant="secondary" className="text-xs mt-1">
                        {event.time}
                      </Badge>
                      {(() => {
                        const invoiceHref = event.invoice_signed_url || event.invoice_url
                        if (!invoiceHref) return null
                        return (
                          <Button
                            variant="outline"
                            size="sm"
                            className="w-full gap-2 mt-2"
                            onClick={(e) => {
                              e.stopPropagation()
                              window.open(invoiceHref, "_blank")
                            }}
                          >
                            <FileText className="w-3.5 h-3.5" />
                            View Invoice
                          </Button>
                        )
                      })()}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">
                No stock movements on this day
              </p>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}
