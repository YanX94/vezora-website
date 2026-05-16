import React, { createContext, useEffect, useState, useCallback, useRef } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import type { LicenseType, Profile } from '../lib/supabase'

interface AuthContextValue {
  user: User | null
  session: Session | null
  profile: Profile | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string, metadata?: { username: string; avatar_style: string }) => Promise<void>
  signOut: () => Promise<void>
  refreshProfile: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue>({
  user: null,
  session: null,
  profile: null,
  loading: true,
  signIn: async () => {},
  signUp: async () => {},
  signOut: async () => {},
  refreshProfile: async () => {},
})

interface AuthProviderProps {
  children: React.ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const initialized = useRef(false)

  const fetchProfile = async (userId: string, userEmail?: string): Promise<Profile | null> => {
    try {
      console.log('📥 Fetching profile for:', userId)
      
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle()
      
      if (error) {
        console.error('❌ Profile fetch error:', error)
        return null
      }

      if (data) {
        console.log('✅ Profile loaded:', data)
        return data as Profile
      }

      // Create profile if it doesn't exist
      console.log('📝 Creating profile...')
      const defaultUsername = userEmail 
        ? userEmail.split('@')[0].replace(/[^a-zA-Z0-9]/g, '') + '_' + userId.substring(0, 4)
        : 'user_' + userId.substring(0, 4)
      
      const { data: newProfile, error: insertError } = await supabase
        .from('profiles')
        .insert({
          id: userId,
          email: userEmail || '',
          username: defaultUsername,
          avatar_style: 'avataaars',
          license_type: 'free',
          is_admin: userEmail === 'yannoel94@gmail.com'
        })
        .select()
        .single()
      
      if (insertError) {
        console.error('❌ Failed to create profile:', insertError)
        return null
      }
      
      console.log('✅ Profile created:', newProfile)
      return newProfile as Profile
    } catch (err) {
      console.error('❌ Unexpected error:', err)
      return null
    }
  }

  const loadSession = async () => {
    try {
      console.log('🔐 Loading session...')
      const { data: { session: currentSession }, error } = await supabase.auth.getSession()
      
      if (error) {
        console.error('❌ Session error:', error)
        setSession(null)
        setUser(null)
        setProfile(null)
        return
      }

      setSession(currentSession)
      setUser(currentSession?.user ?? null)
      
      if (currentSession?.user) {
        const profileData = await fetchProfile(currentSession.user.id, currentSession.user.email)
        setProfile(profileData)
      } else {
        setProfile(null)
      }
    } catch (err) {
      console.error('❌ Load session error:', err)
      setSession(null)
      setUser(null)
      setProfile(null)
    }
  }

  useEffect(() => {
    if (initialized.current) return
    initialized.current = true

    const init = async () => {
      await loadSession()
      setLoading(false)
      console.log('✅ Auth initialized')
    }

    init()
  }, [])

  const refreshProfile = useCallback(async () => {
    if (user) {
      const profileData = await fetchProfile(user.id, user.email)
      setProfile(profileData)
    }
  }, [user])

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    await loadSession()
  }

  const signUp = async (email: string, password: string, metadata?: { username: string; avatar_style: string }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/dashboard`,
        data: metadata,
      },
    })
    
    if (error) throw error
    
    if (data.user && metadata) {
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          username: metadata.username,
          avatar_style: metadata.avatar_style,
        })
        .eq('id', data.user.id)
      
      if (profileError) {
        console.error('Failed to update profile:', profileError)
        throw new Error(profileError.message)
      }
    }
    
    await loadSession()
  }

  const signOut = async () => {
    console.log('🚪 Signing out...')
    try {
      await supabase.auth.signOut()
    } catch (err) {
      console.warn('⚠️ Sign out error:', err)
    } finally {
      setProfile(null)
      setUser(null)
      setSession(null)
      localStorage.clear()
      console.log('🧹 Signed out')
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        loading,
        signIn,
        signUp,
        signOut,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
