"use client"

import { useState, useEffect, useMemo, useCallback } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"
import { loadStripe, type Stripe, type StripeElementsOptions } from "@stripe/stripe-js"
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { PriceDisplay } from "@/components/store/price-display"
import { AddressForm, type AddressData, emptyAddress } from "@/components/store/checkout/address-form"
import { useCartContext } from "@/components/store/cart-context"
import { useSession } from "@/lib/hooks/use-auth"
import { cartKeys } from "@/lib/hooks/use-cart"
import { toProxiedImageSrc } from "@/lib/image"
import { cn } from "@/lib/utils"
import { Check, Truck, CreditCard, ShoppingBag, AlertCircle } from "lucide-react"
import type { ShippingMethod, ShippingMethodsResponse, CheckoutResponse } from "@/lib/types/account"

// ─── Step indicator ────────────────────────────────────────────────────────────

const DEFAULT_CURRENCY = process.env.NEXT_PUBLIC_DEFAULT_CURRENCY || "USD"

const DIGITAL_STEPS = ["Payment", "Done"]
const PHYSICAL_STEPS = ["Address", "Shipping", "Payment", "Done"]

function CheckoutSteps({ steps, current }: { steps: string[]; current: number }) {
  return (
    <div className="flex items-center w-full mb-8">
      {steps.map((label, idx) => {
        const done = idx < current
        const active = idx === current
        return (
          <div key={idx} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center gap-1">
              <div className={cn(
                "h-7 w-7 rounded-full flex items-center justify-center text-xs font-semibold border-2 transition-colors shrink-0",
                done ? "bg-primary border-primary text-primary-foreground"
                  : active ? "border-primary text-primary bg-background"
                  : "border-border text-muted-foreground bg-background"
              )}>
                {done ? <Check className="h-3.5 w-3.5" /> : idx + 1}
              </div>
              <span className={cn(
                "text-[9px] sm:text-[10px] font-medium text-center leading-tight max-w-[3.5rem]",
                active ? "text-foreground" : "text-muted-foreground"
              )}>
                {label}
              </span>
            </div>
            {idx < steps.length - 1 && (
              <div className={cn("h-px flex-1 mx-1 sm:mx-2 mb-4 transition-colors", done ? "bg-primary" : "bg-border")} />
            )}
          </div>
        )
      })}
    </div>
  )
}

// ─── Order summary panel ───────────────────────────────────────────────────────

