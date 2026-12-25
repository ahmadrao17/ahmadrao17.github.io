import { useEffect } from 'react'

export function useMotion() {
  useEffect(() => {
    const events = new AbortController()
    const { signal } = events
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    const fine = matchMedia('(hover: hover) and (pointer: fine)')
    const once = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue
          target.classList.add('arrived')
          once.unobserve(target)
        }
      },
      { rootMargin: '0px 0px -5% 0px' },
    )
    document
      .querySelectorAll('section h2, #about p, .tools, article, .job, .email')
      .forEach((node) => once.observe(node))

    const track = document.querySelector('.timeline')
    const header = document.querySelector('header')
    let frame
    function update() {
      frame = 0
      const rect = track.getBoundingClientRect()
      const ratio = (innerHeight * 0.72 - rect.top) / rect.height
      track.style.setProperty('--progress', Math.min(1, Math.max(0, ratio)))
      header.classList.toggle(
        'pinned',
        scrollY > header.offsetTop ||
          (scrollY > 0 && header.getBoundingClientRect().top <= 0),
      )
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true, signal })
    window.addEventListener('resize', schedule, { signal })
    const resize = new ResizeObserver(schedule)
    resize.observe(document.body)

    for (const node of document.querySelectorAll(
      '.hero, .visual, .actions a, .email a, .resume',
    )) {
      node.addEventListener(
        'pointermove',
        (e) => {
          if (!fine.matches || reduce.matches || e.pointerType === 'touch')
            return
          const rect = node.getBoundingClientRect()
          const x = (e.clientX - rect.left) / rect.width
          const y = (e.clientY - rect.top) / rect.height
          node.style.setProperty('--px', x * 100 + '%')
          node.style.setProperty('--py', y * 100 + '%')
          node.style.setProperty('--dx', (x - 0.5) * 12 + 'px')
          node.style.setProperty('--dy', (y - 0.5) * 9 + 'px')
        },
        { signal },
      )
    }
    return () => {
      events.abort()
      cancelAnimationFrame(frame)
      once.disconnect()
      resize.disconnect()
    }
  }, [])
}
