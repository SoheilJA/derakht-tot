import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js'
import gsap from 'gsap'

export interface TreePerson {
  id: number
  name: string
  gender: 'm' | 'f'
  years: string
  dead: boolean
  photo: string | null
  parentId: number | null
}

interface TreeNode {
  person: TreePerson
  gen: number
  group: THREE.Group
  face: THREE.Group
  photo: THREE.Mesh<THREE.CircleGeometry, THREE.MeshBasicMaterial>
  ring: THREE.Mesh<THREE.TorusGeometry, THREE.MeshBasicMaterial>
  glow: THREE.Sprite
  label: CSS2DObject
  curve?: THREE.CatmullRomCurve3
  radius: number
}

const GEN_COLORS = ['#D4A24C', '#8BC17A', '#3E8E41', '#C26A97', '#8E2C63', '#5A1A3F']

const HOME = { pos: new THREE.Vector3(17, 11, 21), target: new THREE.Vector3(0, 6, 0) }

function canvasTexture(width: number, height: number, draw: (x: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d')!)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

const glowTexture = (color: string) => canvasTexture(128, 128, (x) => {
  const g = x.createRadialGradient(64, 64, 4, 64, 64, 64)
  g.addColorStop(0, color)
  g.addColorStop(1, 'rgba(0,0,0,0)')
  x.fillStyle = g
  x.fillRect(0, 0, 128, 128)
})

const avatarTexture = (p: TreePerson) => canvasTexture(256, 256, (x) => {
  x.fillStyle = p.gender === 'f' ? '#7a2556' : '#2c6b36'
  x.fillRect(0, 0, 256, 256)
  let size = 76
  do {
    size -= 2
    x.font = `900 ${size}px Vazirmatn, sans-serif`
  } while (size > 12 && x.measureText(p.name).width > 210)
  x.fillStyle = '#FBF6EC'
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  x.fillText(p.name, 128, 132)
})

export function createFamilyScene(stage: HTMLElement, people: TreePerson[], onSelect: (id: number | null) => void) {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const byId = new Map(people.map(p => [p.id, p]))
  const childrenOf = new Map(people.map(p => [p.id, people.filter(c => c.parentId === p.id)]))
  const roots = people.filter(p => p.parentId === null)

  const chain = (p: TreePerson) => {
    const list = [p]
    let current = p
    while (current.parentId !== null && byId.has(current.parentId) && list.length < 60) {
      current = byId.get(current.parentId)!
      list.push(current)
    }
    return list
  }
  const genOf = (p: TreePerson) => chain(p).length - 1
  const rootOf = (p: TreePerson) => chain(p).at(-1)!.id
  const leaves = (p: TreePerson): number => {
    const kids = childrenOf.get(p.id)!
    return kids.length ? kids.reduce((sum, k) => sum + leaves(k), 0) : 1
  }

  let layout: 'organic' | 'rings' = 'organic'
  let visible = people
  let selected: number | null = null
  let rotate = !still
  let showLabels = true
  let showRings = false

  function positions() {
    const map = new Map<number, THREE.Vector3>()
    if (layout === 'rings') {
      const byGen = new Map<number, TreePerson[]>()
      for (const p of visible) byGen.set(genOf(p), [...(byGen.get(genOf(p)) ?? []), p])
      byGen.forEach((list, g) => list.forEach((p, i) => {
        const angle = (i / list.length) * Math.PI * 2 + g * 0.4
        const r = 2.2 + g * 4.9
        map.set(p.id, new THREE.Vector3(Math.cos(angle) * r, g * 1.35, Math.sin(angle) * r))
      }))
      return map
    }
    const shown = visible.filter(p => p.parentId === null)
    const total = shown.reduce((sum, p) => sum + leaves(p), 0)
    const assign = (p: TreePerson, from: number, to: number) => {
      const kids = childrenOf.get(p.id)!
      const sum = kids.reduce((s, k) => s + leaves(k), 0) || 1
      let start = from
      for (const kid of kids) {
        const width = (leaves(kid) / sum) * (to - from)
        assign(kid, start, start + width)
        start += width
      }
      const g = genOf(p)
      const mid = (from + to) / 2
      // چند ریشه نباید در مرکز روی هم بیفتند
      const r = g === 0 ? (shown.length > 1 ? 3 : 0) : 6 * Math.pow(g, 0.92) + (shown.length > 1 ? 2 : 0)
      map.set(p.id, new THREE.Vector3(Math.cos(mid) * r, g * 3.1, Math.sin(mid) * r))
    }
    let angle = Math.PI / 2
    for (const root of shown) {
      const sector = (leaves(root) / total) * Math.PI * 2
      assign(root, angle, angle + sector)
      angle += sector
    }
    return map
  }

  const renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.setSize(stage.clientWidth, stage.clientHeight)
  stage.appendChild(renderer.domElement)
  const labels = new CSS2DRenderer()
  labels.setSize(stage.clientWidth, stage.clientHeight)
  // CSS2DRenderer در صفحه راست‌چین برچسب‌ها را جابه‌جا می‌کند
  labels.domElement.style.cssText = 'position:absolute;inset:0;pointer-events:none;direction:ltr'
  stage.appendChild(labels.domElement)

  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#14081F')
  scene.fog = new THREE.FogExp2(0x180b26, 0.012)
  const camera = new THREE.PerspectiveCamera(48, stage.clientWidth / stage.clientHeight, 0.1, 300)
  camera.position.copy(HOME.pos)
  const controls = new OrbitControls(camera, renderer.domElement)
  controls.target.copy(HOME.target)
  Object.assign(controls, { enableDamping: true, minDistance: 4, maxDistance: 70, maxPolarAngle: Math.PI * 0.62, autoRotate: rotate, autoRotateSpeed: 0.55 })

  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(34, 64),
    new THREE.MeshBasicMaterial({ map: canvasTexture(512, 512, (x) => {
      x.fillStyle = '#100718'
      x.fillRect(0, 0, 512, 512)
      for (let r = 40; r < 250; r += 34) {
        x.strokeStyle = `rgba(212,162,76,${0.18 * (r / 250)})`
        x.beginPath()
        x.arc(256, 256, r, 0, Math.PI * 2)
        x.stroke()
      }
    }) })
  )
  ground.rotation.x = -Math.PI / 2
  ground.position.y = -1.5
  scene.add(ground)

  const count = window.innerWidth < 768 ? 300 : 900
  const fireflies = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2
    const r = Math.random() * 30
    fireflies.set([Math.cos(angle) * r, Math.random() * 22 - 1, Math.sin(angle) * r], i * 3)
  }
  const fireflyGeometry = new THREE.BufferGeometry()
  fireflyGeometry.setAttribute('position', new THREE.BufferAttribute(fireflies, 3))
  scene.add(new THREE.Points(fireflyGeometry, new THREE.PointsMaterial({
    size: 0.17, map: glowTexture('rgba(212,162,76,.95)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  })))
  scene.add(new THREE.AmbientLight(0xffffff, 2.2))

  const tree = new THREE.Group()
  const rings = new THREE.Group()
  const branches = new THREE.Group()
  const paths = new THREE.Group()
  scene.add(tree, rings, branches, paths)
  const bark = new THREE.MeshStandardMaterial({ color: 0x6b4a2e, roughness: 0.95 })
  const nodes = new Map<number, TreeNode>()

  function clearGroup(group: THREE.Group) {
    for (const child of [...group.children] as THREE.Mesh[]) {
      child.geometry.dispose()
      if (child.material !== bark) (child.material as THREE.Material).dispose()
      group.remove(child)
    }
  }

  function clearNodes() {
    for (const node of nodes.values()) {
      gsap.killTweensOf([node.group.scale, node.group.position])
      node.label.element.remove()
      node.group.traverse((object) => {
        const mesh = object as THREE.Mesh
        const material = mesh.material as THREE.MeshBasicMaterial | undefined
        material?.map?.dispose()
        material?.dispose()
        mesh.geometry?.dispose()
      })
    }
    nodes.clear()
    tree.clear()
  }

  function addNode(p: TreePerson, position: THREE.Vector3) {
    const group = new THREE.Group()
    group.position.copy(position)
    const face = new THREE.Group()
    const color = p.gender === 'f' ? 0xC26A97 : 0xD4A24C
    const photo = new THREE.Mesh(new THREE.CircleGeometry(0.8, 40), new THREE.MeshBasicMaterial({ map: avatarTexture(p), transparent: true }))
    if (p.dead) photo.material.color.set(0xb0a7a2)
    photo.userData.id = p.id
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.87, p.dead ? 0.035 : 0.06, 12, 56), new THREE.MeshBasicMaterial({ color, transparent: true }))
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTexture(p.gender === 'f' ? 'rgba(194,106,151,.6)' : 'rgba(212,162,76,.6)'),
      transparent: true, opacity: p.dead ? 0.18 : 0.5, depthWrite: false, blending: THREE.AdditiveBlending
    }))
    glow.scale.setScalar(3)
    face.add(glow, photo, ring)

    const element = document.createElement('div')
    element.className = p.dead ? 'tree-label deceased' : 'tree-label'
    element.textContent = p.name
    element.dir = 'rtl'
    const label = new CSS2DObject(element)
    label.position.set(0, 1.65, 0)
    group.add(face, label)
    tree.add(group)

    if (p.photo) {
      new THREE.TextureLoader().load(p.photo, (texture) => {
        if (nodes.get(p.id)?.photo !== photo) return texture.dispose()
        texture.colorSpace = THREE.SRGBColorSpace
        // برش مربعی تا عکس غیرمربع کشیده نشود
        const { width, height } = texture.image as HTMLImageElement
        const ratio = width / height
        texture.repeat.set(Math.min(1, 1 / ratio), Math.min(1, ratio))
        texture.offset.set((1 - texture.repeat.x) / 2, (1 - texture.repeat.y) / 2)
        photo.material.map?.dispose()
        photo.material.map = texture
        photo.material.needsUpdate = true
      })
    }
    nodes.set(p.id, { person: p, gen: genOf(p), group, face, photo, ring, glow, label, radius: 0.34 })
  }

  function buildBranches(map: Map<number, THREE.Vector3>) {
    clearGroup(branches)
    for (const node of nodes.values()) {
      const end = map.get(node.person.id)!
      const parent = node.person.parentId === null ? null : map.get(node.person.parentId)
      const start = parent ?? new THREE.Vector3(end.x * 0.3, -1.5, end.z * 0.3)
      const middle = start.clone().lerp(end, 0.5)
      if (parent) middle.y += 0.55
      node.curve = new THREE.CatmullRomCurve3([start.clone(), middle, end.clone()])
      node.radius = parent ? Math.max(0.05, 0.3 * Math.pow(0.7, node.gen - 1)) : 0.34
      branches.add(new THREE.Mesh(new THREE.TubeGeometry(node.curve, 14, node.radius, 6, false), bark))
    }
    clearGroup(rings)
    const max = Math.max(0, ...[...nodes.values()].map(n => n.gen))
    for (let g = 1; g <= max; g++) {
      const r = layout === 'organic' ? 6 * Math.pow(g, 0.92) : 2.2 + g * 4.9
      const mesh = new THREE.Mesh(
        new THREE.TorusGeometry(r, 0.022, 6, 96),
        new THREE.MeshBasicMaterial({ color: GEN_COLORS[g % GEN_COLORS.length], transparent: true, opacity: 0.3 })
      )
      mesh.rotation.x = Math.PI / 2
      mesh.position.y = g * (layout === 'organic' ? 3.1 : 1.35)
      rings.add(mesh)
    }
    rings.visible = showRings
  }

  function emphasize(match: (node: TreeNode) => boolean) {
    for (const node of nodes.values()) {
      const on = match(node)
      node.photo.material.opacity = node.ring.material.opacity = on ? 1 : 0.14
      node.glow.material.opacity = on ? (node.person.dead ? 0.25 : 0.55) : 0.04
      node.label.element.classList.toggle('dim', !on)
    }
  }

  function highlight(id: number) {
    clearGroup(paths)
    const ids = new Set(chain(byId.get(id)!).map(p => p.id))
    for (const node of nodes.values()) {
      if (!ids.has(node.person.id) || !node.curve || node.person.parentId === null) continue
      paths.add(new THREE.Mesh(
        new THREE.TubeGeometry(node.curve, 16, node.radius * 1.4, 6, false),
        new THREE.MeshBasicMaterial({ color: 0xD4A24C, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false })
      ))
    }
    emphasize(node => ids.has(node.person.id))
  }

  function fly(position: THREE.Vector3, target: THREE.Vector3) {
    const duration = still ? 0 : 1.3
    gsap.to(camera.position, { x: position.x, y: position.y, z: position.z, duration, ease: 'power3.inOut', overwrite: true })
    gsap.to(controls.target, { x: target.x, y: target.y, z: target.z, duration, ease: 'power3.inOut', overwrite: true })
  }

  function build(rootId: number) {
    clearGroup(paths)
    clearNodes()
    visible = rootId ? people.filter(p => rootOf(p) === rootId) : people
    const map = positions()
    for (const p of visible) addNode(p, map.get(p.id)!)
    buildBranches(map)
    if (still) return
    for (const node of nodes.values()) {
      gsap.from(node.group.scale, { x: 0, y: 0, z: 0, duration: 0.55, delay: 0.1 + node.gen * 0.3, ease: 'back.out(2.2)' })
    }
  }

  function clear() {
    selected = null
    clearGroup(paths)
    emphasize(() => true)
    onSelect(null)
  }

  function select(id: number) {
    if (!byId.has(id)) return
    if (!nodes.has(id)) build(0)
    selected = id
    highlight(id)
    const target = positions().get(id)!
    const direction = camera.position.clone().sub(controls.target).normalize()
    fly(target.clone().addScaledVector(direction, 10).add(new THREE.Vector3(0, 2, 0)), target)
    onSelect(id)
  }

  const raycaster = new THREE.Raycaster()
  function pick(event: PointerEvent) {
    const box = renderer.domElement.getBoundingClientRect()
    const pointer = new THREE.Vector2(((event.clientX - box.left) / box.width) * 2 - 1, -((event.clientY - box.top) / box.height) * 2 + 1)
    raycaster.setFromCamera(pointer, camera)
    const hit = raycaster.intersectObjects([...nodes.values()].map(n => n.photo), false)[0]
    return hit ? nodes.get(hit.object.userData.id as number) : undefined
  }

  let down = { x: 0, y: 0 }
  let idle: ReturnType<typeof setTimeout> | undefined
  const canvas = renderer.domElement
  canvas.addEventListener('pointerdown', (e) => {
    down = { x: e.clientX, y: e.clientY }
  })
  canvas.addEventListener('pointerup', (e) => {
    if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) return
    const node = pick(e)
    if (node) select(node.person.id)
    else if (selected !== null) clear()
  })
  canvas.addEventListener('pointermove', (e) => {
    canvas.style.cursor = pick(e) ? 'pointer' : ''
  })
  controls.addEventListener('start', () => {
    controls.autoRotate = false
    gsap.killTweensOf([camera.position, controls.target])
    clearTimeout(idle)
  })
  controls.addEventListener('end', () => {
    idle = setTimeout(() => {
      controls.autoRotate = rotate
    }, 4000)
  })

  renderer.setAnimationLoop(() => {
    controls.update()
    for (const node of nodes.values()) {
      // تصویر کمی جلوتر از شاخه‌ها قرار می‌گیرد
      node.face.position.copy(camera.position).sub(node.group.position).normalize().multiplyScalar(0.5)
      node.face.lookAt(camera.position)
      node.label.visible = showLabels && camera.position.distanceTo(node.group.position) < 46
    }
    renderer.render(scene, camera)
    labels.render(scene, camera)
  })

  const observer = new ResizeObserver(() => {
    camera.aspect = stage.clientWidth / stage.clientHeight
    camera.updateProjectionMatrix()
    renderer.setSize(stage.clientWidth, stage.clientHeight)
    labels.setSize(stage.clientWidth, stage.clientHeight)
  })
  observer.observe(stage)

  build(0)

  return {
    colors: GEN_COLORS,
    generations: Math.max(0, ...people.map(genOf)) + 1,
    roots: roots.map(r => r.id),
    select,
    clear,
    reset() {
      clear()
      fly(HOME.pos, HOME.target)
    },
    showFamily(rootId: number) {
      clear()
      build(rootId)
      fly(HOME.pos, HOME.target)
    },
    focusGeneration(gen: number | null) {
      if (gen === null) return selected === null ? emphasize(() => true) : highlight(selected)
      emphasize(node => node.gen === gen)
    },
    setRotate(value: boolean) {
      rotate = controls.autoRotate = value
    },
    setLabels(value: boolean) {
      showLabels = value
    },
    setRings(value: boolean) {
      showRings = rings.visible = value
    },
    toggleLayout() {
      layout = layout === 'organic' ? 'rings' : 'organic'
      clearGroup(paths)
      const map = positions()
      buildBranches(map)
      for (const node of nodes.values()) {
        const p = map.get(node.person.id)!
        gsap.to(node.group.position, { x: p.x, y: p.y, z: p.z, duration: still ? 0 : 1, ease: 'power2.inOut' })
      }
      if (selected !== null) highlight(selected)
    },
    dispose() {
      observer.disconnect()
      clearTimeout(idle)
      renderer.setAnimationLoop(null)
      gsap.killTweensOf([camera.position, controls.target])
      clearGroup(paths)
      clearGroup(branches)
      clearGroup(rings)
      clearNodes()
      controls.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
      labels.domElement.remove()
    }
  }
}