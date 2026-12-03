import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('your-project-id') &&
    !supabaseAnonKey.includes('your-supabase-anon-key')
)

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : null

export async function uploadStaffAvatar(file: File, staffId: string): Promise<string> {
  if (supabase) {
    const ext = file.name.split('.').pop() || 'png'
    const filePath = `${staffId}-${Date.now()}.${ext}`
    const { error } = await supabase.storage
      .from('staff-avatars')
      .upload(filePath, file, { upsert: true })

    if (!error) {
      const { data } = supabase.storage.from('staff-avatars').getPublicUrl(filePath)
      return data.publicUrl
    }
  }

  // Fallback for local demo mode without live Supabase Storage bucket
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(new Error('Failed to read image file'))
    reader.readAsDataURL(file)
  })
}
