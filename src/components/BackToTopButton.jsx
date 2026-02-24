import { useEffect, useState } from 'react'
import { ArrowUp } from 'lucide-react'

const SHOW_AFTER_PX = 420

function BackToTopButton() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.scrollY > SHOW_AFTER_PX)
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  const handleClick = () => {
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' })
  }

  return (
    <button
      type="button"
      className={visible ? 'back-to-top-button back-to-top-button-visible' : 'back-to-top-button'}
      onClick={handleClick}
      aria-label="Back to top"
      title="Back to top"
    >
      <span className="back-to-top-button-glow" aria-hidden="true" />
      <ArrowUp size={16} />
    </button>
  )
}

export default BackToTopButton
