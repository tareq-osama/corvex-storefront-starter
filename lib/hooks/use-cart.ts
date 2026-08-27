import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import type { Cart } from '@/lib/types/store'

export const cartKeys = {
  all: ['cart'] as const,
  detail: ['cart', 'detail'] as const,
}

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init)
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data.error || `Request failed: ${res.status}`)
  }
  return res.json()
}

/** Recalculate cart totals after a local items change */
export function applyCartTotals(cart: Cart): Cart {
  const subtotal = cart.items.reduce((s, i) => s + i.unit_price * i.quantity, 0)
  const item_count = cart.items.reduce((s, i) => s + i.quantity, 0)
  const total = Math.max(0, subtotal - cart.discount_amount)
  return { ...cart, subtotal, total, item_count }
}

export function useCart() {
  return useQuery({
    queryKey: cartKeys.detail,
    queryFn: () => fetchJson<{ cart: Cart }>('/api/bff/cart').then(r => r.cart),
    staleTime: 30 * 1000,
    retry: 1,
  })
}

export function useAddToCart() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (params: { productId: number; variantId?: number | null; quantity?: number }) =>
      fetchJson<{ cart: Cart }>('/api/bff/cart/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      }).then(r => r.cart),
    onSuccess: (cart) => { queryClient.setQueryData(cartKeys.detail, cart) },
    onError: () => { queryClient.invalidateQueries({ queryKey: cartKeys.detail }) },
  })
}

export function useUpdateCartItem() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (params: { itemId: number; quantity: number }) =>
      fetchJson<{ cart: Cart }>(`/api/bff/cart/items/${params.itemId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity: params.quantity }),
      }).then(r => r.cart),
    // No onMutate — optimistic patch is done synchronously in the component
    onSuccess: (cart) => { queryClient.setQueryData(cartKeys.detail, cart) },
    onError: () => {
      toast.error('Failed to update quantity')
      queryClient.invalidateQueries({ queryKey: cartKeys.detail })
    },
  })
}

export function useRemoveCartItem() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (itemId: number) =>
      fetchJson<{ cart: Cart }>(`/api/bff/cart/items/${itemId}`, {
        method: 'DELETE',
      }).then(r => r.cart),
    onSuccess: (cart) => { queryClient.setQueryData(cartKeys.detail, cart) },
    onError: () => {
      toast.error('Failed to remove item')
      queryClient.invalidateQueries({ queryKey: cartKeys.detail })
    },
  })
}
