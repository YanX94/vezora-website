// @ts-nocheck
// Supabase Edge Function - Deno runtime
import Stripe from 'https://esm.sh/stripe@14.21.0?target=deno'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3'

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') ?? '', {
  apiVersion: '2024-06-20',
  httpClient: Stripe.createFetchHttpClient(),
})

const supabaseUrl = Deno.env.get('SUPABASE_URL')!
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const supabase = createClient(supabaseUrl, supabaseServiceKey)

const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET')

Deno.serve(async (req) => {
  const signature = req.headers.get('stripe-signature')

  if (!signature || !webhookSecret) {
    return new Response('Missing signature or webhook secret', { status: 400 })
  }

  try {
    const body = await req.text()
    const event = stripe.webhooks.constructEvent(body, signature, webhookSecret)

    console.log('Webhook event:', event.type)

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session
        const userId = session.metadata?.userId
        const plan = session.metadata?.plan as 'pro' | 'lifetime'

        if (!userId || !plan) {
          console.error('Missing userId or plan in metadata')
          break
        }

        console.log(`Updating user ${userId} to ${plan}`)

        // Update user license
        const { error } = await supabase
          .from('profiles')
          .update({ 
            license_type: plan,
            stripe_customer_id: session.customer as string,
          })
          .eq('id', userId)

        if (error) {
          console.error('Error updating profile:', error)
          return new Response(JSON.stringify({ error: error.message }), { status: 500 })
        }

        console.log(`Successfully updated user ${userId} to ${plan}`)
        break
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription
        const customerId = subscription.customer as string

        console.log(`Subscription deleted for customer ${customerId}`)

        // Downgrade to free when subscription is cancelled
        const { error } = await supabase
          .from('profiles')
          .update({ license_type: 'free' })
          .eq('stripe_customer_id', customerId)

        if (error) {
          console.error('Error downgrading profile:', error)
          return new Response(JSON.stringify({ error: error.message }), { status: 500 })
        }

        console.log(`Successfully downgraded customer ${customerId} to free`)
        break
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription
        const customerId = subscription.customer as string

        // If subscription is active, ensure user is Pro
        if (subscription.status === 'active') {
          const { error } = await supabase
            .from('profiles')
            .update({ license_type: 'pro' })
            .eq('stripe_customer_id', customerId)

          if (error) {
            console.error('Error updating profile:', error)
          } else {
            console.log(`Reactivated Pro for customer ${customerId}`)
          }
        }
        break
      }

      default:
        console.log(`Unhandled event type: ${event.type}`)
    }

    return new Response(JSON.stringify({ received: true }), {
      headers: { 'Content-Type': 'application/json' },
      status: 200,
    })
  } catch (err: any) {
    console.error('Webhook error:', err.message)
    return new Response(
      JSON.stringify({ error: err.message }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    )
  }
})