function OrderSummary({ discountAmount = 0, shippingAmount = 0, discountCode, onApplyDiscount }: {
  discountAmount?: number
  shippingAmount?: number
  discountCode?: string | null
  onApplyDiscount?: (code: string, amount: number, codeId: number) => void
}) {
  const { cart } = useCartContext()
  const qc = useQueryClient()
  const [codeInput, setCodeInput] = useState("")
  const [codeError, setCodeError] = useState("")
  const [applying, setApplying] = useState(false)
  const items = cart?.items ?? []
  const total = (cart?.subtotal ?? 0) + shippingAmount - discountAmount

  const applyDiscount = async () => {
    if (!codeInput.trim()) return
    setApplying(true)
    setCodeError("")
    try {
      const res = await fetch('/api/bff/cart/discount', {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: codeInput }),
      })
      const data = await res.json()
      if (!res.ok) { setCodeError(data.error || "Invalid code"); return }
      if (data.cart) qc.setQueryData(cartKeys.detail, data.cart)
      onApplyDiscount?.(data.code, data.discountAmount, data.discountCodeId)
      setCodeInput("")
    } catch {
      setCodeError("Could not apply the code")
    } finally {
      setApplying(false)
    }
  }

  return (
    <div className="rounded-xl border border-border overflow-hidden sticky top-24">
      <div className="px-4 py-3 bg-muted/30 border-b border-border">
        <h3 className="text-sm font-semibold">Order Summary</h3>
      </div>
      <div className="divide-y divide-border/40">
        {items.map((item) => {
          const imageUrl = toProxiedImageSrc(item.product?.thumbnail_url)
          return (
            <div key={item.id} className="flex items-center gap-3 px-4 py-3">
              <div className="h-10 w-10 shrink-0 rounded-md bg-muted overflow-hidden">
                {imageUrl ? (
                  <img src={imageUrl} alt={item.product?.name ?? "Product"} className="h-full w-full object-cover" />
                ) : (
                  <div className="h-full w-full flex items-center justify-center">
                    <ShoppingBag className="h-4 w-4 text-muted-foreground/40" />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium truncate">{item.product?.name ?? `Product #${item.product_id}`}</p>
                {item.variant && <p className="text-[10px] text-muted-foreground">{item.variant.title}</p>}
                <p className="text-[10px] text-muted-foreground">Qty: {item.quantity}</p>
              </div>
              <PriceDisplay price={item.unit_price * item.quantity} currency={item.currency} size="sm" />
            </div>
          )
        })}
      </div>
      <div className="px-4 py-3 space-y-2 border-t border-border">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Subtotal</span>
          <span><PriceDisplay price={cart?.subtotal ?? 0} currency={items[0]?.currency ?? DEFAULT_CURRENCY} size="sm" /></span>
        </div>
        {shippingAmount > 0 && (
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Shipping</span>
            <span><PriceDisplay price={shippingAmount} currency={items[0]?.currency ?? DEFAULT_CURRENCY} size="sm" /></span>
          </div>
        )}
        {discountAmount > 0 && (
          <div className="flex justify-between text-xs text-green-600 dark:text-green-400">
            <span>Discount {discountCode && `(${discountCode})`}</span>
            <span>-<PriceDisplay price={discountAmount} currency={items[0]?.currency ?? DEFAULT_CURRENCY} size="sm" /></span>
          </div>
        )}
        <div className="flex justify-between items-baseline pt-1 border-t border-border/60">
          <span className="text-sm font-semibold">Total</span>
          <PriceDisplay price={total} currency={items[0]?.currency ?? DEFAULT_CURRENCY} size="md" className="font-semibold" />
        </div>
      </div>
      {onApplyDiscount && !discountCode && (
        <div className="px-4 pb-4 space-y-1.5">
          <Label className="text-xs text-muted-foreground">Discount code</Label>
          <div className="flex gap-2">
            <Input
              value={codeInput}
              onChange={(e) => { setCodeInput(e.target.value.toUpperCase()); setCodeError("") }}
              placeholder="PROMO20"
              className="h-8 text-xs flex-1"
            />
            <Button size="sm" variant="outline" onClick={applyDiscount} disabled={applying} className="h-8 text-xs cursor-pointer">
              {applying ? "..." : "Apply"}
            </Button>
          </div>
          {codeError && <p className="text-xs text-destructive">{codeError}</p>}
        </div>
      )}
    </div>
  )
}

// ─── Stripe Payment Form ───────────────────────────────────────────────────────
// Uses the deferred PaymentIntent pattern:
//   1. elements.submit() — validates card details client-side (no order created yet)
//   2. onPlaceOrder()    — creates the order in Corvex, returns clientSecret
//   3. stripe.confirmPayment({ elements, clientSecret }) — confirms payment
//
// This guarantees an order is ONLY created after the user has valid payment
// details ready to go, and is immediately followed by payment confirmation.

type PlaceOrderResult = { clientSecret: string | null; free?: boolean; error?: string }

// Stripe returns fairly technical error shapes — map the common ones to copy a
// customer can actually act on. decline_code is the specific bank-issued reason
// (e.g. "insufficient_funds"); code is Stripe's broader error code; type is the
// error category (card_error, validation_error, invalid_request_error, ...).
function getPaymentErrorMessage(error: { type?: string; code?: string; decline_code?: string; message?: string }): string {
  const declineMessages: Record<string, string> = {
    insufficient_funds: "Your card has insufficient funds. Please try another card.",
    lost_card: "This card can't be used for this transaction. Contact your bank or try another card.",
    stolen_card: "This card can't be used for this transaction. Contact your bank or try another card.",
    expired_card: "Your card has expired. Please use another card.",
    incorrect_cvc: "The security code you entered is incorrect.",
    incorrect_number: "The card number you entered is invalid.",
    invalid_cvc: "The security code is invalid.",
    invalid_expiry_month: "Your card's expiration month is invalid.",
    invalid_expiry_year: "Your card's expiration year is invalid.",
    processing_error: "An error occurred while processing your card. Please try again shortly.",
    do_not_honor: "Your bank declined this transaction. Contact your bank or try another card.",
    generic_decline: "Your card was declined. Contact your bank or try another card.",
    fraudulent: "This transaction was declined for security reasons. Please try another card.",
    call_issuer: "Your card was declined. Contact your bank for more information.",
    pickup_card: "This card can't be used for this transaction. Contact your bank or try another card.",
    card_not_supported: "This card doesn't support this type of purchase. Please try another card.",
    currency_not_supported: "This card doesn't support this purchase's currency. Please try another card.",
    withdrawal_count_limit_exceeded: "This card has exceeded its allowed withdrawal limit. Please try another card.",
  }

  if (error.decline_code && declineMessages[error.decline_code]) {
    return declineMessages[error.decline_code]
  }

  const codeMessages: Record<string, string> = {
    card_declined: "Your card was declined. Please try another card or contact your bank.",
    expired_card: declineMessages.expired_card,
    incorrect_cvc: declineMessages.incorrect_cvc,
    incorrect_number: declineMessages.incorrect_number,
    processing_error: declineMessages.processing_error,
    authentication_required: "Your bank requires additional verification for this transaction. Please try again.",
  }

  if (error.code && codeMessages[error.code]) {
    return codeMessages[error.code]
  }

  // card_error / validation_error messages from Stripe are already customer-safe
  if (error.type === "card_error" || error.type === "validation_error") {
    return error.message ?? "Please review your payment details and try again."
  }

  // invalid_request_error, api_error, etc. are technical/config issues — don't surface raw text
  return "Payment could not be completed. Please try again, or contact support if the problem continues."
}

function StripePaymentForm({
  onSuccess,
  onBack,
  onPlaceOrder,
  isFreeOrder,
}: {
  onSuccess: () => void
  onBack: () => void
  onPlaceOrder: () => Promise<PlaceOrderResult>
  isFreeOrder: boolean
}) {
  const stripe = useStripe()
  const elements = useElements()
  const [error, setError] = useState("")
  const [processing, setProcessing] = useState(false)

  // Free order — no card details needed, just confirm with the backend
  if (isFreeOrder) {
    const handleFreeConfirm = async () => {
      setProcessing(true)
      setError("")
      try {
        const { error: orderError, free } = await onPlaceOrder()
        if (orderError) { setError(orderError); return }
        if (free) onSuccess()
      } catch (e) {
        setError(e instanceof Error ? e.message : "Something went wrong")
      } finally {
        setProcessing(false)
      }
    }
    return (
      <div className="space-y-5">
        <p className="text-sm text-muted-foreground">This order is fully covered by your discount — no payment needed.</p>
        {error && <p className="text-sm text-destructive flex items-center gap-1.5"><AlertCircle className="h-4 w-4 shrink-0" />{error}</p>}
        <div className="flex items-center justify-between pt-2">
          <Button variant="ghost" onClick={onBack} disabled={processing} className="cursor-pointer">Back</Button>
          <Button onClick={handleFreeConfirm} disabled={processing} className="min-w-[140px] cursor-pointer">
            {processing ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                Placing order...
              </span>
            ) : "Place Order — Free"}
          </Button>
        </div>
      </div>
    )
  }

  // Stripe failed to initialise (invalid publishable key, CDN block, etc.)
  if (!stripe) {
    return (
      <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-5 flex items-start gap-3">
        <AlertCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-semibold text-destructive">Payment system unavailable</p>
          <p className="text-xs text-muted-foreground mt-1">
            The payment processor failed to load. Please reload the page and try again, or contact support.
          </p>
          <Button variant="ghost" size="sm" onClick={onBack} className="mt-3 h-7 text-xs cursor-pointer">
            → Back
          </Button>
        </div>
      </div>
    )
  }

  const handleSubmit = async () => {
    if (!stripe || !elements) return
    setError("")
    setProcessing(true)

    try {
      // Step 1: Validate card details — no order created yet
      const { error: submitError } = await elements.submit()
      if (submitError) {
        setError(getPaymentErrorMessage(submitError))
        return
      }

      // Step 2: Create the order; receive PaymentIntent clientSecret from Corvex
      const { clientSecret, free, error: orderError } = await onPlaceOrder()
      if (orderError) {
        setError(orderError)
        return
      }

      // Free order handled by Corvex (100% discount applied server-side)
      if (free) {
        onSuccess()
        return
      }

      if (!clientSecret) {
        setError("Could not set up payment. Please try again.")
        return
      }

      // Step 3: Confirm payment — order already exists, payment happens atomically.
      // return_url is required by Stripe whenever automatic payment methods are
      // enabled, even with redirect: "if_required" — it's only actually used for
      // payment methods that mandate an off-site redirect (e.g. iDEAL); card
      // payments resolve inline and never navigate away.
      const { error: confirmError, paymentIntent } = await stripe.confirmPayment({
        elements,
        clientSecret,
        redirect: "if_required",
        confirmParams: {
          return_url: window.location.href,
        },
      })

      if (confirmError) {
        setError(getPaymentErrorMessage(confirmError))
      } else if (paymentIntent?.status === "succeeded") {
        onSuccess()
      } else {
        setError("Could not confirm payment. Please try again.")
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Payment failed. Please try again.")
    } finally {
      setProcessing(false)
    }
  }

  return (
    <div className="space-y-5">
      <PaymentElement />
      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2.5 text-sm text-destructive">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          {error}
        </div>
      )}
      <div className="flex items-center justify-between pt-2">
        <Button variant="ghost" onClick={onBack} disabled={processing} className="cursor-pointer">Back</Button>
        <Button
          onClick={handleSubmit}
          disabled={processing || !stripe}
          className="min-w-[140px] cursor-pointer"
        >
          {processing ? (
            <span className="flex items-center gap-2">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              Processing...
            </span>
          ) : "Place Order"}
        </Button>
      </div>
    </div>
  )
}

