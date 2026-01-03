import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// Lazy-loaded admin client to avoid build-time errors when env vars are not set
let _supabaseAdmin: SupabaseClient | null = null

export function getSupabaseAdmin(): SupabaseClient {
  if (!_supabaseAdmin) {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error('Missing Supabase environment variables')
    }

    _supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)
  }
  return _supabaseAdmin
}

// For backwards compatibility - but prefer getSupabaseAdmin()
export const supabaseAdmin = {
  get from() {
    return getSupabaseAdmin().from.bind(getSupabaseAdmin())
  },
  get auth() {
    return getSupabaseAdmin().auth
  },
  get storage() {
    return getSupabaseAdmin().storage
  },
  get rpc() {
    return getSupabaseAdmin().rpc.bind(getSupabaseAdmin())
  },
}
