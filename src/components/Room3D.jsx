import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { footprint, roomScale, clamp } from '../lib/layoutUtils'
import { furnitureHeight, furnitureShape } from '../config/furniture3d'
import { findCatalogItem } from '../config/furnitureCatalog'

// Darken a hex color by a factor (for edges / seat backs).
function shade(hex, f) {
  const c = new THREE.Color(hex)
  c.multiplyScalar(f)
  return c
}

// Build a floating text label as a sprite.
function makeLabel(text) {
  const canvas = document.createElement('canvas')
  const pad = 16
  const font = 'bold 40px Inter, sans-serif'
  const ctx = canvas.getContext('2d')
  ctx.font = font
  const w = ctx.measureText(text).width + pad * 2
  canvas.width = w
  canvas.height = 64
  ctx.font = font
  ctx.fillStyle = 'rgba(15,23,42,0.82)'
  const r = 14
  ctx.beginPath()
  ctx.roundRect(0, 0, w, 64, r)
  ctx.fill()
  ctx.fillStyle = '#e2e8f0'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, pad, 34)
  const tex = new THREE.CanvasTexture(canvas)
  tex.anisotropy = 4
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false })
  const sprite = new THREE.Sprite(mat)
  sprite.scale.set((w / 64) * 1.4, 1.4, 1)
  sprite.renderOrder = 999
  return sprite
}

// Build a single furniture mesh group in LOCAL space (centered at origin,
// sitting on the floor). Uses unrotated width (x) and item.height (z depth).
function buildPiece(item, room) {
  const cat = findCatalogItem(room.room_type, item.type)
  const category = cat?.category
  const w = item.width
  const d = item.height
  // Grow height gently with the room so enlarged pieces don't look like slabs.
  const hScale = clamp(Math.sqrt(roomScale(room)), 1, 1.9)
  const h = furnitureHeight(item.type, category) * hScale
  const shape = furnitureShape(item.type)
  const color = item.color || '#c7d2fe'
  const group = new THREE.Group()

  const mkMat = (c) =>
    new THREE.MeshStandardMaterial({ color: new THREE.Color(c), roughness: 0.75, metalness: 0.05 })

  function addBox(bw, bh, bd, y, c, ox = 0, oz = 0) {
    const geo = new THREE.BoxGeometry(bw, bh, bd)
    const mesh = new THREE.Mesh(geo, mkMat(c))
    mesh.position.set(ox, y, oz)
    mesh.castShadow = true
    mesh.receiveShadow = true
    // crisp edges
    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(geo),
      new THREE.LineBasicMaterial({ color: shade(color, 0.55) })
    )
    mesh.add(edges)
    group.add(mesh)
    return mesh
  }

  if (shape === 'flat') {
    addBox(w, h, d, h / 2, color)
  } else if (shape === 'legs') {
    // table: thin top on 4 legs
    const topH = Math.min(0.3, h * 0.15)
    addBox(w, topH, d, h - topH / 2, color)
    const legH = h - topH
    const ls = 0.18
    const legC = shade(color, 0.7)
    const positions = [
      [-w / 2 + ls, d / 2 - ls],
      [w / 2 - ls, d / 2 - ls],
      [-w / 2 + ls, -d / 2 + ls],
      [w / 2 - ls, -d / 2 + ls],
    ]
    positions.forEach(([ox, oz]) => addBox(ls, legH, ls, legH / 2, legC, ox, oz))
  } else if (shape === 'seat') {
    // seat base + backrest at the "back" (-z)
    const seatH = h * 0.5
    addBox(w, seatH, d, seatH / 2, color)
    const backT = Math.min(0.4, d * 0.25)
    addBox(w, h - seatH, backT, seatH + (h - seatH) / 2, shade(color, 0.85), 0, -d / 2 + backT / 2)
  } else {
    addBox(w, h, d, h / 2, color)
  }

  return { group, top: h }
}

// Populate a group with all furniture pieces for the current layout.
function populate(root, items, room) {
  // clear previous
  while (root.children.length) {
    const c = root.children.pop()
    c.traverse?.((o) => {
      o.geometry?.dispose?.()
      if (o.material) {
        if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose())
        else o.material.dispose()
      }
    })
  }

  const L = Number(room.length)
  const W = Number(room.width)

  items.forEach((item) => {
    const { w: fw, h: fh } = footprint(item)
    const cx = item.x + fw / 2 - L / 2
    const cz = item.y + fh / 2 - W / 2
    const { group, top } = buildPiece(item, room)
    group.position.set(cx, 0, cz)
    group.rotation.y = -((item.rotation || 0) * Math.PI) / 180

    // label above the piece (in world space, so add to root not group)
    const label = makeLabel(item.label)
    label.position.set(cx, top + 1.1, cz)
    root.add(group)
    root.add(label)
  })
}

