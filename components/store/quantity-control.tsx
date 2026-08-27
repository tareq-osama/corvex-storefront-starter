"use client"

import { useRef } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { motion } from "framer-motion"
import { Minus, Plus } from "lucide-react"
import { cartKeys, applyCartTotals, useUpdateCartItem, useRemoveCartItem } from "@/lib/hooks/use-cart"
import { cn } from "@/lib/utils"
import type { Cart, CartItem } from "@/lib/types/store"

interface QuantityControlProps {
  item: CartItem
  size?: "sm" | "md"
}

export function QuantityControl({ item, size = "sm" }: QuantityControlProps) {
  const queryClient = useQueryClient()
  const updateMutation = useUpdateCartItem()
  const removeMutation = useRemoveCartItem()
  const pendingQty = useRef(item.quantity)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const change = (delta: number) => {
    // Read the latest value from cache so rapid clicks stack correctly
    const cart = queryClient.getQueryData<Cart>(cartKeys.detail)
    if (!cart) return
    const current = cart.items.find(i => i.id === item.id)
    if (!current) return

    const newQty = current.quantity + delta
    pendingQty.current = newQty

    // Patch the cache synchronously — UI updates on this frame
    if (newQty <= 0) {
      queryClient.setQueryData(cartKeys.detail, applyCartTotals({
        ...cart,
        items: cart.items.filter(i => i.id !== item.id),
      }))
    } else {
      queryClient.setQueryData(cartKeys.detail, applyCartTotals({
        ...cart,
        items: cart.items.map(i => i.id === item.id ? { ...i, quantity: newQty } : i),
      }))
    }

    // Fire the API call after a short debounce (UI is already updated above)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      if (pendingQty.current <= 0) {
        removeMutation.mutate(item.id)
      } else {
        updateMutation.mutate({ itemId: item.id, quantity: pendingQty.current })
      }
    }, 350)
  }

  const btnCls = cn(
    "flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors",
    size === "sm" ? "w-7 h-7" : "w-9 h-9"
  )
  const numCls = cn(
    "text-center font-semibold tabular-nums select-none",
    size === "sm" ? "w-6 text-xs" : "w-8 text-sm border-x border-border"
  )

  return (
    <div className={cn(
      "flex items-center rounded-full border border-border overflow-hidden bg-background",
      size === "sm" ? "h-7" : "h-9"
    )}>
      <motion.button
        whileTap={{ scale: 0.8 }}
        transition={{ type: "spring", stiffness: 500, damping: 20 }}
        className={btnCls}
        onClick={() => change(-1)}
        aria-label="Decrease quantity"
      >
        <Minus className={size === "sm" ? "h-3 w-3" : "h-3.5 w-3.5"} />
      </motion.button>

      <span className={numCls}>{item.quantity}</span>

      <motion.button
        whileTap={{ scale: 0.8 }}
        transition={{ type: "spring", stiffness: 500, damping: 20 }}
        className={btnCls}
        onClick={() => change(+1)}
        aria-label="Increase quantity"
      >
        <Plus className={size === "sm" ? "h-3 w-3" : "h-3.5 w-3.5"} />
      </motion.button>
    </div>
  )
}
