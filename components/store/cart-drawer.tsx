"use client"

import { useCallback, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AnimatePresence, motion } from "framer-motion"
import { useCartContext } from "./cart-context"
import { QuantityControl } from "./quantity-control"
import { PriceDisplay } from "./price-display"
import { DiscountCodeInput } from "./discount-code-input"
import { Button } from "@/components/ui/button"
import { ShoppingBag, X } from "lucide-react"
import { toProxiedImageSrc } from "@/lib/image"
import type { CartItem } from "@/lib/types/store"

const DEFAULT_CURRENCY = process.env.NEXT_PUBLIC_DEFAULT_CURRENCY || "USD"

// ─── Single cart item row ─────────────────────────────────────────────────────

function CartItemRow({
  item,
  onRemove,
}: {
  item: CartItem
  onRemove: (id: number) => Promise<void>
}) {
  const thumbnail = toProxiedImageSrc(item.product?.thumbnail_url)

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 32 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -24, height: 0, marginBottom: 0, paddingBottom: 0 }}
      transition={{ duration: 0.22, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="flex gap-3 pb-4"
    >
      {/* Thumbnail */}
      <div className="h-16 w-16 shrink-0 rounded-xl overflow-hidden border border-border/50 bg-muted">
        {thumbnail ? (
          <img src={thumbnail} alt={item.product?.name ?? ""} className="h-full w-full object-cover" />
        ) : (
          <div className="h-full w-full flex items-center justify-center">
            <ShoppingBag className="h-5 w-5 text-muted-foreground/30" />
          </div>
        )}
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate leading-tight">
          {item.product?.name ?? `Product #${item.product_id}`}
        </p>
        {item.variant && (
          <p className="text-xs text-muted-foreground mt-0.5">{item.variant.title}</p>
        )}
        <div className="mt-2 flex items-center gap-3">
          <QuantityControl item={item} size="sm" />
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => onRemove(item.id)}
            className="text-xs text-muted-foreground/60 hover:text-destructive transition-colors"
          >
            Remove
          </motion.button>
        </div>
      </div>

      {/* Price */}
      <div className="shrink-0 text-right pt-0.5">
        <PriceDisplay
          price={item.unit_price * item.quantity}
          currency={item.currency}
          size="sm"
          className="font-medium"
        />
      </div>
    </motion.div>
  )
}

// ─── Cart Drawer ──────────────────────────────────────────────────────────────

export function CartDrawer() {
  const router = useRouter()
  const { cart, isLoading, isDrawerOpen, closeDrawer, removeItem } = useCartContext()

  const handleCheckout = useCallback(() => {
    closeDrawer()
    router.push("/checkout")
  }, [closeDrawer, router])

  // Lock body scroll while drawer is open
  useEffect(() => {
    document.body.style.overflow = isDrawerOpen ? "hidden" : ""
    return () => { document.body.style.overflow = "" }
  }, [isDrawerOpen])

  // Close on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") closeDrawer() }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [closeDrawer])

  const items = cart?.items ?? []
  const isEmpty = items.length === 0
  const appliedCode = cart?.discount_code ?? null
  const discountAmount = cart?.discount_amount ?? 0
  const currency = items[0]?.currency ?? DEFAULT_CURRENCY

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px]"
            onClick={closeDrawer}
            aria-hidden
          />

          {/* Panel */}
          <motion.div
            key="panel"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 260, mass: 0.9 }}
            className="fixed right-0 top-0 z-50 h-full w-full sm:max-w-md bg-background shadow-2xl flex flex-col"
            role="dialog"
            aria-modal="true"
            aria-label="Cart"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-border flex-shrink-0">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-4 w-4 text-muted-foreground" />
                <span className="text-base font-semibold">Cart</span>
                <AnimatePresence mode="wait">
                  {cart && cart.item_count > 0 && (
                    <motion.span
                      key={cart.item_count}
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.5, opacity: 0 }}
                      transition={{ type: "spring", stiffness: 500, damping: 22 }}
                      className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-muted px-1.5 text-xs font-medium"
                    >
                      {cart.item_count}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={closeDrawer}
                className="h-8 w-8 flex items-center justify-center rounded-full hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                aria-label="Close cart"
              >
                <X className="h-4 w-4" />
              </motion.button>
            </div>

            {/* Body */}
            {isLoading ? (
              <div className="flex-1 flex items-center justify-center">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
                  className="h-5 w-5 rounded-full border-2 border-primary border-t-transparent"
                />
              </div>
            ) : (
              <AnimatePresence mode="wait" initial={false}>
                {isEmpty ? (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="flex-1 flex flex-col items-center justify-center gap-4 px-6 text-center"
                  >
                    <motion.div
                      initial={{ scale: 0.8 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 300, damping: 18 }}
                      className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center"
                    >
                      <ShoppingBag className="h-7 w-7 text-muted-foreground/40" />
                    </motion.div>
                    <div>
                      <p className="text-sm font-medium">Your cart is empty</p>
                      <p className="text-xs text-muted-foreground mt-1">Add your favorite products to get started</p>
                    </div>
                    <Button variant="outline" size="sm" onClick={closeDrawer} asChild>
                      <Link href="/products">Browse Products</Link>
                    </Button>
                  </motion.div>
                ) : (
                  <motion.div
                    key="filled"
                    initial={false}
                    className="flex flex-col flex-1 min-h-0"
                  >
                    {/* Items list */}
                    <div className="flex-1 overflow-y-auto px-5 pt-4 divide-y divide-border/60">
                      <AnimatePresence initial={false}>
                        {items.map(item => (
                          <CartItemRow key={item.id} item={item} onRemove={removeItem} />
                        ))}
                      </AnimatePresence>
                    </div>

                    {/* Footer */}
                    <div className="border-t border-border px-5 py-5 space-y-3 flex-shrink-0 bg-background">
                      {/* Discount code input / applied badge */}
                      <DiscountCodeInput appliedCode={appliedCode} />

                      {/* Totals */}
                      <div className="space-y-1.5 text-sm">
                        <div className="flex justify-between text-muted-foreground">
                          <span>Subtotal</span>
                          <PriceDisplay price={cart!.subtotal} currency={currency} size="sm" />
                        </div>
                        <AnimatePresence>
                          {discountAmount > 0 && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              className="flex justify-between text-primary"
                            >
                              <span>Discount</span>
                              <span>−<PriceDisplay price={discountAmount} currency={currency} size="sm" /></span>
                            </motion.div>
                          )}
                        </AnimatePresence>
                        <div className="flex justify-between font-semibold text-base pt-2 border-t border-border">
                          <span>Total</span>
                          <PriceDisplay price={cart!.total} currency={currency} size="sm" className="font-semibold text-base" />
                        </div>
                      </div>

                      <p className="text-xs text-muted-foreground">
                        Shipping and taxes calculated at checkout.
                      </p>

                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <Button variant="outline" className="w-full" onClick={closeDrawer} asChild>
                          <Link href="/cart">View Cart</Link>
                        </Button>
                        <motion.div whileTap={{ scale: 0.97 }} className="w-full">
                          <Button className="w-full" onClick={handleCheckout}>
                            Checkout
                          </Button>
                        </motion.div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
