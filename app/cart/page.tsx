"use client"

import { useCallback } from "react"
import Link from "next/link"
import { AnimatePresence, motion } from "framer-motion"
import { useQueryClient } from "@tanstack/react-query"
import { ShoppingBag } from "lucide-react"
import { Button } from "@/components/ui/button"
import { PriceDisplay } from "@/components/store/price-display"
import { QuantityControl } from "@/components/store/quantity-control"
import { useCartContext } from "@/components/store/cart-context"
import { DiscountCodeInput } from "@/components/store/discount-code-input"
import { cartKeys, applyCartTotals, useRemoveCartItem } from "@/lib/hooks/use-cart"
import { toProxiedImageSrc } from "@/lib/image"
import type { Cart } from "@/lib/types/store"

const DEFAULT_CURRENCY = process.env.NEXT_PUBLIC_DEFAULT_CURRENCY || "USD"

export default function CartPage() {
  const { cart, isLoading } = useCartContext()
  const queryClient = useQueryClient()
  const removeMutation = useRemoveCartItem()

  const handleRemove = useCallback((itemId: number) => {
    const current = queryClient.getQueryData<Cart>(cartKeys.detail)
    if (current) {
      queryClient.setQueryData(cartKeys.detail, applyCartTotals({
        ...current,
        items: current.items.filter(i => i.id !== itemId),
      }))
    }
    removeMutation.mutate(itemId)
  }, [queryClient, removeMutation])

  const appliedCode = cart?.discount_code ?? null
  const discountAmount = cart?.discount_amount ?? 0
  const items = cart?.items ?? []
  const isEmpty = items.length === 0
  const currency = items[0]?.currency ?? DEFAULT_CURRENCY

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
        <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
        <span>/</span>
        <span className="text-foreground">Cart</span>
      </nav>

      <h1 className="text-2xl font-bold mb-8">Cart</h1>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
            className="h-6 w-6 rounded-full border-2 border-primary border-t-transparent"
          />
        </div>
      ) : isEmpty ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="text-center py-20 space-y-4"
        >
          <div className="w-20 h-20 rounded-2xl bg-muted flex items-center justify-center mx-auto">
            <ShoppingBag className="h-9 w-9 text-muted-foreground/30" />
          </div>
          <p className="text-muted-foreground">Your cart is empty</p>
          <Button variant="outline" asChild>
            <Link href="/products">Continue Shopping</Link>
          </Button>
        </motion.div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Order summary — shown first on mobile, last on desktop */}
          <div className="lg:col-span-1 lg:order-last order-first">
            <div className="sticky top-20 bg-muted/30 rounded-xl p-6 space-y-4">
              <h2 className="text-sm font-semibold">Order Summary</h2>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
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
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  <span className="text-xs text-muted-foreground">Calculated at checkout</span>
                </div>
              </div>

              {/* Discount code */}
              <DiscountCodeInput appliedCode={appliedCode} />

              <div className="border-t border-border pt-3 flex justify-between items-baseline">
                <span className="font-semibold">Total</span>
                <PriceDisplay price={cart!.total} currency={currency} size="md" className="font-semibold" />
              </div>

              <motion.div whileTap={{ scale: 0.98 }}>
                <Button className="w-full h-11" asChild>
                  <Link href="/checkout">Proceed to Checkout</Link>
                </Button>
              </motion.div>

              <Link
                href="/products"
                className="block text-center text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                Continue Shopping
              </Link>
            </div>
          </div>

          {/* Cart items */}
          <div className="lg:col-span-2">
            <div className="divide-y divide-border">
              <AnimatePresence initial={false}>
                {items.map(item => {
                  const imageUrl = toProxiedImageSrc(item.product?.thumbnail_url)
                  return (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -24, height: 0, marginBottom: 0 }}
                      transition={{ duration: 0.22, ease: [0.25, 0.46, 0.45, 0.94] }}
                      className="flex gap-4 py-6 first:pt-0"
                    >
                      {/* Thumbnail */}
                      <Link
                        href={item.product?.handle ? `/products/${item.product.handle}` : "#"}
                        className="h-24 w-24 shrink-0 rounded-xl bg-muted overflow-hidden border border-border/50"
                      >
                        {imageUrl ? (
                          <img src={imageUrl} alt={item.product?.name ?? ""} className="h-full w-full object-cover" />
                        ) : (
                          <div className="h-full w-full flex items-center justify-center">
                            <ShoppingBag className="h-8 w-8 text-muted-foreground/20" />
                          </div>
                        )}
                      </Link>

                      {/* Details */}
                      <div className="flex-1 min-w-0">
                        <Link
                          href={item.product?.handle ? `/products/${item.product.handle}` : "#"}
                          className="text-sm font-medium hover:underline truncate block"
                        >
                          {item.product?.name ?? `Product #${item.product_id}`}
                        </Link>
                        {item.variant && (
                          <p className="text-xs text-muted-foreground mt-0.5">{item.variant.title}</p>
                        )}
                        <div className="mt-1">
                          <PriceDisplay price={item.unit_price} currency={item.currency} size="sm" />
                        </div>

                        <div className="mt-3 flex items-center gap-4">
                          <QuantityControl item={item} size="md" />
                          <motion.button
                            whileTap={{ scale: 0.9 }}
                            onClick={() => handleRemove(item.id)}
                            className="text-xs text-muted-foreground/60 hover:text-destructive transition-colors"
                          >
                            Remove
                          </motion.button>
                        </div>
                      </div>

                      {/* Line total */}
                      <div className="shrink-0 text-right pt-0.5">
                        <PriceDisplay
                          price={item.unit_price * item.quantity}
                          currency={item.currency}
                          size="sm"
                          className="font-semibold"
                        />
                      </div>
                    </motion.div>
                  )
                })}
              </AnimatePresence>
            </div>
          </div>

        </div>
      )}
    </div>
  )
}
