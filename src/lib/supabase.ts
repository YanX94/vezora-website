import { createClient, SupabaseClient } from '@supabase/supabase-js'

/*
 * Supabase Schema
 * ---------------
 * Run this SQL in your Supabase SQL editor to set up the required tables:
 *
 * -- profiles table
 * create table profiles (
 *   id uuid references auth.users primary key,
 *   email text,
 *   license_type text default 'free', -- 'free' | 'pro' | 'lifetime'
 *   stripe_customer_id text,
 *   created_at timestamptz default now()
 * );
 *
 * -- Enable Row Level Security
 * alter table profiles enable row level security;
 *
 * -- RLS Policies: users can only read/update their own profile
 * create policy "Users can view own profile"
 *   on profiles for select
 *   using (auth.uid() = id);
 *
 * create policy "Users can update own profile"
 *   on profiles for update
 *   using (auth.uid() = id);
 *
 * create policy "Users can insert own profile"
 *   on profiles for insert
 *   with check (auth.uid() = id);
 *
 * -- Trigger to auto-create profile on signup
 * create or replace function public.handle_new_user()
 * returns trigger as $$
 * begin
 *   insert into public.profiles (id, email, license_type)
 *   values (new.id, new.email, 'free');
 *   return new;
 * end;
 * $$ language plpgsql security definer;
 *
 * create trigger on_auth_user_created
 *   after insert on auth.users
 *   for each row execute procedure public.handle_new_user();
 */

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    'Supabase environment variables are not set. Please create a .env file based on .env.example'
  )
}

// Check localStorage availability
function isLocalStorageAvailable(): boolean {
  try {
    const test = '__storage_test__'
    window.localStorage.setItem(test, test)
    window.localStorage.removeItem(test)
    return true
  } catch (e) {
    console.error('❌ localStorage is not available:', e)
    return false
  }
}

// Clear corrupted auth data
function clearAuthStorage() {
  try {
    const keys = ['sb-auth-token', 'supabase.auth.token']
    keys.forEach(key => {
      window.localStorage.removeItem(key)
      console.log('🧹 Cleared storage key:', key)
    })
  } catch (e) {
    console.error('❌ Failed to clear auth storage:', e)
  }
}

let supabaseInstance: SupabaseClient | null = null

function getSupabaseClient() {
  if (!supabaseInstance) {
    console.log('🔧 Creating Supabase client...', {
      url: supabaseUrl,
      hasKey: !!supabaseAnonKey,
      localStorageAvailable: isLocalStorageAvailable()
    })
    
    // Check if there's already a global instance
    if (typeof window !== 'undefined' && (window as any).__supabase) {
      console.log('♻️ Reusing existing global Supabase instance')
      supabaseInstance = (window as any).__supabase
      return supabaseInstance
    }
    
    supabaseInstance = createClient(
      supabaseUrl || 'https://placeholder.supabase.co',
      supabaseAnonKey || 'placeholder-key',
      {
        auth: {
          persistSession: true,
          autoRefreshToken: false, // DISABLE auto refresh to prevent loops
          detectSessionInUrl: true,
          storage: typeof window !== 'undefined' ? window.localStorage : undefined,
          storageKey: 'sb-oiyymcwiprwhrighvxop-auth-token', // Unique key per project
        },
      }
    )
    
    // Store globally to prevent multiple instances
    if (typeof window !== 'undefined') {
      (window as any).__supabase = supabaseInstance
    }
    
    console.log('✅ Supabase client created')
  }
  return supabaseInstance
}

export const supabase = getSupabaseClient()

// Export utility to clear corrupted auth data
export { clearAuthStorage }

export type LicenseType = 'free' | 'pro' | 'lifetime'

export interface Profile {
  id: string
  email: string
  username: string
  avatar_style: string
  license_type: LicenseType
  stripe_customer_id: string | null
  is_admin: boolean
  created_at: string
}
