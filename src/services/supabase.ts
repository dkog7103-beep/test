import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

/** .env.local 이 아직 준비되지 않았을 수 있으므로 설정 여부를 따로 알려준다. */
export const isSupabaseConfigured = Boolean(url && anonKey)

/** 설정이 없으면 null 이다. 사용하는 쪽에서 반드시 확인할 것. */
export const supabase =
  url && anonKey
    ? createClient(url, anonKey, {
        // 로그인 기능이 없는 서비스라 세션을 저장할 필요가 없다. (협업 규칙 2번)
        auth: { persistSession: false, autoRefreshToken: false },
      })
    : null
