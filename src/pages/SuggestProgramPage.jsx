import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Lightbulb, Send } from 'lucide-react'
import Breadcrumbs from '../components/Breadcrumbs.jsx'
import Seo from '../components/Seo.jsx'
import { submitProgramSuggestion } from '../lib/communityForms.js'
import { executeRecaptcha, isRecaptchaConfigured } from '../lib/recaptcha.js'

const initialForm = {
  programName: '',
  brandName: '',
  programUrl: '',
  networkName: '',
  categoryName: '',
  contactEmail: '',
  notes: '',
}

function SuggestProgramPage() {
  const [form, setForm] = useState(initialForm)
  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState({ tone: '', message: '' })

  const handleChange = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!form.programName.trim()) {
      setStatus({ tone: 'error', message: 'Program name is required.' })
      return
    }

    if (!isRecaptchaConfigured()) {
      setStatus({ tone: 'error', message: 'reCAPTCHA is not configured yet.' })
      return
    }

    setSubmitting(true)
    setStatus({ tone: '', message: '' })

    try {
      const recaptchaToken = await executeRecaptcha('program_suggestion')

      await submitProgramSuggestion({
        ...form,
        sourcePath: typeof window !== 'undefined' ? window.location.pathname : '/suggest-program',
        recaptchaToken,
      })

      setForm(initialForm)
      setStatus({ tone: 'success', message: 'Thanks. Your suggestion was submitted.' })
    } catch (error) {
      setStatus({ tone: 'error', message: error?.message || 'Unable to submit suggestion right now.' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="container route-page">
      <Seo
        title="Suggest a Program"
        description="Suggest an affiliate program for AffMandu to review and add to the directory."
        path="/suggest-program"
      />

      <Breadcrumbs
        items={[
          { name: 'Home', to: '/' },
          { name: 'Suggest a Program' },
        ]}
      />

      <header className="route-hero reveal" style={{ '--delay': '0.04s' }}>
        <p className="route-kicker">
          <Lightbulb size={14} /> Community Suggestions
        </p>
        <h1>Suggest an affiliate program to add</h1>
        <p>
          Found a good program missing from AffMandu? Send the details below and we’ll review it for listing.
        </p>
      </header>

      <section className="route-section public-form-card reveal" style={{ '--delay': '0.08s' }}>
        <form className="public-form-grid" onSubmit={handleSubmit}>
          <div className="public-form-field public-form-field-full">
            <label htmlFor="suggest-program-name">Program name *</label>
            <input
              id="suggest-program-name"
              value={form.programName}
              onChange={handleChange('programName')}
              placeholder="Example: Acme SaaS Affiliate Program"
              required
            />
          </div>

          <div className="public-form-field">
            <label htmlFor="suggest-brand-name">Brand name</label>
            <input
              id="suggest-brand-name"
              value={form.brandName}
              onChange={handleChange('brandName')}
              placeholder="Acme"
            />
          </div>

          <div className="public-form-field">
            <label htmlFor="suggest-network-name">Network (if any)</label>
            <input
              id="suggest-network-name"
              value={form.networkName}
              onChange={handleChange('networkName')}
              placeholder="Impact / CJ / In-house"
            />
          </div>

          <div className="public-form-field">
            <label htmlFor="suggest-category-name">Category</label>
            <input
              id="suggest-category-name"
              value={form.categoryName}
              onChange={handleChange('categoryName')}
              placeholder="SaaS / Finance / Hosting"
            />
          </div>

          <div className="public-form-field">
            <label htmlFor="suggest-contact-email">Your email (optional)</label>
            <input
              id="suggest-contact-email"
              type="email"
              value={form.contactEmail}
              onChange={handleChange('contactEmail')}
              placeholder="you@example.com"
              autoComplete="email"
            />
          </div>

          <div className="public-form-field public-form-field-full">
            <label htmlFor="suggest-program-url">Program URL</label>
            <input
              id="suggest-program-url"
              type="url"
              value={form.programUrl}
              onChange={handleChange('programUrl')}
              placeholder="https://..."
            />
          </div>

          <div className="public-form-field public-form-field-full">
            <label htmlFor="suggest-notes">Notes</label>
            <textarea
              id="suggest-notes"
              value={form.notes}
              onChange={handleChange('notes')}
              placeholder="Commission, cookie window, payout model, or anything useful."
              rows={4}
            />
          </div>

          <div className="public-form-actions public-form-field-full">
            <button type="submit" className="cta-button" disabled={submitting || !isRecaptchaConfigured()}>
              {submitting ? 'Submitting...' : 'Submit Suggestion'} <Send size={14} />
            </button>
            <p className="inline-muted">
              Prefer email? Use <Link to="/contact">Contact Us</Link>.
            </p>
            <p className="inline-muted public-form-recaptcha-note">
              Protected by reCAPTCHA v3. Google <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</a> and <a href="https://policies.google.com/terms" target="_blank" rel="noopener noreferrer">Terms</a> apply.
            </p>
          </div>

          {status.message ? (
            <p
              className={
                status.tone === 'error' ? 'public-form-status public-form-status-error' : 'public-form-status'
              }
            >
              {status.message}
            </p>
          ) : null}
        </form>
      </section>
    </div>
  )
}

export default SuggestProgramPage