// ─── Main checkout page ────────────────────────────────────────────────────────

export default function CheckoutPage() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { cart, isLoading } = useCartContext()
  const { data: session, isLoading: sessionLoading } = useSession()

  const authChecking = sessionLoading || !session?.member

  // Address state
  const [address, setAddress] = useState<AddressData>(emptyAddress)
  const [saveAddress, setSaveAddress] = useState(false)
  const [addressErrors, setAddressErrors] = useState<Record<string, string>>({})

  // Shipping state
  const [shippingMethods, setShippingMethods] = useState<ShippingMethod[]>([])
  const [selectedMethodId, setSelectedMethodId] = useState<number | null>(null)

  // Discount state
  const [discountCodeId, setDiscountCodeId] = useState<number | null>(null)
  const [discountCode, setDiscountCode] = useState<string | null>(null)
  const [discountAmount, setDiscountAmount] = useState(0)

  // Order state (set after successful order creation)
  const [orderId, setOrderId] = useState<number | null>(null)
  const [orderNumber, setOrderNumber] = useState<string | null>(null)

  // Stripe — initialised once, no clientSecret needed upfront (deferred intent)
  const [stripePromise] = useState<Promise<Stripe | null> | null>(() => {
    if (typeof window === "undefined") return null
    const key = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
    return key ? loadStripe(key) : null
  })

  const items = cart?.items ?? []
  const isEmpty = items.length === 0
  const hasPhysical = items.some((i) => Boolean((i.product as { requires_shipping?: boolean } | undefined)?.requires_shipping))
  const steps = hasPhysical ? PHYSICAL_STEPS : DIGITAL_STEPS

  const [stepKey, setStepKey] = useState<"address" | "shipping" | "payment" | "done">("payment")
  const stepMap = hasPhysical
    ? { address: 0, shipping: 1, payment: 2, done: 3 }
    : { payment: 0, done: 1 }
  const currentStepIdx = (stepMap as Record<string, number>)[stepKey] ?? 0

  const [stepInitialized, setStepInitialized] = useState(false)
  if (!isLoading && !stepInitialized) {
    setStepInitialized(true)
    setStepKey(hasPhysical ? "address" : "payment")
  }

  const shippingAmount = useMemo(() => {
    if (!selectedMethodId) return 0
    const method = shippingMethods.find((m) => m.id === selectedMethodId)
    if (!method) return 0
    if (method.free_above !== null && (cart?.subtotal ?? 0) >= method.free_above) return 0
    return method.price
  }, [selectedMethodId, shippingMethods, cart?.subtotal])

  // Compute order total for Stripe Elements initialisation
  const totalCents = useMemo(() => {
    const raw = (cart?.subtotal ?? 0) + shippingAmount - discountAmount
    return Math.max(Math.round(raw * 100), 50) // Stripe minimum: 50 cents
  }, [cart?.subtotal, shippingAmount, discountAmount])

  const isFreeOrder = useMemo(() => {
    return (cart?.subtotal ?? 0) + shippingAmount - discountAmount <= 0
  }, [cart?.subtotal, shippingAmount, discountAmount])

  const currency = useMemo(() => {
    return (items[0]?.currency ?? DEFAULT_CURRENCY).toLowerCase()
  }, [items])

  // Elements options — deferred intent (no clientSecret; Stripe collects card details,
  // payment is confirmed only after the order is successfully created by Corvex)
  const stripeOptions: StripeElementsOptions = useMemo(() => ({
    mode: "payment" as const,
    amount: totalCents,
    currency,
    appearance: { theme: "stripe" as const, variables: { colorPrimary: "hsl(var(--primary))" } },
  }), [totalCents, currency])

  useEffect(() => {
    if (!sessionLoading && !session?.member) {
      router.replace('/login?next=/checkout')
    }
  }, [sessionLoading, session, router])

  useEffect(() => {
    if (hasPhysical) {
      fetch('/api/bff/checkout/shipping-methods')
        .then((r) => r.ok ? r.json() : null)
        .then((d: ShippingMethodsResponse | null) => {
          if (d?.methods?.length) {
            setShippingMethods(d.methods)
            setSelectedMethodId(d.methods[0].id)
          }
        })
        .catch(() => {})
    }
  }, [hasPhysical])

  // ── Validate address ─────────────────────────────────────────────────────────

  const validateAddress = () => {
    const errs: Record<string, string> = {}
    if (!address.address_line1.trim()) errs.address_line1 = "Required"
    if (!address.city.trim()) errs.city = "Required"
    if (!address.postal_code.trim()) errs.postal_code = "Required"
    if (!address.country.trim()) errs.country = "Required"
    setAddressErrors(errs)
    return Object.keys(errs).length === 0
  }

  // ── Create order + return clientSecret to StripePaymentForm ─────────────────
  // Called ONLY from inside StripePaymentForm after card details are validated.
  // This ensures an order is never created without a payment attempt immediately
  // following it.

  const handlePlaceOrder = useCallback(async (): Promise<PlaceOrderResult> => {
    try {
      const res = await fetch('/api/bff/checkout', {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shippingAddress: hasPhysical ? address : null,
          shippingMethodId: hasPhysical ? selectedMethodId : null,
          discountCodeId,
        }),
      })
      const data: CheckoutResponse & { error?: string } = await res.json()
      if (!res.ok) return { clientSecret: null, error: data.error || "Could not complete your purchase. Please try again." }

      setOrderId(data.orderId)
      setOrderNumber(data.orderNumber)

      if (data.free) {
        setStepKey("done")
        queryClient.invalidateQueries({ queryKey: cartKeys.all })
        return { clientSecret: null, free: true }
      }

      return { clientSecret: data.clientSecret ?? null }
    } catch (e) {
      return { clientSecret: null, error: e instanceof Error ? e.message : "Could not complete your purchase. Please try again." }
    }
  }, [address, hasPhysical, selectedMethodId, discountCodeId, queryClient])

  const handlePaymentSuccess = useCallback(() => {
    setStepKey("done")
    queryClient.invalidateQueries({ queryKey: cartKeys.all })
  }, [queryClient])

  // ── Render guards ────────────────────────────────────────────────────────────

  if (isLoading || authChecking) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 flex items-center justify-center">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    )
  }

  if (isEmpty && stepKey !== "done") {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-xl font-semibold">Your cart is empty</h1>
        <Button variant="outline" asChild className="cursor-pointer">
          <Link href="/products">Browse Products</Link>
        </Button>
      </div>
    )
  }

  // ── Step content ─────────────────────────────────────────────────────────────

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
        <Link href="/" className="hover:text-foreground">Home</Link>
        <span>/</span>
        <Link href="/cart" className="hover:text-foreground">Cart</Link>
        <span>/</span>
        <span className="text-foreground">Checkout</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-8 items-start">
        {/* Left: Steps */}
        <div className="lg:order-first order-last">
          <h1 className="text-2xl font-bold mb-6">Checkout</h1>
          <CheckoutSteps steps={steps} current={currentStepIdx} />

          {/* Address step */}
          {stepKey === "address" && (
            <div className="space-y-5">
              <h2 className="text-base font-semibold flex items-center gap-2">
                <Truck className="h-4 w-4 text-muted-foreground" />
                Shipping Address
              </h2>
              <AddressForm data={address} onChange={(d) => setAddress((prev) => ({ ...prev, ...d }))} errors={addressErrors} />
              <div className="flex items-center gap-2">
                <input type="checkbox" id="save-addr" checked={saveAddress} onChange={(e) => setSaveAddress(e.target.checked)} className="h-4 w-4 accent-primary cursor-pointer" />
                <label htmlFor="save-addr" className="text-sm text-muted-foreground cursor-pointer">Save this address for future orders</label>
              </div>
              <div className="flex justify-between pt-2">
                <Button variant="ghost" onClick={() => router.push('/cart')} className="cursor-pointer">Back to Cart</Button>
                <Button
                  onClick={() => { if (validateAddress()) setStepKey("shipping") }}
                  className="cursor-pointer"
                >
                  Continue to Shipping
                </Button>
              </div>
            </div>
          )}

          {/* Shipping step */}
          {stepKey === "shipping" && (
            <div className="space-y-5">
              <h2 className="text-base font-semibold flex items-center gap-2">
                <Truck className="h-4 w-4 text-muted-foreground" />
                Shipping Method
              </h2>
              {shippingMethods.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border/60 py-8 text-center">
                  <p className="text-sm text-muted-foreground">No shipping methods available.</p>
                  <p className="text-xs text-muted-foreground/60 mt-1">Contact the store for shipping options.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {shippingMethods.map((method) => {
                    const isFree = method.free_above !== null && (cart?.subtotal ?? 0) >= method.free_above
                    const price = isFree ? 0 : method.price
                    return (
                      <label
                        key={method.id}
                        className={cn(
                          "flex items-center gap-3 rounded-xl border-2 px-4 py-3 cursor-pointer transition-colors",
                          selectedMethodId === method.id ? "border-primary bg-primary/5" : "border-border hover:border-muted-foreground/40"
                        )}
                      >
                        <input type="radio" checked={selectedMethodId === method.id} onChange={() => setSelectedMethodId(method.id)} className="accent-primary h-4 w-4 cursor-pointer" />
                        <div className="flex-1">
                          <p className="text-sm font-medium">{method.name}</p>
                          {method.description && <p className="text-xs text-muted-foreground">{method.description}</p>}
                          {(method.min_delivery_days || method.max_delivery_days) && (
                            <p className="text-xs text-muted-foreground">
                              {method.min_delivery_days}–{method.max_delivery_days} business days
                            </p>
                          )}
                        </div>
                        <span className="text-sm font-semibold">
                          {isFree ? <span className="text-green-600 dark:text-green-400">Free</span> : `${price.toFixed(2)} ₺`}
                        </span>
                      </label>
                    )
                  })}
                </div>
              )}
              <div className="flex justify-between pt-2">
                <Button variant="ghost" onClick={() => setStepKey("address")} className="cursor-pointer">Back</Button>
                {/* Navigate to payment step — order is NOT created yet */}
                <Button
                  onClick={() => setStepKey("payment")}
                  disabled={!selectedMethodId}
                  className="cursor-pointer"
                >
                  Continue to Payment
                </Button>
              </div>
            </div>
          )}

          {/* Payment step — Stripe Elements (deferred intent) */}
          {stepKey === "payment" && (
            <div className="space-y-5">
              <h2 className="text-base font-semibold flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-muted-foreground" />
                Payment
              </h2>

              {!stripePromise ? (
                <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-5 flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-destructive">Payment system not configured</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      A Stripe publishable key is required. Please set{" "}
                      <code className="font-mono">NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY</code> in the runtime environment.
                    </p>
                  </div>
                </div>
              ) : (
                <Elements stripe={stripePromise} options={stripeOptions}>
                  <StripePaymentForm
                    isFreeOrder={isFreeOrder}
                    onSuccess={handlePaymentSuccess}
                    onBack={() => {
                      if (hasPhysical) setStepKey("shipping")
                      else router.push('/cart')
                    }}
                    onPlaceOrder={handlePlaceOrder}
                  />
                </Elements>
              )}
            </div>
          )}

          {/* Done / confirmation */}
          {stepKey === "done" && (
            <div className="text-center space-y-6 py-8">
              <div className="h-16 w-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto">
                <Check className="h-8 w-8 text-green-600 dark:text-green-400" />
              </div>
              <div className="space-y-1">
                <h2 className="text-xl font-bold">Order confirmed!</h2>
                {orderNumber && (
                  <p className="text-muted-foreground text-sm">
                    Order <span className="font-semibold text-foreground">{orderNumber}</span> has been placed.
                  </p>
                )}
                <p className="text-sm text-muted-foreground">A confirmation email will arrive shortly.</p>
              </div>
              <div className="flex items-center justify-center gap-3">
                {orderId && (
                  <Button variant="outline" asChild className="cursor-pointer">
                    <Link href={`/account/orders/${orderId}`}>View Order</Link>
                  </Button>
                )}
                <Button asChild className="cursor-pointer">
                  <Link href="/products">Continue Shopping</Link>
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Right: Order summary — shown first on mobile */}
        {stepKey !== "done" && (
          <div className="order-first lg:order-last">
            <OrderSummary
              discountAmount={discountAmount}
              shippingAmount={shippingAmount}
              discountCode={discountCode}
              onApplyDiscount={stepKey !== "payment" ? (code, amount, codeId) => {
                setDiscountCode(code)
                setDiscountAmount(amount)
                setDiscountCodeId(codeId)
              } : undefined}
            />
          </div>
        )}
      </div>
    </div>
  )
}
