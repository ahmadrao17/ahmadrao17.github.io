import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export function mount(canvas, symbols) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(2, devicePixelRatio))
  const scene = new T.Scene(),
    pad = new T.Group()
  const camera = new T.OrthographicCamera(-2.4, 2.4, 2.4, -2.4, 0.1, 30)
  camera.position.z = 10
  scene.add(pad, new T.HemisphereLight(0xffffff, 0xb0b6e4, 1.45))
  for (const [x, y, z, power] of [
    [-4, 6, 5, 2.3],
    [3, 1, -4, 3],
    [1, -4, 1, 0.26],
  ]) {
    const light = new T.DirectionalLight(0xffffff, power)
    light.position.set(x, y, z)
    scene.add(light)
  }
  const coatings = [],
    geometries = new Map(),
    textures = []
  function finish(name, flat = false) {
    const material = flat
      ? new T.MeshBasicMaterial()
      : new T.MeshStandardMaterial({ roughness: 0.72, metalness: 0.08 })
    coatings.push([material, name])
    return material
  }
  function box(parent, material, x, y, z, w, h, d, r) {
    const id = [w, h, d, r].join('/')
    if (!geometries.has(id))
      geometries.set(id, new RoundedBoxGeometry(w, h, d, 3, r))
    const mesh = new T.Mesh(geometries.get(id), material)
    mesh.position.set(x, y, z)
    parent.add(mesh)
    return mesh
  }
  let dirty = true
  const face = new T.PlaneGeometry(0.43, 0.43)
  function legend(parent, id, z, back = false) {
    const mat = finish(id === 4 ? 'inverse' : 'ink', true)
    const img = new Image()
    const texture = new T.Texture(img)
    textures.push(texture)
    img.onload = () => {
      texture.needsUpdate = true
      dirty = true
    }
    const svg = symbols.children[id].cloneNode(true)
    svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
    svg.setAttribute('width', 256)
    svg.setAttribute('height', 256)
    img.src =
      'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(svg.outerHTML.replaceAll('currentColor', 'white'))
    mat.map = texture
    mat.transparent = true
    const mark = new T.Mesh(face, mat)
    mark.position.z = z
    if (back) {
      mark.rotation.y = Math.PI
      mark.scale.setScalar(1.65)
    }
    parent.add(mark)
  }
  const shell = finish('shell'),
    skirt = finish('skirt'),
    housing = finish('housing'),
    plate = finish('plate'),
    edge = finish('edge'),
    liner = finish('liner'),
    led = finish('led', true),
    stem = finish('accent')
  const keys = []
  box(pad, shell, 0, 0, -0.22, 3.36, 3.36, 0.4, 0.17)
  box(pad, led, 0, 0, -0.09, 3.37, 3.37, 0.34, 0.17).scale.z = 0.14
  box(pad, edge, 0, 0, 0.005, 3.37, 3.37, 0.16, 0.079)
  box(pad, plate, 0, 0, 0.071, 3.13, 3.13, 0.065, 0.032)
  box(pad, stem, 0, 0, -0.42, 0.92, 0.92, 0.04, 0.02)
  legend(pad, 4, -0.442, true)
  for (const x of [-1.27, 1.27])
    for (const y of [-1.27, 1.27])
      box(pad, liner, x, y, -0.42, 0.34, 0.18, 0.08, 0.04)
  for (let id = 0; id < 9; id++) {
    const x = (id % 3) - 1,
      y = 1 - Math.floor(id / 3)
    const cell = new T.Group(),
      key = new T.Group()
    pad.add(cell)
    cell.add(key)
    box(cell, housing, 0, 0, 0.14, 0.62, 0.62, 0.15, 0.05)
    box(cell, stem, 0, 0, 0.24, 0.31, 0.1, 0.15, 0.02)
    box(cell, stem, 0, 0, 0.24, 0.1, 0.31, 0.15, 0.02)
    const material = finish(id === 4 ? 'accent' : 'cap')
    box(key, id === 4 ? stem : skirt, 0, 0, -0.115, 0.94, 0.94, 0.23, 0.082)
    box(key, material, 0, 0, 0.005, 0.91, 0.91, 0.32, 0.12)
    legend(key, id, 0.166)
    keys.push({ x, y, key, cell, material })
  }
  function recolor() {
    const css = getComputedStyle(document.documentElement)
    const color = (name) =>
      new T.Color(css.getPropertyValue('--' + name).trim())
    const paper = color('paper'),
      ink = color('ink'),
      accent = color('blue')
    const dark = document.documentElement.dataset.mode === 'dark'
    const mix = (n) => paper.clone().lerp(ink, n)
    const depth = color('depth')
    const white = new T.Color('white')
    const tint = (amount) =>
      depth.clone().convertLinearToSRGB().lerp(white, amount).convertSRGBToLinear()

    // The active page palette supplies the accents for both finishes.
    const colors = {
      accent,
      inverse: paper,
      led: accent,
      // Graphite keycaps in dark mode, Tonal in light mode.
      ink: dark ? new T.Color('#f7f8ff') : ink,
      cap: dark ? new T.Color('#272938') : white.clone().lerp(accent, 0.12),
      edge: dark ? new T.Color('#484b60') : mix(0.32).lerp(accent, 0.14),
      liner: dark ? new T.Color('#0c0e19') : mix(0.76),
      // Duet body in dark mode, Frost in light mode.
      skirt: tint(dark ? 0.32 : 0.66),
      housing: dark ? color('shine') : tint(0.8),
      plate: dark ? depth.clone().multiplyScalar(0.6) : tint(0.5),
      shell: dark ? depth : tint(0.33),
    }
    for (const [mat, name] of coatings) mat.color.copy(colors[name])
    dirty = true
  }
  recolor()
  const theme = new MutationObserver(recolor)
  theme.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-mode'],
  })
  const size = new ResizeObserver(() => {
    renderer.setSize(canvas.clientWidth, canvas.clientWidth, false)
    dirty = true
  })
  size.observe(canvas)
  let visible = true
  const viewport = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
  })
  viewport.observe(canvas)
  let pitch = 0,
    yaw = 0,
    time = 0,
    drag = null,
    wave = null,
    frame,
    last = 0
  function reset() {
    pitch = yaw = time = 0
    wave = null
    dirty = true
  }
  const events = new AbortController()
  const on = (name, fn) =>
    canvas.addEventListener(name, fn, { signal: events.signal })
  on('pointerdown', (e) => {
    if (!e.isPrimary || e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, pitch, yaw }
  })
  on('pointermove', (e) => {
    if (drag?.id !== e.pointerId) return
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y
    if (Math.hypot(dx, dy) > 5) drag.moved = true
    if (!drag.moved) return
    yaw = drag.yaw + (dx * 6) / canvas.clientWidth
    pitch = drag.pitch + (dy * 6) / canvas.clientWidth
    dirty = true
  })
  on('lostpointercapture', (e) => {
    if (drag?.id === e.pointerId) drag = null
  })
  on('pointerup', (e) => {
    if (drag?.id !== e.pointerId) return
    if (!drag.moved) {
      const rect = canvas.getBoundingClientRect(),
        ray = new T.Raycaster()
      ray.setFromCamera(
        {
          x: (2 * (e.clientX - rect.left)) / rect.width - 1,
          y: 1 - (2 * (e.clientY - rect.top)) / rect.height,
        },
        camera,
      )
      const hit = ray.intersectObject(pad)[0]
      const origin = keys.find((k) =>
        [hit?.object.parent, hit?.object.parent.parent].includes(k.cell),
      )
      if (origin) wave = { ...origin, start: performance.now() }
    }
    drag = null
  })
  on('keydown', (e) => {
    if (e.key === 'Enter')
      wave = { x: 0, y: 0, start: performance.now() }
    else if (e.key === 'ArrowRight') yaw += 0.24
    else if (e.key === 'ArrowLeft') yaw -= 0.24
    else if (e.key === 'ArrowDown') pitch += 0.24
    else if (e.key === 'ArrowUp') pitch -= 0.24
    else return
    e.preventDefault()
    dirty = true
  })
  function render(now) {
    frame = requestAnimationFrame(render)
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    if (!visible) return
    const idle = !drag && canvas.dataset.paused !== 'true'
    if (!idle && !dirty && !wave) return
    dirty = false
    if (idle) time += dt * 0.75
    const cycle = (1 - Math.cos(time * 0.95)) / 2
    pad.rotation.set(
      -0.86 + pitch + 0.14 * Math.sin(time * 0.79),
      yaw - 0.38 + 0.76 * cycle,
      -0.26,
      'YXZ',
    )
    pad.scale.setScalar(0.9)
    pad.position.y = -0.22
    for (const { key, cell, x, y, material } of keys) {
      cell.position.set(x, y, 0)
      const lift = 0.85 * (1 - Math.cos(time * 1.2 + (x - y) * 0.5)) * 0.5
      const age = wave
        ? (now - wave.start) / 1000 - 0.075 * Math.hypot(x - wave.x, y - wave.y)
        : -1
      const pulse =
        age >= 0 && age < 0.42 ? Math.sin((age / 0.42) * Math.PI) ** 2 : 0
      key.position.z = 0.32 + lift - 0.105 * pulse
      material.emissive.copy(led.color).multiplyScalar(0.65 * pulse)
    }
    if (wave && now - wave.start > 700) wave = null
    renderer.render(scene, camera)
  }
  frame = requestAnimationFrame(render)
  return {
    reset,
    dispose() {
      cancelAnimationFrame(frame)
      events.abort()
      size.disconnect()
      theme.disconnect()
      viewport.disconnect()
      geometries.forEach((g) => g.dispose())
      face.dispose()
      coatings.forEach(([m]) => m.dispose())
      textures.forEach((t) => t.dispose())
      renderer.dispose()
    },
  }
}
