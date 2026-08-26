"use client"

import * as React from "react"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"

interface SheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  side?: "left" | "right" | "top" | "bottom"
  children: React.ReactNode
  className?: string
}

export function Sheet({ open, onOpenChange, side = "right", children, className }: SheetProps) {
  if (!open) return null

  const sideClasses = {
    right: "inset-y-0 right-0 h-full w-full sm:max-w-md border-l animate-in slide-in-from-right duration-300",
    left: "inset-y-0 left-0 h-full w-full sm:max-w-md border-r animate-in slide-in-from-left duration-300",
    top: "inset-x-0 top-0 w-full border-b animate-in slide-in-from-top duration-300",
    bottom: "inset-x-0 bottom-0 w-full border-t animate-in slide-in-from-bottom duration-300",
  }

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
        onClick={() => onOpenChange(false)}
      />
      {/* Sheet Content */}
      <div
        className={cn(
          "fixed z-50 bg-card p-6 shadow-2xl transition ease-in-out text-card-foreground flex flex-col justify-between",
          sideClasses[side],
          className
        )}
      >
        <button
          onClick={() => onOpenChange(false)}
          className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
        >
          <X className="h-4 w-4" />
          <span className="sr-only">Close</span>
        </button>
        {children}
      </div>
    </div>
  )
}
