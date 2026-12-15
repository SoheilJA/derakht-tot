import * as THREE from 'three'

// عدد تصادفی ثابت تا درخت در هر بار بارگذاری یکسان باشد
function random(seed: number) {
  return () => {
    seed = seed + 0x6D2B79F5 | 0
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed)
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t
    return ((t ^ t >>> 14) >>> 0) / 4294967296
  }
}

function canvasTexture(width: number, height: number, draw: (x: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d')!)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function buildTree() {
  const rnd = random(7)
  const bark = new THREE.MeshStandardMaterial({ color: 0x4B3321, roughness: 0.95, flatShading: true })
  const leaves = [0x3E8E41, 0x1F4D2B, 0x8BC17A].map(color => new THREE.MeshStandardMaterial({ color, roughness: 0.9, flatShading: true }))
  const berries = [0x8E2C63, 0x5A1A3F].map(color => new THREE.MeshStandardMaterial({ color, roughness: 0.5 }))
  const berry = new THREE.SphereGeometry(0.09, 6, 5)

  const tree = new THREE.Group()
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.62, 5.2, 8, 3), bark)
  trunk.position.y = 2.4
  tree.add(trunk)

  const branch = (parent: THREE.Object3D, y: number, length: number, radius: number, depth: number) => {
    if (depth === 0) {
      const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(0.85 + rnd() * 0.7, 0), leaves[Math.floor(rnd() * 3)])
      crown.position.y = y + length * 0.9
      crown.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6)
      parent.add(crown)
      for (let i = 0; i < 3; i++) {
        const mesh = new THREE.Mesh(berry, berries[rnd() > 0.5 ? 0 : 1])
        const angle = rnd() * Math.PI * 2
        const r = 0.5 + rnd() * 0.6
        mesh.position.set(Math.cos(angle) * r, crown.position.y + (rnd() - 0.5) * 0.8, Math.sin(angle) * r)
        parent.add(mesh)
      }
      return
    }
    const count = 2 + (rnd() < 0.45 ? 1 : 0)
    for (let i = 0; i < count; i++) {
      const pivot = new THREE.Group()
      pivot.position.y = y + length * (0.45 + rnd() * 0.4)
      const tilt = () => (rnd() * 0.5 + 0.22) * (rnd() < 0.5 ? -1 : 1)
      pivot.rotation.set(tilt(), rnd() * Math.PI * 2, tilt())
      const geometry = new THREE.CylinderGeometry(Math.max(radius * 0.55, 0.04), radius, length, 7, 1)
      geometry.translate(0, length / 2, 0)
      pivot.add(new THREE.Mesh(geometry, bark))
      parent.add(pivot)
      branch(pivot, 0, length * (0.6 + rnd() * 0.16), radius * 0.6, depth - 1)
    }
  }
  // شاخه‌ها از داخل تنه شروع می‌شوند
  branch(tree, 3.2, 2.1, 0.42, 3)
  return tree
}

