import { Moon, Sun } from 'lucide-react'

function ThemeToggleButton({ theme = 'light', onToggle, compact = false }) {
  const isDark = theme === 'dark'

  return (
    <button
      type="button"
      className={compact ? 'theme-toggle-button theme-toggle-button-compact' : 'theme-toggle-button'}
      onClick={onToggle}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Light mode' : 'Dark mode'}
    >
      {isDark ? <Sun size={16} /> : <Moon size={16} />}
      {!compact ? <span>{isDark ? 'Light' : 'Dark'}</span> : null}
    </button>
  )
}

export default ThemeToggleButton
