import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://rrieputwlxsjeejhxlly.supabase.co'
const SUPABASE_ANON_KEY = 'sb_publishable_bHMtpSonEqS2WVfnDvM3vA_XlfFfq3i'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
