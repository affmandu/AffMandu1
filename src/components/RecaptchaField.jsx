import { useEffect, useRef, useState } from 'react'
import { RECAPTCHA_SITE_KEY, isRecaptchaConfigured, loadRecaptchaScript } from '../lib/recaptcha.js'

function RecaptchaField({ token, onTokenChange, resetTrigger = 0, label = 'Security check' }) {
  const containerRef = useRef(null)
  const widgetIdRef = useRef(null)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let cancelled = false

    if (!isRecaptchaConfigured()) {
      setLoadError('reCAPTCHA is not configured yet.')
      return () => {}
    }

    const mountWidget = async () => {
      try {
        setLoadError('')
        const grecaptcha = await loadRecaptchaScript()

        if (cancelled || !containerRef.current || !grecaptcha?.render) {
          return
        }

        if (widgetIdRef.current !== null) {
          return
        }

        widgetIdRef.current = grecaptcha.render(containerRef.current, {
          sitekey: RECAPTCHA_SITE_KEY,
          callback: (nextToken) => onTokenChange(nextToken || ''),
          'expired-callback': () => onTokenChange(''),
          'error-callback': () => onTokenChange(''),
          theme:
            typeof document !== 'undefined' &&
            document.documentElement.dataset.theme &&
            document.documentElement.dataset.theme === 'dark'
              ? 'dark'
              : 'light',
        })
      } catch (error) {
        if (!cancelled) {
          setLoadError(error?.message || 'Unable to load reCAPTCHA.')
        }
      }
    }

    mountWidget()

    return () => {
      cancelled = true
    }
  }, [onTokenChange])

  useEffect(() => {
    if (widgetIdRef.current === null || typeof window === 'undefined' || !window.grecaptcha?.reset) {
      return
    }

    window.grecaptcha.reset(widgetIdRef.current)
    if (token) {
      onTokenChange('')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetTrigger])

  return (
    <div className="public-form-field public-form-field-full">
      <label>{label}</label>
      <div className="recaptcha-shell">
        <div ref={containerRef} />
      </div>
      {loadError ? <p className="public-form-status public-form-status-error">{loadError}</p> : null}
    </div>
  )
}

export default RecaptchaField
