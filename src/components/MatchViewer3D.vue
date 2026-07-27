<script setup>
// 3D match viewer (FM-style) — visualises the live match state from the
// existing sim: players drift with possession/momentum, score events
// trigger a scripted goal animation. Purely presentational.
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import * as THREE from 'three'

const props = defineProps({
  match: { type: Object, required: true },       // currentMatch ref object
  homeColor: { type: String, default: '#cc2031' },
  awayColor: { type: String, default: '#1e3a8a' }
})

const container = ref(null)
const supported = ref(true)

let renderer, scene, camera, rafId = 0, resizeObs
let players = [], ball, clock
let playCenter = new THREE.Vector3(0, 0, 0)
let seq = { mode: 'play', t: 0, from: new THREE.Vector3(), to: new THREE.Vector3(), side: 'home' }

// Field dims (AFL oval, metres-ish)
const FL = 80, FW = 58 // half-length, half-width

// Formation anchors [x, z] — home attacks +x (right), away mirrored
const BACKS = [[-72, 0], [-64, -14], [-64, 14], [-56, -28], [-56, 28], [-60, 0]]
const MIDS = [[-18, -24], [-6, -10], [0, 0], [6, 10], [18, 24], [-2, 28]]
const FWDS = [[52, 0], [44, -16], [44, 16], [60, -8], [60, 8], [68, 0]]
const INFLUENCE = { back: 0.35, mid: 0.8, fwd: 0.55 }

function buildField() {
  const g = new THREE.Group()

  // Grass
  const grass = new THREE.Mesh(
    new THREE.CircleGeometry(1, 96),
    new THREE.MeshLambertMaterial({ color: 0x2e7d32 })
  )
  grass.rotation.x = -Math.PI / 2
  grass.scale.set(FL + 4, FW + 4, 1)
  g.add(grass)

  // Mowing stripes (simple darker ellipse)
  const inner = new THREE.Mesh(
    new THREE.CircleGeometry(1, 96),
    new THREE.MeshLambertMaterial({ color: 0x2b7130 })
  )
  inner.rotation.x = -Math.PI / 2
  inner.position.y = 0.01
  inner.scale.set(FL - 18, FW - 18, 1)
  g.add(inner)

  const lineMat = new THREE.LineBasicMaterial({ color: 0xffffff })
  const mkRing = (rx, rz) => {
    const pts = []
    for (let i = 0; i <= 96; i++) {
      const a = (i / 96) * Math.PI * 2
      pts.push(new THREE.Vector3(Math.cos(a) * rx, 0.05, Math.sin(a) * rz))
    }
    return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat)
  }
  g.add(mkRing(FL, FW))          // boundary
  g.add(mkRing(6, 6))            // centre circle

  const mkRect = (cx, cz, w, h) => {
    const pts = [
      new THREE.Vector3(cx - w, 0.05, cz - h), new THREE.Vector3(cx + w, 0.05, cz - h),
      new THREE.Vector3(cx + w, 0.05, cz + h), new THREE.Vector3(cx - w, 0.05, cz + h),
      new THREE.Vector3(cx - w, 0.05, cz - h)
    ]
    return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat)
  }
  g.add(mkRect(0, 0, 22, 17))                 // centre square
  g.add(mkRect(FL - 15, 0, 15, 20))           // right goal square
  g.add(mkRect(-FL + 15, 0, 15, 20))          // left goal square

  // Goal posts (4 each end)
  const postMat = new THREE.MeshLambertMaterial({ color: 0xffffff })
  for (const side of [-1, 1]) {
    for (const [z, h] of [[-6.4, 8], [-3.2, 11], [3.2, 11], [6.4, 8]]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, h), postMat)
      post.position.set(side * FL, h / 2, z)
      g.add(post)
    }
  }
  return g
}

function buildPlayers() {
  const groups = [
    { anchors: BACKS, inf: INFLUENCE.back },
    { anchors: MIDS, inf: INFLUENCE.mid },
    { anchors: FWDS, inf: INFLUENCE.fwd }
  ]
  const geo = new THREE.CapsuleGeometry(1.1, 2.2, 4, 8)
  const out = []
  for (const side of ['home', 'away']) {
    const mirror = side === 'home' ? 1 : -1
    const mat = new THREE.MeshLambertMaterial({
      color: new THREE.Color(side === 'home' ? props.homeColor : props.awayColor)
    })
    for (const grp of groups) {
      for (const [ax, az] of grp.anchors) {
        const m = new THREE.Mesh(geo, mat)
        m.position.set(ax * mirror, 2.2, az)
        scene.add(m)
        out.push({
          mesh: m, side, inf: grp.inf,
          ax: ax * mirror, az,
          phase: Math.random() * Math.PI * 2,
          speed: 0.4 + Math.random() * 0.6
        })
      }
    }
  }
  return out
}

function triggerScore(side) {
  if (seq.mode === 'score') return
  seq.mode = 'score'
  seq.t = 0
  seq.side = side
  seq.from.copy(ball.position)
  // home attacks +x, so a home score finishes at the right goal mouth
  seq.to.set(side === 'home' ? FL - 1 : -FL + 1, 1.2, 0)
}

