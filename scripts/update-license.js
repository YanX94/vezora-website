// Script pour mettre à jour manuellement une licence utilisateur
// Usage: node scripts/update-license.js <email> <license_type>
// Exemple: node scripts/update-license.js yannoel94@gmail.com pro

import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://oiyymcwiprwhrighvxop.supabase.co'
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9peXltY3dpcHJ3aHJpZ2h2eG9wIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODcxMDg2OSwiZXhwIjoyMDk0Mjg2ODY5fQ.YOUR_SERVICE_ROLE_KEY_HERE'

const supabase = createClient(supabaseUrl, supabaseServiceKey)

const email = process.argv[2]
const licenseType = process.argv[3]

if (!email || !licenseType) {
  console.error('Usage: node scripts/update-license.js <email> <license_type>')
  console.error('Example: node scripts/update-license.js user@example.com pro')
  console.error('License types: free, pro, lifetime')
  process.exit(1)
}

if (!['free', 'pro', 'lifetime'].includes(licenseType)) {
  console.error('Invalid license type. Must be: free, pro, or lifetime')
  process.exit(1)
}

async function updateLicense() {
  console.log(`Updating license for ${email} to ${licenseType}...`)

  // First, check if profile exists
  const { data: profile, error: fetchError } = await supabase
    .from('profiles')
    .select('*')
    .eq('email', email)
    .single()

  if (fetchError) {
    console.error('Error fetching profile:', fetchError.message)
    process.exit(1)
  }

  if (!profile) {
    console.error(`No profile found for email: ${email}`)
    process.exit(1)
  }

  console.log('Current profile:', profile)

  // Update license
  const { data, error } = await supabase
    .from('profiles')
    .update({ license_type: licenseType })
    .eq('email', email)
    .select()

  if (error) {
    console.error('Error updating license:', error.message)
    process.exit(1)
  }

  console.log('✅ License updated successfully!')
  console.log('New profile:', data[0])
  console.log('\nPlease refresh your website and desktop app to see the changes.')
}

updateLicense()
