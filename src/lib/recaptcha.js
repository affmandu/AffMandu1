export const RECAPTCHA_SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY?.trim() || ''

const RECAPTCHA_SCRIPT_ID = 'google-recaptcha-api'
const getRecaptchaScriptSrc = () =>
  RECAPTCHA_SITE_KEY
    ? `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(RECAPTCHA_SITE_KEY)}`
    : 'https://www.google.com/recaptcha/api.js'

let scriptLoadPromise = null

export function isRecaptchaConfigured() {
  return Boolean(RECAPTCHA_SITE_KEY)
}

export function loadRecaptchaScript() {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.resolve(null)
  }

  if (window.grecaptcha?.execute) {
    return Promise.resolve(window.grecaptcha)
  }

  if (scriptLoadPromise) {
    return scriptLoadPromise
  }

  scriptLoadPromise = new Promise((resolve, reject) => {
    const existing = document.getElementById(RECAPTCHA_SCRIPT_ID)

    if (existing) {
      existing.addEventListener('load', () => resolve(window.grecaptcha), { once: true })
      existing.addEventListener('error', () => reject(new Error('Failed to load reCAPTCHA script.')), {
        once: true,
      })
      return
    }

    const script = document.createElement('script')
    script.id = RECAPTCHA_SCRIPT_ID
    script.src = getRecaptchaScriptSrc()
    script.async = true
    script.defer = true
    script.onload = () => resolve(window.grecaptcha)
    script.onerror = () => reject(new Error('Failed to load reCAPTCHA script.'))
    document.head.appendChild(script)
  })

  return scriptLoadPromise
}

export async function executeRecaptcha(action) {
  if (!isRecaptchaConfigured()) {
    throw new Error('reCAPTCHA is not configured yet.')
  }

  const grecaptcha = await loadRecaptchaScript()

  if (!grecaptcha?.ready || !grecaptcha?.execute) {
    throw new Error('reCAPTCHA failed to initialize.')
  }

  return new Promise((resolve, reject) => {
    grecaptcha.ready(async () => {
      try {
        const token = await grecaptcha.execute(RECAPTCHA_SITE_KEY, { action })
        if (!token) {
          reject(new Error('reCAPTCHA verification failed. Please try again.'))
          return
        }
        resolve(token)
      } catch (error) {
        reject(error instanceof Error ? error : new Error('Unable to verify reCAPTCHA.'))
      }
    })
  })
}
