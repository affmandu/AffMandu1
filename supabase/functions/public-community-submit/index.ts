import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const json = (status, body) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json',
    },
  })

const clampString = (value, max) => {
  const normalized = String(value ?? '').trim()
  return normalized ? normalized.slice(0, max) : null
}

const normalizeEmail = (value) => {
  const normalized = String(value ?? '').trim().toLowerCase()
  return normalized || null
}

const isHttpUrl = (value) => {
  if (!value) return true
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

async function verifyRecaptcha(token: string, expectedAction?: string) {
  const secret = Deno.env.get('RECAPTCHA_SECRET_KEY')?.trim()
  const minScoreRaw = Deno.env.get('RECAPTCHA_MIN_SCORE')?.trim()
  const minScore = Number.isFinite(Number(minScoreRaw)) ? Number(minScoreRaw) : 0.5
  if (!secret) {
    throw new Error('RECAPTCHA_SECRET_KEY is not configured.')
  }

  const formData = new URLSearchParams()
  formData.set('secret', secret)
  formData.set('response', token)

  const response = await fetch('https://www.google.com/recaptcha/api/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: formData.toString(),
  })

  if (!response.ok) {
    throw new Error('Unable to verify reCAPTCHA.')
  }

  const data = await response.json()

  if (!data?.success) {
    return { ok: false, reason: 'unsuccessful', details: data }
  }

  // v3 returns action + score; v2 checkbox does not. This enforces v3 when those fields exist.
  if (expectedAction && typeof data.action === 'string' && data.action !== expectedAction) {
    return { ok: false, reason: 'action_mismatch', details: data }
  }

  if (typeof data.score === 'number' && data.score < minScore) {
    return { ok: false, reason: 'low_score', details: data }
  }

  return { ok: true, details: data }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  if (req.method !== 'POST') {
    return json(405, { error: 'Method not allowed.' })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

    if (!supabaseUrl || !serviceRoleKey) {
      return json(500, { error: 'Supabase function environment is not configured.' })
    }

    const body = await req.json().catch(() => null)
    const action = String(body?.action || '')
    const recaptchaToken = String(body?.recaptchaToken || '').trim()
    const payload = body?.payload || {}

    if (!recaptchaToken) {
      return json(400, { error: 'Missing reCAPTCHA token.' })
    }

    const recaptchaCheck = await verifyRecaptcha(recaptchaToken, action)
    if (!recaptchaCheck.ok) {
      return json(400, { error: 'reCAPTCHA verification failed. Please try again.' })
    }

    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })

    if (action === 'program_suggestion') {
      const programName = clampString(payload.program_name, 180)
      const programUrl = clampString(payload.program_url, 2048)
      const contactEmail = normalizeEmail(payload.contact_email)

      if (!programName) {
        return json(400, { error: 'Program name is required.' })
      }

      if (programUrl && !isHttpUrl(programUrl)) {
        return json(400, { error: 'Program URL must be a valid http(s) URL.' })
      }

      const { error } = await admin.from('program_suggestions').insert({
        program_name: programName,
        brand_name: clampString(payload.brand_name, 120),
        program_url: programUrl,
        network_name: clampString(payload.network_name, 120),
        category_name: clampString(payload.category_name, 120),
        contact_email: contactEmail?.slice(0, 320) || null,
        notes: clampString(payload.notes, 2000),
        source_path: clampString(payload.source_path, 512),
      })

      if (error) {
        return json(400, { error: error.message })
      }

      return json(200, { ok: true })
    }

    if (action === 'newsletter_signup') {
      const email = normalizeEmail(payload.email)
      const frequency = String(payload.frequency || '').trim()

      if (!email) {
        return json(400, { error: 'Email is required.' })
      }

      if (!['weekly', 'monthly'].includes(frequency)) {
        return json(400, { error: 'Invalid newsletter frequency.' })
      }

      const { error } = await admin.from('newsletter_signups').insert({
        email: email.slice(0, 320),
        frequency,
        source_path: clampString(payload.source_path, 512),
      })

      if (error?.code === '23505') {
        return json(200, { ok: true, status: 'already_subscribed' })
      }

      if (error) {
        return json(400, { error: error.message })
      }

      return json(200, { ok: true })
    }

    return json(400, { error: 'Unsupported action.' })
  } catch (error) {
    return json(500, { error: error instanceof Error ? error.message : 'Unexpected error.' })
  }
})
