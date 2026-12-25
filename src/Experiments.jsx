import { useEffect, useRef, useState } from 'react'
import {
  Terminal,
  Braces,
  GitBranch,
  CodeXml,
  Database,
  Command,
  Cpu,
  Send,
} from 'lucide-react'

const icons = [
  Terminal,
  Braces,
  GitBranch,
  CodeXml,
  null,
  Database,
  Command,
  Cpu,
  Send,
]
export function Keyboard() {
  const canvas = useRef(null),
    symbols = useRef(null),
    model = useRef(null)
  const [paused, setPaused] = useState(
    () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [fallback, setFallback] = useState(false)
  useEffect(() => {
    let cancelled = false
    import('./pad.js')
      .then(({ mount }) => {
        if (!cancelled)
          model.current = mount(canvas.current, symbols.current)
      })
      .catch((error) => {
        console.warn(error)
        if (!cancelled) setFallback(true)
      })
    return () => {
      cancelled = true
      model.current?.dispose()
      model.current = null
    }
  }, [])
  if (fallback)
    return (
      <img
        width="160"
        alt="Muhammad Ahmad"
        src={import.meta.env.BASE_URL + 'logo-mark.svg'}
      />
    )
  return (
    <div className="instrument">
      <div ref={symbols} hidden>
        {icons.map((Icon, i) =>
          Icon ? (
            <Icon key={i} strokeWidth={1.65} />
          ) : (
            <svg key={i} viewBox="0 0 48 36">
              <path
                fill="currentColor"
                d="M0 33 12 3h9L9 33zm14 0L26 3h9L23 33zm14 0 9-22 11 22H38l-1-4-1 4z"
              />
            </svg>
          ),
        )}
      </div>
      <canvas
        ref={canvas}
        tabIndex={0}
        data-paused={paused}
        aria-label="Mechanical keypad. Drag or use arrow keys to rotate. Tap or press Enter for a ripple. Space pauses or resumes. Home resets."
        onKeyDown={event => {
          if (event.key === ' ') {
            event.preventDefault()
            if (!event.repeat) setPaused(value => !value)
          } else if (event.key === 'Home') {
            event.preventDefault()
            model.current?.reset()
          }
        }}
      />
    </div>
  )
}