function animate() {
  rafId = requestAnimationFrame(animate)
  const dt = Math.min(clock.getDelta(), 0.1)
  const t = clock.elapsedTime
  const paused = props.match.paused

  if (!paused) {
    // Play centre drifts with momentum plus a slow wander
    const momentumX = (props.match.momentum / 100) * 55
    playCenter.x += ((momentumX + Math.sin(t * 0.35) * 18) - playCenter.x) * dt * 0.8
    playCenter.z += ((Math.cos(t * 0.27) * 22) - playCenter.z) * dt * 0.8

    if (seq.mode === 'score') {
      seq.t += dt / 1.1
      const k = Math.min(seq.t, 1)
      ball.position.lerpVectors(seq.from, seq.to, k)
      ball.position.y = 1.2 + Math.sin(k * Math.PI) * 12 // arc on the kick
      if (k >= 1) { seq.mode = 'reset'; seq.t = 0 }
    } else if (seq.mode === 'reset') {
      seq.t += dt / 0.8
      const k = Math.min(seq.t, 1)
      ball.position.lerpVectors(seq.to, new THREE.Vector3(0, 1.2, 0), k)
      if (k >= 1) seq.mode = 'play'
    } else {
      ball.position.x += (playCenter.x + Math.sin(t * 1.7) * 4 - ball.position.x) * dt * 2.5
      ball.position.z += (playCenter.z + Math.cos(t * 1.3) * 4 - ball.position.z) * dt * 2.5
      ball.position.y = 1.2 + Math.abs(Math.sin(t * 2.2)) * 1.5
    }

    // Players: drift toward anchor biased by play centre + individual jitter
    for (const p of players) {
      const bias = seq.mode === 'play' ? playCenter.x * p.inf : (seq.side === p.side ? seq.to.x * 0.6 : 0)
      const tx = p.ax + bias + Math.sin(t * p.speed + p.phase) * 4
      const tz = p.az + Math.cos(t * p.speed * 0.8 + p.phase) * 5
      p.mesh.position.x += (tx - p.mesh.position.x) * dt * 1.6
      p.mesh.position.z += (tz - p.mesh.position.z) * dt * 1.6
    }

    // Camera gently follows the ball laterally
    camera.position.x += (ball.position.x * 0.35 - camera.position.x) * dt * 1.5
    camera.lookAt(ball.position.x * 0.35, 0, 0)
  }

  renderer.render(scene, camera)
}

onMounted(() => {
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true })
  } catch (e) {
    supported.value = false
    return
  }
  const el = container.value
  renderer.setSize(el.clientWidth, el.clientHeight)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  el.appendChild(renderer.domElement)

  scene = new THREE.Scene()
  scene.background = new THREE.Color(0x0b1526)
  scene.fog = new THREE.Fog(0x0b1526, 180, 320)

  camera = new THREE.PerspectiveCamera(45, el.clientWidth / el.clientHeight, 0.1, 500)
  camera.position.set(0, 92, 120)
  camera.lookAt(0, 0, 0)

  scene.add(new THREE.HemisphereLight(0xffffff, 0x1a2f1a, 1.0))
  const sun = new THREE.DirectionalLight(0xffffff, 1.2)
  sun.position.set(40, 80, 60)
  scene.add(sun)

  scene.add(buildField())
  players = buildPlayers()
  ball = new THREE.Mesh(new THREE.SphereGeometry(1.0, 16, 16), new THREE.MeshLambertMaterial({ color: 0xf5f5f5 }))
  ball.position.set(0, 1.2, 0)
  scene.add(ball)

  clock = new THREE.Clock()
  resizeObs = new ResizeObserver(() => {
    if (!el.clientWidth) return
    camera.aspect = el.clientWidth / el.clientHeight
    camera.updateProjectionMatrix()
    renderer.setSize(el.clientWidth, el.clientHeight)
  })
  resizeObs.observe(el)
  animate()
})

onBeforeUnmount(() => {
  cancelAnimationFrame(rafId)
  resizeObs?.disconnect()
  renderer?.dispose()
})

// React to scores from the live sim
watch(() => [props.match.homeGoals, props.match.homeBehinds], (n, o) => {
  if (n[0] > o[0] || n[1] > o[1]) triggerScore('home')
})
watch(() => [props.match.awayGoals, props.match.awayBehinds], (n, o) => {
  if (n[0] > o[0] || n[1] > o[1]) triggerScore('away')
})
// Recentre at each new quarter
watch(() => props.match.quarter, () => { seq.mode = 'reset'; seq.t = 0 })
</script>

<template>
  <div class="match-viewer-3d">
    <div v-if="supported" ref="container" class="viewer-canvas"></div>
    <div v-else class="viewer-fallback">3D view unavailable in this browser — live commentary below.</div>
  </div>
</template>

<style scoped>
.match-viewer-3d {
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.12);
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.4);
  margin-bottom: 1.25rem;
}
.viewer-canvas {
  width: 100%;
  height: 420px;
  display: block;
}
.viewer-fallback {
  padding: 1rem;
  text-align: center;
  color: rgba(255, 255, 255, 0.6);
  background: rgba(0, 0, 0, 0.3);
  font-size: 0.85rem;
}
@media (max-width: 768px) {
  .viewer-canvas { height: 260px; }
}
</style>
