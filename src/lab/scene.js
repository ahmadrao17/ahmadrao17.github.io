import * as T from 'three'
import { icons } from './icons'
import python from './devicon/python.svg?raw'
import postgres from './devicon/postgresql.svg?raw'
import redis from './devicon/redis.svg?raw'

const { sin, cos, PI } = Math
const sources = { 0: python, 5: postgres, 8: redis }
const sizes = [0.54, 0.49, 0.61, 0.45, 0, 0.56, 0.64, 0.52, 0.56]
const related = [
  [1, 7],
  [0, 5, 8],
  [3],
  [2],
  [],
  [1, 0],
  [0, 8],
  [0, 5],
  [1, 5],
]
const smooth = T.MathUtils.smoothstep

function techTexture(id) {
  const svg =
    sources[id] ||
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${id === 3 ? '<rect x="2" y="2" width="20" height="20" fill="white"/>' : ''}<path fill="${icons[id][1]}" d="${icons[id][2]}"/></svg>`
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const surface = document.createElement('canvas')
      surface.width = surface.height = 384
      surface.getContext('2d').drawImage(img, 0, 0, 384, 384)
      const texture = new T.CanvasTexture(surface)
      texture.colorSpace = T.SRGBColorSpace
      texture.anisotropy = 4
      resolve(texture)
    }
    img.onerror = reject
    img.src =
      'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(svg.replace('<svg ', '<svg width="384" height="384" '))
  })
}

export function mountOrbit(canvas, label) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(2, Math.max(1.5, devicePixelRatio)))
  const camera = new T.OrthographicCamera(-2.5, 2.5, 2.5, -2.5, 0.1, 40)
  camera.position.z = 12
  const scene = new T.Scene(),
    sky = new T.Group(),
    logo = new T.Group()
  scene.add(sky, logo)
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  let paused = media.matches,
    drag = null,
    hover = -1,
    tapped = -1,
    tapEnd = 0
  let phase = 0,
    elapsed = 0,
    last = 0,
    frame,
    dirty = true,
    visible = true,
    disposed = false
  let pitch = 0,
    yaw = 0,
    spin = 0
  const pickables = []
  const lineColor = new T.Color(),
    bright = new T.Color(),
    sideColor = new T.Color()
  function theme() {
    const css = getComputedStyle(document.documentElement)
    bright.set(css.getPropertyValue('--blue').trim())
    sideColor.set(css.getPropertyValue('--primary').trim())
    lineColor.copy(bright)
    dirty = true
  }
  theme()
  const observer = new MutationObserver(theme)
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-mode'],
  })
  const resize = new ResizeObserver(() => {
    renderer.setSize(canvas.clientWidth, canvas.clientWidth, false)
    dirty = true
  })
  resize.observe(canvas)
  const viewport = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    dirty = true
  })
  viewport.observe(canvas)

  function mesh(parent, geo, mat) {
    const item = new T.Mesh(geo, mat)
    parent.add(item)
    return item
  }
  function flat(color, opacity = 1) {
    const m = new T.MeshBasicMaterial({
      transparent: true,
      opacity,
      depthWrite: false,
    })
    m.color = color
    return m
  }
  // Extrude the same three strokes as the header mark.
  const strokes = [
    [
      [0, 33],
      [12, 3],
      [21, 3],
      [9, 33],
    ],
    [
      [14, 33],
      [26, 3],
      [35, 3],
      [23, 33],
    ],
    [
      [28, 33],
      [37, 11],
      [48, 33],
      [38, 33],
      [37, 29],
      [36, 33],
    ],
  ]
  const shapes = strokes.map(
    (points) =>
      new T.Shape(
        points.map(([x, y]) => new T.Vector2((x - 24) / 39, (18 - y) / 39)),
      ),
  )
  const front = new T.MeshBasicMaterial()
  front.color = bright
  const side = new T.MeshStandardMaterial({ metalness: 0.25, roughness: 0.42 })
  side.color = sideColor
  const mark = mesh(
    logo,
    new T.ExtrudeGeometry(shapes, {
      depth: 0.1,
      bevelSize: 0.009,
      bevelThickness: 0.012,
      bevelSegments: 3,
    }),
    [front, side],
  )
  mark.position.z = -0.05
  scene.add(new T.HemisphereLight(0xffffff, 0x8460ac, 1.35))
  const key = new T.DirectionalLight(0xffffff, 2.3)
  key.position.set(-2, 5, 4)
  scene.add(key)
  logo.position.z = 2.6
  const plane = new T.PlaneGeometry(1, 1)
  const target = mesh(logo, plane, flat(bright, 0))
  target.scale.set(1.34, 1, 1)
  target.userData.id = 4
  pickables.push(target)
  const circle = new T.TorusGeometry(1, 0.0035, 6, 176)
  const wave = mesh(logo, circle, flat(bright, 0))
  const ball = new T.SphereGeometry(0.022, 10, 8)
  const paths = [0, 1, 2].map((i) => {
    const pivot = new T.Group()
    sky.add(pivot)
    const orbit = mesh(pivot, circle, flat(lineColor, 0.29))
    orbit.scale.setScalar(1.96)
    const trail = Array.from({ length: 8 }, (_, j) =>
      mesh(pivot, ball, flat(bright, 0.95 - j * 0.12)),
    )
    return { pivot, orbit, trail, i }
  })
  const shaft = new T.CylinderGeometry(0.005, 0.005, 1, 6)
  const nodes = [0, 1, 2, 3, 5, 6, 7, 8].map((id, i) => {
    const pic = mesh(
      sky,
      plane,
      new T.MeshBasicMaterial({
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    )
    pic.userData.id = id
    pic.renderOrder = 3
    pickables.push(pic)
    techTexture(id)
      .then((texture) => {
        if (disposed) {
          texture.dispose()
          return
        }
        pic.material.map = texture
        pic.material.needsUpdate = true
        dirty = true
      })
      .catch(() => {
        if (!disposed) label.textContent = icons[id][0] + ' unavailable'
      })
    const link = mesh(sky, shaft, flat(lineColor, 0.15))
    const spark = mesh(sky, ball, flat(bright, 0.8))
    return { id, i, pic, link, spark, track: paths[i % 3], strength: 0 }
  })
  const events = new AbortController()
  function on(el, type, handler) {
    el.addEventListener(type, handler, { signal: events.signal })
  }
  on(media, 'change', () => {
    paused = media.matches
    dirty = true
  })
  const ray = new T.Raycaster()
  function pick(e) {
    const rect = canvas.getBoundingClientRect()
    ray.setFromCamera(
      {
        x: (2 * (e.clientX - rect.left)) / rect.width - 1,
        y: 1 - (2 * (e.clientY - rect.top)) / rect.height,
      },
      camera,
    )
    return ray.intersectObjects(pickables, false)[0]?.object.userData.id ?? -1
  }
  function activate(id) {
    if (id < 0) return
    if (id === 4 && !paused) phase = 0
    tapped = id
    tapEnd = performance.now() + 1600
    dirty = true
  }
  on(canvas, 'pointerdown', (e) => {
    if (!e.isPrimary || e.button !== 0) return
    drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      hit: pick(e),
      yaw,
      pitch,
      spin,
    }
    canvas.setPointerCapture(e.pointerId)
  })
  on(canvas, 'pointermove', (e) => {
    if (!e.isPrimary) return
    if (!drag) {
      hover = pick(e)
      canvas.style.cursor = hover >= 0 ? 'pointer' : 'grab'
      dirty = true
      return
    }
    const dx = (e.clientX - drag.x) / canvas.clientWidth,
      dy = (e.clientY - drag.y) / canvas.clientWidth
    if (Math.hypot(dx, dy) * canvas.clientWidth > 5) drag.moved = true
    if (!drag.moved) return
    hover = tapped = -1
    canvas.style.cursor = 'grabbing'
    yaw = drag.yaw + dx * 3.7
    pitch = drag.pitch + dy * 3.7
    spin = drag.spin + dx * 2
    dirty = true
  })
  on(canvas, 'pointerup', (e) => {
    if (drag?.id === e.pointerId && !drag.moved) activate(drag.hit)
  })
  on(canvas, 'lostpointercapture', () => {
    drag = null
    canvas.style.cursor = 'grab'
  })
  on(canvas, 'pointerleave', () => {
    hover = -1
    dirty = true
  })
  on(canvas, 'keydown', (e) => {
    switch (e.key) {
      case ' ':
        if (!e.repeat) paused = !paused
        break
      case 'Enter':
        activate(4)
        break
      case 'Home':
        pitch = yaw = spin = elapsed = 0
        phase = 4
        hover = tapped = -1
        break
      case 'ArrowUp':
        pitch -= 0.2
        break
      case 'ArrowDown':
        pitch += 0.2
        break
      case 'ArrowLeft':
        yaw -= 0.2
        break
      case 'ArrowRight':
        yaw += 0.2
        break
      default:
        return
    }
    e.preventDefault()
    dirty = true
  })
  phase = 4
  const up = new T.Vector3(0, 1, 0),
    unit = new T.Vector3(),
    inverse = new T.Quaternion()
  function render(now) {
    frame = requestAnimationFrame(render)
    const dt = Math.min(0.06, (now - last) / 1000)
    last = now
    if (!visible) return
    if (tapped !== -1 && now > tapEnd) {
      tapped = -1
      dirty = true
    }
    if (paused && !dirty) return
    dirty = false
    const active = tapped >= 0 ? tapped : hover
    const focused = active >= 0 && active !== 4
    if (!paused && !drag) {
      elapsed += dt * (focused ? 0.09 : 1)
      if (!focused || phase < 3.55) phase = (phase + dt) % 14
      yaw *= Math.exp(-dt * 1.3)
      pitch *= Math.exp(-dt * 1.3)
    }
    const t = elapsed
    const merge = smooth(phase, 0, 1.32) * (1 - smooth(phase, 1.95, 3.55))
    const ripple = smooth(phase, 1.16, 2.8)
    wave.scale.setScalar(0.42 + ripple * 1.38)
    wave.material.opacity = 0.55 * sin(PI * ripple)
    logo.scale.setScalar(0.92 + 0.49 * merge + 0.025 * sin(t * 1.6))
    logo.rotation.set(
      0.11 * sin(t * 0.9),
      0.23 * sin(t * 0.72) + 0.1,
      0.025 * cos(t),
    )
    sky.rotation.set(
      pitch + 0.045 * sin(t * 0.41),
      yaw + 0.045 * cos(t * 0.53),
      spin,
      'YXZ',
    )
    inverse.copy(sky.quaternion).invert()
    for (const { pivot, orbit, trail, i } of paths) {
      pivot.rotation.set(
        0.76 + 0.05 * sin(0.38 * t + i),
        0,
        (PI * i) / 3 + 0.14 + 0.08 * sin(t * 0.33 + i),
        'ZXY',
      )
      orbit.material.opacity = (0.23 + 0.055 * sin(t + i)) * (1 - merge)
      for (const [j, point] of trail.entries()) {
        const a = t * (0.47 + i * 0.09) * (i === 1 ? -1 : 1) + i * 2 - j * 0.017
        point.position.set(1.96 * cos(a), 1.96 * sin(a), 0)
        point.scale.setScalar((1 - j / 9) * (1 - merge))
      }
    }
    for (const n of nodes) {
      const { id, i, pic, link, spark, track } = n
      const hot = active === id,
        connected = hot || active === 4 || related[active]?.includes(id)
      n.strength +=
        ((connected ? 1 : 0) - n.strength) *
        (paused ? 1 : 1 - Math.exp(-dt * 9))
      // Keep the projected angles separated even where the ellipses cross.
      const theta =
        (PI * i) / 4 +
        0.28 +
        t * 0.16 +
        0.054 * sin(t * 0.6 + i * 1.6) -
        track.pivot.rotation.z +
        merge * 1.28
      const a = Math.atan2(sin(theta), cos(theta) * cos(track.pivot.rotation.x))
      const pos = pic.position
        .set(cos(a), sin(a), 0)
        .multiplyScalar(1.96 * (1 - merge))
        .applyQuaternion(track.pivot.quaternion)
      pic.quaternion.copy(inverse)
      pic.rotation.y += 0.14 * sin(t * 0.85 + i)
      pic.rotation.x += 0.12 * cos(t + i)
      const width =
        sizes[id] * (1 + 0.066 * pos.z + 0.16 * n.strength) * (1 - merge)
      pic.scale.setScalar(Math.max(0.001, width))
      pic.material.opacity = pic.material.map
        ? (1 - merge) * (focused ? 0.58 + 0.42 * n.strength : 1)
        : 0
      const length = pos.length()
      unit.copy(pos).normalize()
      const start = 0.61,
        end = length - width * 0.63
      link.visible = spark.visible = end > start
      if (link.visible) {
        link.position.copy(unit).multiplyScalar((start + end) / 2)
        link.scale.y = end - start
        link.quaternion.setFromUnitVectors(up, unit)
        link.material.opacity = 0.14 + 0.55 * n.strength
        spark.position
          .copy(unit)
          .multiplyScalar(start + (end - start) * ((t * 0.41 + i * 0.31) % 1))
        spark.scale.setScalar(0.65 + 0.55 * n.strength)
        spark.material.opacity = 0.48 + 0.5 * n.strength
      }
    }
    const text = focused ? icons[active][0] : ''
    if (label.textContent !== text) label.textContent = text
    renderer.render(scene, camera)
  }
  frame = requestAnimationFrame(render)
  return () => {
    disposed = true
    cancelAnimationFrame(frame)
    events.abort()
    resize.disconnect()
    observer.disconnect()
    viewport.disconnect()
    const assets = new Set()
    scene.traverse((o) => {
      if (o.isMesh) {
        assets.add(o.geometry)
        for (const m of [o.material].flat()) {
          assets.add(m)
          if (m.map) assets.add(m.map)
        }
      }
    })
    assets.forEach((a) => a.dispose())
    renderer.dispose()
  }
}
