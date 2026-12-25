import { useEffect, useRef, useState } from 'react'
import { mountOrbit } from './scene.js'
import './orbit.css'

export default function Orbit() {
  const canvas = useRef(null),
    label = useRef(null)
  const [fallback, fail] = useState(false)
  useEffect(() => {
    let stop
    try {
      stop = mountOrbit(canvas.current, label.current)
    } catch (error) {
      console.warn(error)
      queueMicrotask(() => fail(true))
    }
    return () => stop?.()
  }, [])
  if (fallback) return <img width="160" alt="Muhammad Ahmad" src={import.meta.env.BASE_URL + 'logo-mark.svg'} />
  return (
    <div className="orbit">
      <canvas
        ref={canvas}
        tabIndex={0}
        aria-label="Muhammad Ahmad’s stack. Drag or use arrow keys to rotate. Tap the logo or press Enter to merge. Space pauses. Home resets."
      />
      <output ref={label} aria-live="off" />
    </div>
  )
}
