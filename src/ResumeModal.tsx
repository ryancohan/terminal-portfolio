import { useEffect } from 'react'

interface Props {
  onClose: () => void
}

export default function ResumeModal({ onClose }: Props) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="terminal-bar">
          <span className="dot dot-red" style={{ cursor: 'pointer' }} onClick={onClose} />
          <span className="dot dot-yellow" />
          <span className="dot dot-green" />
          <span className="bar-title">resume.pdf</span>
        </div>
        <iframe className="resume-frame" src="/resume.pdf" title="Resume" />
      </div>
    </div>
  )
}
