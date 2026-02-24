import { isSupabaseConfigured, supabase } from './supabaseClient.js'

const requireSupabase = () => {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.')
  }
}

const invokeCommunityFunction = async (payload) => {
  requireSupabase()

  const { data, error } = await supabase.functions.invoke('public-community-submit', {
    body: payload,
  })

  if (error) {
    throw error
  }

  if (data?.error) {
    throw new Error(data.error)
  }

  return data
}

export async function submitProgramSuggestion({
  programName,
  brandName,
  programUrl,
  networkName,
  categoryName,
  contactEmail,
  notes,
  sourcePath,
  recaptchaToken,
}) {
  const payload = {
    program_name: programName.trim(),
    brand_name: brandName.trim() || null,
    program_url: programUrl.trim() || null,
    network_name: networkName.trim() || null,
    category_name: categoryName.trim() || null,
    contact_email: contactEmail.trim().toLowerCase() || null,
    notes: notes.trim() || null,
    source_path: sourcePath || null,
  }

  await invokeCommunityFunction({
    action: 'program_suggestion',
    recaptchaToken,
    payload,
  })
}

export async function subscribeToNewsletter({ email, frequency, sourcePath, recaptchaToken }) {
  const payload = {
    email: email.trim().toLowerCase(),
    frequency,
    source_path: sourcePath || null,
  }

  return invokeCommunityFunction({
    action: 'newsletter_signup',
    recaptchaToken,
    payload,
  })
}
