import { supabase } from './supabase'

// Price IDs from env
export const PRICE_PRO_MONTHLY =
  (import.meta.env.VITE_STRIPE_PRO_PRICE_ID as string) || ''

export const PRICE_LIFETIME =
  (import.meta.env.VITE_STRIPE_LIFETIME_PRICE_ID as string) || ''

/**
 * Create a Stripe Checkout session via Supabase Edge Function
 * and redirect the user to the Stripe-hosted checkout page.
 */
async function createCheckoutSession(
  priceId: string,
  mode: 'subscription' | 'payment',
  userEmail?: string,
  userId?: string
) {
  console.log('🔵 Calling Edge Function with:', { priceId, mode, userEmail, userId })

  // Get the Supabase URL and anon key for direct fetch
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string

  const response = await fetch(
    `${supabaseUrl}/functions/v1/create-checkout-session`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${supabaseAnonKey}`,
        'apikey': supabaseAnonKey,
      },
      body: JSON.stringify({ priceId, mode, userEmail, userId }),
    }
  )

  const text = await response.text()
  console.log('🟢 Raw response:', response.status, text)

  if (!response.ok) {
    throw new Error(`Edge Function failed (${response.status}): ${text}`)
  }

  const data = JSON.parse(text)
  if (!data?.url) throw new Error('No checkout URL returned')

  window.location.href = data.url
}

export async function checkoutSubscription(priceId: string, userEmail?: string, userId?: string) {
  return createCheckoutSession(priceId, 'subscription', userEmail, userId)
}

export async function checkoutOneTime(priceId: string, userEmail?: string, userId?: string) {
  return createCheckoutSession(priceId, 'payment', userEmail, userId)
}