export function createHeroScene(container: HTMLElement) {
  const renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
  renderer.setSize(container.clientWidth, container.clientHeight)
  container.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  scene.fog = new THREE.Fog(0x5A1A3F, 20, 78)
  const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 200)
  camera.position.set(0, 4.6, 26.5)

  const sky = canvasTexture(8, 256, (x) => {
    const g = x.createLinearGradient(0, 0, 0, 256)
    ;['#2B0A1F', '#5A1A3F', '#8E2C63', '#D4A24C'].forEach((color, i) => g.addColorStop([0, 0.25, 0.4, 0.52][i]!, color))
    x.fillStyle = g
    x.fillRect(0, 0, 8, 256)
  })
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(110, 24, 16), new THREE.MeshBasicMaterial({ map: sky, side: THREE.BackSide, fog: false })))

  const hill = new THREE.Mesh(new THREE.SphereGeometry(60, 32, 16), new THREE.MeshStandardMaterial({ color: 0x1F4D2B, roughness: 1, flatShading: true }))
  hill.scale.set(1, 0.22, 1)
  hill.position.y = -13.3
  const tree = buildTree()
  tree.position.y = -0.3
  scene.add(hill, tree)

  const glow = canvasTexture(64, 64, (x) => {
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32)
    g.addColorStop(0, 'rgba(212,162,76,.9)')
    g.addColorStop(1, 'rgba(0,0,0,0)')
    x.fillStyle = g
    x.fillRect(0, 0, 64, 64)
  })
  const base = Array.from({ length: 120 }, () => ({
    x: (Math.random() - 0.5) * 26, y: Math.random() * 12 + 0.5, z: (Math.random() - 0.5) * 20,
    phase: Math.random() * 6.28, speed: 0.4 + Math.random() * 0.8
  }))
  const points = new THREE.BufferGeometry()
  points.setAttribute('position', new THREE.BufferAttribute(new Float32Array(base.length * 3), 3))
  const fireflies = new THREE.Points(points, new THREE.PointsMaterial({ size: 0.22, map: glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.85 }))
  fireflies.frustumCulled = false
  scene.add(fireflies)

  const leafShape = new THREE.Shape()
    .moveTo(0, 0.17)
    .quadraticCurveTo(0.18, 0, 0, -0.17)
    .quadraticCurveTo(-0.18, 0, 0, 0.17)
  const leafGeometry = new THREE.ShapeGeometry(leafShape)
  const leafMaterials = [0x8BC17A, 0xC26A97].map(color => new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, opacity: 0.8 }))
  const falling = Array.from({ length: 22 }, (_, i) => {
    const mesh = new THREE.Mesh(leafGeometry, leafMaterials[i % 3 ? 0 : 1])
    mesh.position.set((Math.random() - 0.5) * 22, Math.random() * 12, (Math.random() - 0.5) * 16)
    mesh.userData = { speed: 0.35 + Math.random() * 0.5, phase: Math.random() * 6.28, spin: (Math.random() - 0.5) * 1.2 }
    scene.add(mesh)
    return mesh
  })

  scene.add(new THREE.AmbientLight(0x8E2C63, 0.75))
  const sun = new THREE.DirectionalLight(0xffd9a0, 2.2)
  sun.position.set(12, 9, 7)
  const rim = new THREE.DirectionalLight(0xC26A97, 0.8)
  rim.position.set(-10, 6, -8)
  scene.add(sun, rim)

  const mouse = { x: 0, y: 0 }
  const onMove = (e: PointerEvent) => {
    mouse.x = (e.clientX / window.innerWidth - 0.5) * 1.4
    mouse.y = (e.clientY / window.innerHeight - 0.5) * 0.7
  }
  window.addEventListener('pointermove', onMove, { passive: true })

  let last = 0
  function render(time: number) {
    const t = time / 1000
    const delta = Math.min(0.05, t - last)
    last = t
    camera.position.x += (mouse.x - camera.position.x) * 0.05
    camera.position.y += (4.6 - mouse.y - camera.position.y) * 0.05
    camera.position.z += (16.5 - camera.position.z) * 0.03
    camera.lookAt(0, 5.2, 0)
    const position = points.getAttribute('position')
    base.forEach((b, i) => position.setXYZ(i,
      b.x + Math.sin(t * b.speed + b.phase) * 0.6,
      b.y + Math.sin(t * b.speed * 0.7 + b.phase) * 0.9,
      b.z + Math.cos(t * b.speed + b.phase) * 0.5))
    position.needsUpdate = true
    for (const leaf of falling) {
      leaf.position.y -= leaf.userData.speed * delta * 2
      leaf.position.x += Math.sin(t + leaf.userData.phase) * 0.008
      leaf.rotation.z += leaf.userData.spin * delta
      if (leaf.position.y < -1.5) leaf.position.set((Math.random() - 0.5) * 22, 12 + Math.random() * 3, leaf.position.z)
    }
    tree.rotation.y = Math.sin(t * 0.1) * 0.04
    renderer.render(scene, camera)
  }

  // وقتی از صفحه بیرون است رندر نمی‌شود
  const visibility = new IntersectionObserver(([entry]) => renderer.setAnimationLoop(entry?.isIntersecting ? render : null))
  visibility.observe(container)

  const resize = new ResizeObserver(() => {
    camera.aspect = container.clientWidth / container.clientHeight
    camera.updateProjectionMatrix()
    renderer.setSize(container.clientWidth, container.clientHeight)
  })
  resize.observe(container)

  return () => {
    visibility.disconnect()
    resize.disconnect()
    window.removeEventListener('pointermove', onMove)
    renderer.setAnimationLoop(null)
    scene.traverse((object) => {
      const mesh = object as THREE.Mesh
      mesh.geometry?.dispose()
      for (const material of [mesh.material].flat()) material?.dispose()
    })
    sky.dispose()
    glow.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
    renderer.domElement.remove()
  }
}