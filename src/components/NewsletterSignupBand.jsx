import { useState } from 'react'
import { ArrowRight, Mail } from 'lucide-react'
import { subscribeToNewsletter } from '../lib/communityForms.js'
import { executeRecaptcha, isRecaptchaConfigured } from '../lib/recaptcha.js'

function NewsletterSignupBand() {
  const [email, setEmail] = useState('')
  const [frequency, setFrequency] = useState('weekly')
  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState({ tone: '', message: '' })

  const handleSubmit = async (event) => {
    event.preventDefault()

    const trimmedEmail = email.trim().toLowerCase()

    if (!trimmedEmail) {
      setStatus({ tone: 'error', message: 'Enter your email address.' })
      return
    }

    if (!isRecaptchaConfigured()) {
      setStatus({ tone: 'error', message: 'reCAPTCHA is not configured yet.' })
      return
    }

    setSubmitting(true)
    setStatus({ tone: '', message: '' })

    try {
      const recaptchaToken = await executeRecaptcha('newsletter_signup')

      const response = await subscribeToNewsletter({
        email: trimmedEmail,
        frequency,
        sourcePath: typeof window !== 'undefined' ? window.location.pathname : '/',
        recaptchaToken,
      })

      setEmail('')
      if (response?.status === 'already_subscribed') {
        setStatus({ tone: 'success', message: 'This email is already subscribed.' })
      } else {
        setStatus({
          tone: 'success',
          message: `Subscribed to ${frequency} updates.`,
        })
      }
    } catch (error) {
      if (error?.code === '23505') {
        setEmail('')
        setStatus({ tone: 'success', message: 'This email is already subscribed.' })
      } else {
        setStatus({ tone: 'error', message: error?.message || 'Unable to subscribe right now.' })
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="section-block newsletter-band-shell">
      <div className="container newsletter-band reveal" style={{ '--delay': '0.06s' }}>
        <div className="newsletter-band-copy">
          <p className="eyebrow">
            <Mail size={14} /> Newsletter
          </p>
          <h2>Get new affiliate programs in your inbox.</h2>
          <p>
            Weekly or monthly updates covering newly added programs, network listings, and in-house offers.
          </p>
        </div>

        <form className="newsletter-form" onSubmit={handleSubmit}>
          <div className="newsletter-form-row">
            <div className="newsletter-form-field newsletter-form-field-email">
              <label htmlFor="newsletter-email">Email</label>
              <input
                id="newsletter-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                required
              />
            </div>

            <div className="newsletter-frequency-field">
              <label id="newsletter-frequency-label">Frequency</label>
              <div
                className="newsletter-frequency-toggle"
                role="radiogroup"
                aria-labelledby="newsletter-frequency-label"
              >
                {[
                  { value: 'weekly', label: 'Weekly' },
                  { value: 'monthly', label: 'Monthly' },
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    className={
                      frequency === option.value
                        ? 'newsletter-frequency-option is-active'
                        : 'newsletter-frequency-option'
                    }
                    role="radio"
                    aria-checked={frequency === option.value}
                    onClick={() => setFrequency(option.value)}
                    disabled={submitting}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="cta-button"
            disabled={submitting || !isRecaptchaConfigured()}
          >
            {submitting ? 'Joining...' : 'Join Newsletter'} <ArrowRight size={15} />
          </button>

          {status.message ? (
            <p
              className={
                status.tone === 'error' ? 'newsletter-status newsletter-status-error' : 'newsletter-status'
              }
            >
              {status.message}
            </p>
          ) : null}
        </form>
      </div>
    </section>
  )
}

export default NewsletterSignupBand