export default function Room3D({ room, items }) {
  const mountRef = useRef(null)
  const state = useRef({})
  const itemsRef = useRef(items)
  itemsRef.current = items
  const [autoRotate, setAutoRotate] = useState(true)

  const L = Number(room.length) || 10
  const W = Number(room.width) || 10

  // ---- init scene (depends on room size) ----
  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    const scene = new THREE.Scene()
    // premium vertical gradient backdrop
    {
      const c = document.createElement('canvas')
      c.width = 16
      c.height = 256
      const g = c.getContext('2d')
      const grad = g.createLinearGradient(0, 0, 0, 256)
      grad.addColorStop(0, '#1e293b')
      grad.addColorStop(0.55, '#131c2e')
      grad.addColorStop(1, '#0b1120')
      g.fillStyle = grad
      g.fillRect(0, 0, 16, 256)
      const tex = new THREE.CanvasTexture(c)
      tex.colorSpace = THREE.SRGBColorSpace
      scene.background = tex
    }
    scene.fog = new THREE.Fog('#0b1120', Math.max(L, W) * 2.2, Math.max(L, W) * 5)

    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 1000)
    const maxD = Math.max(L, W)
    camera.position.set(L * 0.75, maxD * 0.95, W * 1.1)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.domElement.style.display = 'block'
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    mount.appendChild(renderer.domElement)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.maxPolarAngle = Math.PI / 2.05
    controls.target.set(0, 1, 0)

    // ---- lighting ----
    scene.add(new THREE.HemisphereLight('#ffffff', '#334155', 0.9))
    const dir = new THREE.DirectionalLight('#fff7ed', 1.15)
    dir.position.set(L, maxD * 1.6, W)
    dir.castShadow = true
    dir.shadow.mapSize.set(1024, 1024)
    const s = maxD * 1.2
    dir.shadow.camera.left = -s
    dir.shadow.camera.right = s
    dir.shadow.camera.top = s
    dir.shadow.camera.bottom = -s
    scene.add(dir)
    const fill = new THREE.DirectionalLight('#93c5fd', 0.35)
    fill.position.set(-L, maxD, -W)
    scene.add(fill)

    // ---- floor ----
    const floorGeo = new THREE.PlaneGeometry(L, W)
    const floorMat = new THREE.MeshStandardMaterial({ color: '#cdb79a', roughness: 0.95 })
    const floor = new THREE.Mesh(floorGeo, floorMat)
    floor.rotation.x = -Math.PI / 2
    floor.receiveShadow = true
    scene.add(floor)

    // grid overlay
    const grid = new THREE.GridHelper(Math.max(L, W), Math.max(L, W), '#8a7a63', '#b6a488')
    grid.position.y = 0.02
    // clip grid to floor by scaling (approx) — leave as square helper
    scene.add(grid)

    // ---- walls (back + left, open corner faces the camera) ----
    const wallH = Math.max(7, maxD * 0.55)
    const wallMat = new THREE.MeshStandardMaterial({ color: '#e7e2da', roughness: 1, side: THREE.DoubleSide })
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(L, wallH, 0.2), wallMat)
    backWall.position.set(0, wallH / 2, -W / 2)
    backWall.receiveShadow = true
    scene.add(backWall)
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.2, wallH, W), wallMat)
    leftWall.position.set(-L / 2, wallH / 2, 0)
    leftWall.receiveShadow = true
    scene.add(leftWall)

    // ---- furniture root ----
    const furnitureRoot = new THREE.Group()
    scene.add(furnitureRoot)
    populate(furnitureRoot, itemsRef.current, room)

    // ---- resize ----
    const resize = () => {
      const w = mount.clientWidth
      const h = mount.clientHeight || Math.round(w * 0.66)
      if (w === 0 || h === 0) return
      renderer.setSize(w, h)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(mount)

    // ---- loop ----
    let raf
    const tick = () => {
      controls.autoRotate = state.current.autoRotate
      controls.autoRotateSpeed = 1.1
      controls.update()
      renderer.render(scene, camera)
      raf = requestAnimationFrame(tick)
    }
    tick()

    state.current = { scene, camera, renderer, controls, furnitureRoot, autoRotate: true }

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      controls.dispose()
      renderer.dispose()
      scene.traverse((o) => {
        o.geometry?.dispose?.()
        if (o.material) {
          if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose())
          else o.material.dispose()
        }
      })
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [L, W])

  // ---- update furniture when items change ----
  useEffect(() => {
    const st = state.current
    if (st.furnitureRoot) populate(st.furnitureRoot, items, room)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items])

  // ---- sync autorotate toggle ----
  useEffect(() => {
    state.current.autoRotate = autoRotate
  }, [autoRotate])

  return (
    <div className="relative">
      <div
        ref={mountRef}
        className="w-full overflow-hidden rounded-xl"
        style={{ height: 'min(60vh, 520px)', minHeight: 320 }}
      />
      <div className="pointer-events-none absolute left-3 top-3 rounded-lg bg-slate-900/70 px-2.5 py-1 text-xs text-slate-300 backdrop-blur">
        Drag to orbit · scroll to zoom
      </div>
      <button
        onClick={() => setAutoRotate((v) => !v)}
        className="absolute right-3 top-3 rounded-lg bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-100 backdrop-blur transition hover:bg-slate-800"
      >
        {autoRotate ? '⏸ Pause spin' : '▶ Auto-spin'}
      </button>
    </div>
  )
}
