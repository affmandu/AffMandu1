import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Compass, FileText, Flame, Info, Mail, Menu, Moon, Network, Shield, Sun, X } from 'lucide-react'
import BackToTopButton from './BackToTopButton.jsx'
import ScrollToTop from './ScrollToTop.jsx'

const navItems = [
  { to: '/', label: 'Home' },
  { to: '/categories', label: 'Categories' },
  { to: '/networks', label: 'Networks' },
  { to: '/programs', label: 'Programs' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

const THEME_STORAGE_KEY = 'affmandu-theme'

function getInitialTheme() {
  if (typeof window === 'undefined') {
    return 'light'
  }

  try {
    const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY)

    if (savedTheme === 'light' || savedTheme === 'dark') {
      return savedTheme
    }
  } catch {
    return 'light'
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function Layout({ children }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [theme, setTheme] = useState(getInitialTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.style.colorScheme = theme

    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch {
      // Ignore storage failures (private mode / restricted storage)
    }
  }, [theme])

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined
    }

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleChange = (event) => {
      let savedTheme = null

      try {
        savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY)
      } catch {
        savedTheme = null
      }

      // Only sync with OS if the user has not explicitly chosen a theme.
      if (savedTheme !== 'light' && savedTheme !== 'dark') {
        setTheme(event.matches ? 'dark' : 'light')
      }
    }

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleChange)
      return () => mediaQuery.removeEventListener('change', handleChange)
    }

    mediaQuery.addListener(handleChange)
    return () => mediaQuery.removeListener(handleChange)
  }, [])

  const toggleTheme = () => {
    setTheme((currentTheme) => (currentTheme === 'dark' ? 'light' : 'dark'))
  }

  return (
    <div className="site-shell">
      <ScrollToTop />
      <div className="top-strip">
        <p>
          <span className="top-strip-badge">New</span> 250+ affiliate opportunities tracked weekly.
        </p>
      </div>
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand-mark">
            <div className="brand-dot" aria-hidden="true">
              <Network size={16} />
            </div>
            <div>
              <strong>AffMandu</strong>
              <span>Affiliate Programs Directory</span>
            </div>
          </Link>
          <div className="header-desktop-nav">
            <nav className="main-nav">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) => (isActive ? 'nav-link nav-link-active' : 'nav-link')}
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>
          <div className="header-actions">
            <button
              type="button"
              className="theme-toggle"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
              <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
            </button>
            <Link className="header-cta" to="/#featured-programs">
              Discover Programs
            </Link>
          </div>
          <button
            type="button"
            className={mobileMenuOpen ? 'mobile-nav-toggle mobile-nav-toggle-open' : 'mobile-nav-toggle'}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-panel"
            onClick={() => setMobileMenuOpen((current) => !current)}
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
        {mobileMenuOpen ? (
          <div className="container mobile-nav-panel" id="mobile-nav-panel">
            <nav className="mobile-nav-list">
              {navItems.map((item) => (
                <NavLink
                  key={`mobile-${item.to}`}
                  to={item.to}
                  className={({ isActive }) =>
                    isActive ? 'mobile-nav-link mobile-nav-link-active' : 'mobile-nav-link'
                  }
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <button type="button" className="mobile-theme-toggle" onClick={toggleTheme}>
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
              <span>{theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}</span>
            </button>
            <Link className="mobile-nav-cta" to="/#featured-programs" onClick={() => setMobileMenuOpen(false)}>
              Discover Programs
            </Link>
          </div>
        ) : null}
      </header>
      <main>{children}</main>
      <footer className="site-footer">
        <div className="container footer-grid">
          <div>
            <h3>AffMandu</h3>
            <p>Curated affiliate networks, direct brand programs, and payout-first discovery.</p>
          </div>
          <div>
            <h4>Browse</h4>
            <ul>
              <li>
                <Link to="/categories">
                  <Compass size={15} /> Categories
                </Link>
              </li>
              <li>
                <Link to="/networks">
                  <Network size={15} /> Networks
                </Link>
              </li>
              <li>
                <Link to="/programs">
                  <Flame size={15} /> Programs
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4>Built For</h4>
            <ul>
              <li>Affiliate marketers</li>
              <li>Content publishers</li>
              <li>Growth operators</li>
            </ul>
          </div>
          <div>
            <h4>Company</h4>
            <ul>
              <li>
                <Link to="/about">
                  <Info size={15} /> About Us
                </Link>
              </li>
              <li>
                <Link to="/contact">
                  <Mail size={15} /> Contact Us
                </Link>
              </li>
              <li>
                <Link to="/suggest-program">
                  <Flame size={15} /> Suggest a Program
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy">
                  <Shield size={15} /> Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms-and-conditions">
                  <FileText size={15} /> Terms & Conditions
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </footer>
      <BackToTopButton />
    </div>
  )
}

export default Layout
