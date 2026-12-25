// Pembuka: meja Zafira dilihat dari atas. Klik laptop → tutupnya terbuka → kamera masuk ke layar.
import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, OrbitControls, RoundedBox, SoftShadows } from '@react-three/drei'
import { EffectComposer, N8AO, Vignette } from '@react-three/postprocessing'
import * as THREE from 'three'
import { textureURL, blockIcon } from '../minecraft/textures'
import { clickSound, unlockAudio } from '../sound'
import { profile } from '../data'
import { fetchRecentRepos, prettify } from '../minecraft/github'
import { duckSound, keySound, mouseSound, lidSound, rollSound, bumpSound } from './deskSounds'
import { Door, LightSwitch, CeilingLamp, Bookshelf, ShoeRack, Frames, Fan, Sofa, FluffyRug, PirateFigure } from './Furniture'

// HP / tablet: kartu grafis lebih lemah & layar lebih redup → cahaya lebih terang, efek berat dimatikan
const isMobile =
  typeof window !== 'undefined' && (window.matchMedia?.('(pointer: coarse)').matches || window.innerWidth < 768)
const isId = typeof navigator !== 'undefined' && /^id|^ms/i.test(navigator.language || '')
const TXT = isId
  ? { hint: 'Geser untuk memutar meja · Klik laptop untuk membukanya', open: 'Buka aku', skip: 'Lewati →',
      loading: 'Menyiapkan meja…', enter: 'Klik layar laptop untuk masuk ke duniaku', bye: 'Terima kasih sudah mampir ke duniaku.', bye2: 'Semoga harimu menyenangkan. Mau ngobrol? Hubungi aku di sini:', again: 'Klik laptop untuk masuk lagi' }
  : { hint: 'Drag to spin the desk · Click the laptop to open it', open: 'Open me', skip: 'Skip →',
      loading: 'Setting up the desk…', enter: 'Click the laptop screen to enter my world', bye: 'Thanks for visiting my world.', bye2: 'Have a lovely day. Want to chat? Find me here:', again: 'Click the laptop to come back in' }

// ——— tekstur kanvas ———
function canvasTex(w, h, draw, { srgb = true } = {}) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c)
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

const loadImg = (src) =>
  new Promise((res) => {
    const i = new Image()
    i.onload = () => res(i)
    i.src = src
  })

function roundRect(g, x, y, w, h, r) {
  g.beginPath()
  g.moveTo(x + r, y)
  g.arcTo(x + w, y, x + w, y + h, r)
  g.arcTo(x + w, y + h, x, y + h, r)
  g.arcTo(x, y + h, x, y, r)
  g.arcTo(x, y, x + w, y, r)
  g.closePath()
}

function noise(g, w, h, base, amt) {
  g.fillStyle = base
  g.fillRect(0, 0, w, h)
  const d = g.getImageData(0, 0, w, h)
  for (let i = 0; i < d.data.length; i += 4) {
    const n = (Math.random() - 0.5) * amt
    d.data[i] += n
    d.data[i + 1] += n
    d.data[i + 2] += n
  }
  g.putImageData(d, 0, 0)
}

async function makeTextures() {
  await Promise.all([
    document.fonts.load('48px Caveat'),
    document.fonts.load('20px "Press Start 2P"'),
    document.fonts.load('20px "Pixelify Sans"'),
  ]).catch(() => {})
  const [dirt, grass] = await Promise.all([loadImg(textureURL('dirt')), loadImg(blockIcon('grass'))])

  const desk = canvasTex(1024, 1024, (g, w, h) => {
    noise(g, w, h, '#4a3224', 14)
    for (let i = 0; i < 160; i++) {
      const y = Math.random() * h
      g.strokeStyle = `rgba(${Math.random() < 0.5 ? '20,10,5' : '120,80,55'},${0.08 + Math.random() * 0.12})`
      g.lineWidth = 1 + Math.random() * 3
      g.beginPath()
      g.moveTo(0, y)
      for (let x = 0; x <= w; x += 64) g.lineTo(x, y + Math.sin(x / 140 + i) * 6)
      g.stroke()
    }
  })
  desk.wrapS = desk.wrapT = THREE.RepeatWrapping
  desk.repeat.set(2, 1.5)

  // desk mat hitam
  const mat = canvasTex(1536, 1000, (g, w, h) => {
    noise(g, w, h, '#5b3e2b', 14)
    g.strokeStyle = 'rgba(232,206,170,.55)'
    g.lineWidth = 5
    g.setLineDash([16, 10])
    roundRect(g, 14, 14, w - 28, h - 28, 30); g.stroke()
    g.setLineDash([])
    g.fillStyle = 'rgba(232,206,170,.35)'
    g.font = '26px "Press Start 2P"'
    g.fillText('git commit -m "hello world"', 60, h - 60)
  })

  // tutup laptop: silver polos + logo bulat "hp"
  const lid = canvasTex(1024, 692, (g, w, h) => {
    noise(g, w, h, '#a4a8af', 5)
    // serat aluminium tersikat
    for (let y = 0; y < h; y += 2) {
      g.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '0,0,0'},${Math.random() * 0.035})`
      g.fillRect(0, y, w, 1)
    }
    const gr = g.createLinearGradient(0, 0, w, h)
    gr.addColorStop(0, 'rgba(255,255,255,.06)')
    gr.addColorStop(0.5, 'rgba(255,255,255,0)')
    gr.addColorStop(1, 'rgba(255,255,255,.04)')
    g.fillStyle = gr
    g.fillRect(0, 0, w, h)
    g.save()
    g.translate(w / 2, h / 2)
    g.strokeStyle = 'rgba(95,99,108,.55)'
    g.lineWidth = 6
    g.beginPath(); g.arc(0, 0, 58, 0, Math.PI * 2); g.stroke()
    g.fillStyle = 'rgba(95,99,108,.6)'
    g.font = 'italic 700 68px Arial'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText('hp', 0, 2)
    g.restore()
  })

  // layar: tampilan pembuka dunia voxel (sama dengan layar tunggu di dalam)
  const screen = canvasTex(1024, 660, (g, w, h) => {
    g.imageSmoothingEnabled = false
    for (let x = 0; x < w; x += 64) for (let y = 0; y < h; y += 64) g.drawImage(dirt, x, y, 64, 64)
    g.fillStyle = 'rgba(0,0,0,.35)'
    g.fillRect(0, 0, w, h)
    g.drawImage(grass, w / 2 - 48, h / 2 - 130, 96, 96)
    g.textAlign = 'center'
    g.fillStyle = '#3f3f3f'
    g.font = '30px "Press Start 2P"'
    g.fillText("Zafira's World", w / 2 + 4, h / 2 + 34)
    g.fillStyle = '#fff'
    g.fillText("Zafira's World", w / 2, h / 2 + 30)
    g.fillStyle = '#e0e0e0'
    g.font = '26px "Pixelify Sans"'
    g.fillText(isId ? 'Klik layar untuk masuk' : 'Click the screen to enter', w / 2, h / 2 + 90)
  })

  // keyboard laptop
  const keys = canvasTex(1024, 600, (g, w, h) => {
    g.fillStyle = '#a2a6ad'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#222326'
    roundRect(g, 60, 40, w - 120, 330, 14); g.fill()
    g.fillStyle = '#2a2c30'
    for (let r = 0; r < 5; r++)
      for (let k = 0; k < 14; k++) {
        roundRect(g, 74 + k * 63, 54 + r * 62, 56, 54, 6)
        g.fill()
      }
    g.fillStyle = '#979ba2'
    roundRect(g, w / 2 - 170, 400, 340, 170, 14); g.fill()
  })

  // ID card (gelap, hanya teks)
  const card = canvasTex(520, 760, (g, w, h) => {
    g.fillStyle = '#1f2024'
    roundRect(g, 0, 0, w, h, 28); g.fill()
    g.fillStyle = '#34363c'
    g.beginPath(); g.arc(w / 2, 50, 20, 0, Math.PI * 2); g.fill()
    g.fillStyle = '#8b8e96'
    g.font = '600 24px Arial'
    g.textAlign = 'left'
    g.fillText('STUDENT', 48, 150)
    g.fillStyle = '#f1f1f3'
    g.font = '700 54px Arial'
    g.fillText('Zafira', 48, 470)
    g.fillText('Nur Kamila', 48, 530)
    g.fillStyle = '#8b8e96'
    g.font = '28px Arial'
    g.fillText('Informatics', 48, 590)
    g.fillStyle = '#c2c5cc'
    for (let i = 0; i < 26; i++) g.fillRect(48 + i * 12, 650, i % 3 ? 4 : 7, 50)
  })

  // HP (ponsel): layar kunci dengan jam pengunjung
  const now = new Date()
  const phone = canvasTex(400, 800, (g, w, h) => {
    g.fillStyle = '#0d0e11'
    roundRect(g, 0, 0, w, h, 50); g.fill()
    const gr = g.createRadialGradient(w / 2, h * 0.75, 20, w / 2, h * 0.75, h * 0.7)
    gr.addColorStop(0, 'rgba(90,100,130,.35)')
    gr.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = gr
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#e8e9ec'
    g.textAlign = 'center'
    g.font = '300 108px Arial'
    g.fillText(now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }), w / 2, 240)
    g.font = '28px Arial'
    g.fillStyle = '#9a9ca3'
    g.fillText(now.toLocaleDateString(isId ? 'id-ID' : 'en-US', { weekday: 'long', day: 'numeric', month: 'long' }), w / 2, 110)
  })

  // lantai kayu (papan memanjang)
  const floor = canvasTex(1024, 1024, (g, w, h) => {
    noise(g, w, h, '#8a6244', 12)
    for (let y = 0; y < h; y += 128) {
      g.fillStyle = `rgba(${y % 256 ? '40,25,15' : '90,60,40'},.18)`
      g.fillRect(0, y, w, 128)
      g.fillStyle = 'rgba(20,12,8,.5)'
      g.fillRect(0, y, w, 3)
      const off = (y / 128) % 2 ? 300 : 700
      g.fillRect(off, y, 3, 128)
    }
  })
  floor.wrapS = floor.wrapT = THREE.RepeatWrapping
  floor.repeat.set(3, 3)
  // pemandangan luar jendela: langit senja + siluet kota
  const sky = canvasTex(1024, 768, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h)
    gr.addColorStop(0, '#2b3a67')
    gr.addColorStop(0.55, '#c97b5a')
    gr.addColorStop(1, '#f2b880')
    g.fillStyle = gr
    g.fillRect(0, 0, w, h)
    g.fillStyle = 'rgba(255,255,255,.8)'
    for (let i = 0; i < 40; i++) g.fillRect(Math.random() * w, Math.random() * h * 0.35, 2, 2)
    g.fillStyle = '#2a2230'
    let x = 0
    while (x < w) {
      const bw = 50 + Math.random() * 90, bh = 120 + Math.random() * 260
      g.fillRect(x, h - bh, bw, bh)
      g.fillStyle = 'rgba(255,214,150,.75)'
      for (let wy = h - bh + 14; wy < h - 10; wy += 26)
        for (let wx = x + 10; wx < x + bw - 10; wx += 18) if (Math.random() < 0.35) g.fillRect(wx, wy, 7, 10)
      g.fillStyle = '#2a2230'
      x += bw + 6
    }
  })
  return { desk, mat, lid, screen, keys, card, phone, floor, sky }
}

// ——— musik dari speaker: video resmi "Pandangan Pertama" (RAN) via YouTube embed ———
const SONG_ID = 'DeWlw6jn-qw'
let ytPlayer = null
let ytReady = false
let ytStarted = false
let ytListener = () => {}
function loadYouTube(onState) {
  ytListener = onState // komponen terbaru yang menerima status putar
  if (ytStarted) return
  ytStarted = true
  const mount = () => {
    const el = document.createElement('div')
    el.style.cssText = 'position:fixed;left:-9999px;top:0;width:200px;height:120px;'
    document.body.appendChild(el)
    const inner = document.createElement('div')
    el.appendChild(inner)
    ytPlayer = new window.YT.Player(inner, {
      host: 'https://www.youtube-nocookie.com',
      videoId: SONG_ID,
      playerVars: { controls: 0, playsinline: 1, loop: 1, playlist: SONG_ID },
      events: {
        onReady: () => {
          ytReady = true
          if (import.meta.env.DEV) window.__deskYT = ytPlayer // untuk pengujian lokal
        },
        onStateChange: (e) => e.data === 0 && ytListener(false), // selesai → speaker mati
      },
    })
  }
  if (window.YT?.Player) return mount()
  const prev = window.onYouTubeIframeAPIReady
  window.onYouTubeIframeAPIReady = () => {
    prev?.()
    mount()
  }
  const tag = document.createElement('script')
  tag.src = 'https://www.youtube.com/iframe_api'
  document.head.appendChild(tag)
}
export function stopSong() {
  if (ytReady) ytPlayer.pauseVideo()
}

// ——— objek di meja ———
// props kursor & klik untuk benda kecil di meja
function clickable(onClick) {
  return {
    onClick: (e) => {
      e.stopPropagation()
      onClick()
    },
    onPointerOver: (e) => {
      e.stopPropagation()
      document.body.style.cursor = 'pointer'
    },
    onPointerOut: () => {
      document.body.style.cursor = ''
    },
  }
}
// pantulan singkat setelah diklik (0 → naik → 0)
const bounce = (t0, dur = 0.45) => {
  if (!t0) return 0
  const t = (performance.now() - t0) / 1000 / dur
  return t >= 1 ? 0 : Math.sin(t * Math.PI) * (1 - t)
}
const HINGE_Z = -1.15
const OPEN_ANGLE = (105 * Math.PI) / 180
const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
const clamp01 = (x) => Math.max(0, Math.min(1, x))

// anim.current = { type: 'open' | 'close', t0 }  (close: kamera mundur dulu 1,5 dtk, lalu tutup menutup)
function lidAmount(anim) {
  const a = anim.current
  if (!a) return 0
  const t = performance.now() - a.t0
  if (a.type === 'open') return easeInOut(clamp01(t / 1100))
  if (a.type === 'dive') return 1
  return 1 - easeInOut(clamp01((t - 1500) / 1000))
}

function Laptop({ tex, anim, busy, onClick, hovered, setHovered }) {
  const closedSound = useRef(null)
  const lid = useRef()
  const group = useRef()
  const screenMat = useRef()
  useFrame((_, dt) => {
    const k = lidAmount(anim)
    lid.current.rotation.x = -OPEN_ANGLE * k
    const a = anim.current
    if (a?.type === 'close' && k === 0 && closedSound.current !== a && performance.now() - a.t0 > 2400) {
      closedSound.current = a
      lidSound()
    }
    if (screenMat.current) screenMat.current.emissiveIntensity = 0.15 + 0.85 * k
    const lift = hovered && !busy ? 0.06 : 0
    group.current.position.y += (lift - group.current.position.y) * Math.min(1, dt * 10)
  })
  return (
    <group
      ref={group}
      position={[0, 0, 0.1]}
      onClick={(e) => {
        e.stopPropagation()
        onClick()
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        setHovered(true)
      }}
      onPointerOut={() => setHovered(false)}
    >
      {/* badan & keyboard */}
      <RoundedBox args={[3.4, 0.14, 2.3]} radius={0.06} position={[0, 0.07, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#9fa3aa" metalness={0.7} roughness={0.38} />
      </RoundedBox>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.1405, 0]}>
        <planeGeometry args={[3.3, 2.2]} />
        <meshStandardMaterial map={tex.keys} metalness={0.5} roughness={0.42} />
      </mesh>
      {/* tutup (berengsel di belakang) */}
      <group ref={lid} position={[0, 0.14, HINGE_Z]}>
        <RoundedBox args={[3.4, 0.08, 2.3]} radius={0.04} position={[0, 0.04, 1.15]} castShadow>
          <meshStandardMaterial color="#9fa3aa" metalness={0.7} roughness={0.38} />
        </RoundedBox>
        <mesh rotation-x={-Math.PI / 2} position={[0, 0.0815, 1.15]}>
          <planeGeometry args={[3.3, 2.23]} />
          <meshStandardMaterial map={tex.lid} metalness={0.55} roughness={0.42} />
        </mesh>
        {/* layar di sisi dalam tutup */}
        <mesh rotation-x={Math.PI / 2} position={[0, -0.002, 1.15]}>
          <planeGeometry args={[3.36, 2.24]} />
          <meshBasicMaterial color="#111" />
        </mesh>
        <mesh rotation-x={Math.PI / 2} position={[0, -0.004, 1.17]}>
          <planeGeometry args={[3.1, 1.998]} />
          <meshStandardMaterial ref={screenMat} map={tex.screen} emissive="#ffffff" emissiveMap={tex.screen} emissiveIntensity={0.15} />
        </mesh>
      </group>
    </group>
  )
}

// ID card dalam holder plastik, klip logam, dan tali yang tersambung
function IdCard({ map }) {
  const lanyard = useMemo(() => {
    // koordinat lokal kartu: bagian atas kartu ada di z negatif
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.05, -1.12),
      new THREE.Vector3(-0.15, 0.03, -1.45),
      new THREE.Vector3(-0.7, 0.03, -1.7),
      new THREE.Vector3(-1.6, 0.03, -1.45),
      new THREE.Vector3(-2.55, 0.03, -1.3),
      new THREE.Vector3(-2.75, -1.2, -1.25),
      new THREE.Vector3(-2.8, -3.2, -1.2),
    ])
    const g = new THREE.TubeGeometry(curve, 80, 0.1, 10, false)
    g.scale(1, 0.22, 1)
    return g
  }, [])
  return (
    <group position={[-4.2, 0, 1.15]} rotation-y={0.22}>
      {/* holder plastik */}
      <RoundedBox args={[1.42, 0.05, 2.05]} radius={0.02} position={[0, 0.03, 0.02]} castShadow receiveShadow>
        <meshPhysicalMaterial color="#ffffff" transparent opacity={0.22} roughness={0.15} metalness={0} clearcoat={1} />
      </RoundedBox>
      {/* kartu */}
      <mesh position={[0, 0.028, 0.05]} castShadow>
        <boxGeometry args={[1.3, 0.02, 1.9]} />
        <meshStandardMaterial color="#1f2024" roughness={0.5} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.0385, 0.05]}>
        <planeGeometry args={[1.3, 1.9]} />
        <meshStandardMaterial map={map} roughness={0.45} />
      </mesh>
      {/* klip logam */}
      <mesh position={[0, 0.06, -1.02]} castShadow>
        <boxGeometry args={[0.32, 0.05, 0.16]} />
        <meshStandardMaterial color="#b8bcc4" metalness={0.9} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.07, -1.12]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.08, 0.022, 10, 20]} />
        <meshStandardMaterial color="#b8bcc4" metalness={0.9} roughness={0.25} />
      </mesh>
      <mesh geometry={lanyard} castShadow receiveShadow>
        <meshStandardMaterial color="#7a5236" roughness={0.85} />
      </mesh>
    </group>
  )
}

function Coffee() {
  return (
    <group position={[4.5, 0, -1.7]}>
      <mesh position={[0, 0.5, 0]} castShadow>
        <cylinderGeometry args={[0.55, 0.5, 1.0, 48, 1, true]} />
        <meshStandardMaterial color="#9a5a3a" roughness={0.45} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.5, 0.5, 0.04, 48]} />
        <meshStandardMaterial color="#9a5a3a" />
      </mesh>
      <mesh position={[0, 0.88, 0]}>
        <cylinderGeometry args={[0.52, 0.52, 0.01, 48]} />
        <meshStandardMaterial color="#2a170d" roughness={0.2} />
      </mesh>
      <mesh position={[0.62, 0.5, 0]} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.24, 0.06, 12, 24]} />
        <meshStandardMaterial color="#9a5a3a" roughness={0.45} />
      </mesh>
    </group>
  )
}

function Plant() {
  const leaves = useMemo(
    () => Array.from({ length: 11 }, (_, i) => ({ a: (i / 11) * Math.PI * 2, tilt: 0.5 + (i % 3) * 0.25, s: 0.85 + (i % 4) * 0.12 })),
    [],
  )
  return (
    <group position={[2.65, 0, -2.15]}>
      <mesh position={[0, 0.28, 0]} castShadow>
        <cylinderGeometry args={[0.42, 0.34, 0.56, 32]} />
        <meshStandardMaterial color="#b0603e" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.555, 0]}>
        <cylinderGeometry args={[0.39, 0.39, 0.02, 32]} />
        <meshStandardMaterial color="#3a2a1e" roughness={1} />
      </mesh>
      {leaves.map((l, i) => (
        <mesh key={i} position={[Math.cos(l.a) * 0.12, 0.62, Math.sin(l.a) * 0.12]} rotation={[0, -l.a, l.tilt]} castShadow>
          <group>
            <mesh position={[0.26 * l.s, 0.12, 0]} scale={[0.32 * l.s, 0.07, 0.13]}>
              <sphereGeometry args={[1, 16, 10]} />
              <meshStandardMaterial color={i % 2 ? '#4f8a4b' : '#5f9c55'} roughness={0.6} />
            </mesh>
          </group>
        </mesh>
      ))}
    </group>
  )
}

// papan tulis bersandar di dinding depan meja: repo GitHub yang terakhir di-push
const ago = (iso) => {
  const d = Math.max(0, Math.round((Date.now() - new Date(iso)) / 86400000))
  if (isId) return d === 0 ? 'hari ini' : d === 1 ? 'kemarin' : `${d} hari lalu`
  return d === 0 ? 'today' : d === 1 ? 'yesterday' : `${d} days ago`
}
function Whiteboard({ onReady }) {
  const [map, setMap] = useState(null)
  useEffect(() => {
    let alive = true
    fetchRecentRepos().then((repos) => {
      if (!alive) return
      const t = canvasTex(1600, 760, (g, w, h) => {
        noise(g, w, h, '#f4f5f2', 4)
        // sisa coretan yang sudah dihapus
        g.strokeStyle = 'rgba(80,90,120,.06)'
        g.lineWidth = 26
        for (let i = 0; i < 5; i++) {
          g.beginPath()
          g.moveTo(100 + i * 260, 120 + (i % 2) * 300)
          g.bezierCurveTo(300 + i * 200, 60, 500 + i * 120, 500, 800 + i * 140, 300)
          g.stroke()
        }
        g.fillStyle = '#1f3a7a'
        g.font = '700 84px Caveat'
        g.fillText(isId ? 'Baru di-push ke GitHub' : 'Recently pushed on GitHub', 80, 120)
        g.strokeStyle = '#c0392b'
        g.lineWidth = 6
        g.beginPath(); g.moveTo(80, 145); g.quadraticCurveTo(500, 160, 900, 140); g.stroke()
        ;(repos || []).slice(0, 5).forEach((r, i) => {
          const y = 240 + i * 100
          g.fillStyle = '#1d1d1f'
          g.font = '700 60px Caveat'
          g.fillText('✓ ' + prettify(r.name), 100, y)
          g.fillStyle = '#5b6170'
          g.font = '46px Caveat'
          const meta = [r.language, r.pushedAt && ago(r.pushedAt)].filter(Boolean).join(' · ')
          g.fillText(meta, 1000, y)
        })
        g.fillStyle = '#2c6b3f'
        g.font = '700 50px Caveat'
        g.fillText('github.com/zafiranurkamila', 100, h - 50)
      })
      setMap(t)
      onReady?.()
    })
    return () => {
      alive = false
    }
  }, [])
  return (
    <group position={[0, 0, -4.9]} rotation-x={-0.42}>
      <RoundedBox args={[7.6, 3.7, 0.14]} radius={0.05} position={[0, 1.85, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#b9bcc2" metalness={0.7} roughness={0.35} />
      </RoundedBox>
      <mesh position={[0, 1.88, 0.075]}>
        <planeGeometry args={[7.3, 3.45]} />
        <meshStandardMaterial key={map ? 'board' : 'blank'} map={map} color={map ? '#ffffff' : '#f4f5f2'} roughness={0.25} />
      </mesh>
      {/* magnet & spidol */}
      {[[-3.3, 3.35, '#2f6db5'], [3.25, 3.3, '#3a8f57']].map(([x, y, c]) => (
        <mesh key={x} position={[x, y, 0.1]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.09, 0.09, 0.05, 20]} />
          <meshStandardMaterial color={c} />
        </mesh>
      ))}
      <mesh position={[0, 0.12, 0.16]}>
        <boxGeometry args={[3, 0.06, 0.25]} />
        <meshStandardMaterial color="#a9acb2" metalness={0.6} roughness={0.4} />
      </mesh>
      {['#1d1d1f', '#2f6db5', '#c0392b'].map((c, i) => (
        <mesh key={c} position={[-0.6 + i * 0.5, 0.2, 0.18]} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.05, 0.05, 0.45, 12]} />
          <meshStandardMaterial color={c} roughness={0.5} />
        </mesh>
      ))}
    </group>
  )
}

function Speaker({ playing, onToggle }) {
  const g = useRef()
  const ring = useRef()
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const beat = playing ? Math.abs(Math.sin(t * 4.2)) * 0.05 : 0
    if (g.current) g.current.scale.set(1 + beat, 1 - beat * 0.5, 1 + beat)
    if (ring.current) ring.current.emissiveIntensity = playing ? 0.6 + Math.abs(Math.sin(t * 4.2)) * 1.2 : 0.05
  })
  return (
    <group ref={g} position={[-3.9, 0, 3.25]} {...clickable(onToggle)}>
      <mesh position={[0, 0.45, 0]} castShadow>
        <cylinderGeometry args={[0.45, 0.45, 0.9, 40]} />
        <meshStandardMaterial color="#3d2f26" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.905, 0]}>
        <cylinderGeometry args={[0.43, 0.43, 0.02, 40]} />
        <meshStandardMaterial color="#1e1915" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.92, 0]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[0.3, 0.34, 40]} />
        <meshStandardMaterial ref={ring} color="#f3e2c4" emissive="#ffd9a0" emissiveIntensity={0.05} />
      </mesh>
      <mesh position={[0, 0.925, 0]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.07, 24]} />
        <meshStandardMaterial color="#d8c6a6" />
      </mesh>
    </group>
  )
}

// saat musik diputar: resolusi 1x dan bayangan tidak dihitung ulang tiap frame, supaya lagu tidak tersendat
function LiteMode({ on }) {
  const { gl, setDpr } = useThree()
  useEffect(() => {
    setDpr(on ? 1 : Math.min(window.devicePixelRatio, 1.5))
    gl.shadowMap.autoUpdate = !on
    gl.shadowMap.needsUpdate = true
  }, [on, gl, setDpr])
  // benda yang memantul tetap perlu bayangan baru sesekali
  useFrame(({ clock }) => {
    if (on && Math.floor(clock.elapsedTime * 4) !== Math.floor((clock.elapsedTime - 0.02) * 4)) gl.shadowMap.needsUpdate = true
  })
  return null
}

// ——— ruang belajar di sekitar meja (dinding hanya terlihat dari dalam) ———
const FLOOR_Y = -7.5
// skala: 1 unit ≈ 10 cm (laptop 34 cm, meja setinggi 75 cm, dinding ±2,9 m)
const ROOM = { x0: -15, x1: 15, z0: -6.9, z1: 22, top: 21.5 }
function Wall({ w, h, position, rotation, color = '#6a5747' }) {
  return (
    <mesh position={position} rotation={rotation} receiveShadow>
      <planeGeometry args={[w, h]} />
      <meshStandardMaterial color={color} roughness={0.95} />
    </mesh>
  )
}
// benda yang menempel di dinding ikut hilang saat kamera berada di luar dinding itu
function OnWall({ side, children }) {
  const g = useRef()
  useFrame(({ camera }) => {
    if (!g.current) return
    const c = camera.position
    g.current.visible =
      side === 'right' ? c.x < ROOM.x1 - 0.3 : side === 'left' ? c.x > ROOM.x0 + 0.3 : c.z > ROOM.z0 + 0.3
  })
  return <group ref={g}>{children}</group>
}

function Room({ tex, ceilingOn, onSwitch, controls }) {
  const W = ROOM.x1 - ROOM.x0, D = ROOM.z1 - ROOM.z0, H = ROOM.top - FLOOR_Y
  const midY = (ROOM.top + FLOOR_Y) / 2
  const midZ = (ROOM.z0 + ROOM.z1) / 2
  // meja: daun meja + kaki
  const top = { x: 7.2, z0: -5.4, z1: 4.7 }
  const legs = [[-top.x + 0.5, top.z0 + 0.5], [top.x - 0.5, top.z0 + 0.5], [-top.x + 0.5, top.z1 - 0.5], [top.x - 0.5, top.z1 - 0.5]]
  return (
    <group>
      {/* daun meja */}
      <mesh position={[0, -0.25, (top.z0 + top.z1) / 2]} receiveShadow castShadow>
        <boxGeometry args={[top.x * 2, 0.5, top.z1 - top.z0]} />
        <meshStandardMaterial color="#3d2a1e" roughness={0.8} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.001, (top.z0 + top.z1) / 2]} receiveShadow>
        <planeGeometry args={[top.x * 2, top.z1 - top.z0]} />
        <meshStandardMaterial map={tex.desk} roughness={0.85} />
      </mesh>
      {legs.map(([x, z]) => (
        <mesh key={x + ':' + z} position={[x, (FLOOR_Y - 0.5) / 2, z]} castShadow>
          <boxGeometry args={[0.45, -FLOOR_Y - 0.5, 0.45]} />
          <meshStandardMaterial color="#2a1d15" roughness={0.7} />
        </mesh>
      ))}
      {/* lantai & karpet */}
      <mesh rotation-x={-Math.PI / 2} position={[0, FLOOR_Y, midZ]} receiveShadow>
        <planeGeometry args={[W, D]} />
        <meshStandardMaterial map={tex.floor} roughness={0.8} />
      </mesh>
      <FluffyRug position={[0, 0, 7.5]} radius={7} />
      {/* dinding belakang, kiri, kanan (menghadap ke dalam) */}
      <Wall w={W} h={H} position={[0, midY, ROOM.z0]} />
      <Wall w={D} h={H} position={[ROOM.x0, midY, midZ]} rotation={[0, Math.PI / 2, 0]} color="#625040" />
      <Wall w={D} h={H} position={[ROOM.x1, midY, midZ]} rotation={[0, -Math.PI / 2, 0]} color="#625040" />
      {/* plint */}
      <mesh position={[0, FLOOR_Y + 0.3, ROOM.z0 + 0.05]}>
        <boxGeometry args={[W, 0.6, 0.1]} />
        <meshStandardMaterial color="#2a1f19" />
      </mesh>
      {/* jendela di dinding kanan */}
      <OnWall side="right">
      <group position={[ROOM.x1 - 0.02, FLOOR_Y + 14, (ROOM.z0 + ROOM.z1) / 2]} rotation-y={-Math.PI / 2} scale={1.5}>
        <mesh>
          <planeGeometry args={[8, 6.2]} />
          <meshBasicMaterial map={tex.sky} toneMapped={false} />
        </mesh>
        {[[0, 3.1, 8.4, 0.3], [0, -3.1, 8.4, 0.3], [-4.05, 0, 0.3, 6.5], [4.05, 0, 0.3, 6.5], [0, 0, 0.18, 6.2], [0, 0, 8, 0.18]].map(([x, y, w, h], i) => (
          <mesh key={i} position={[x, y, 0.08]}>
            <boxGeometry args={[w, h, 0.2]} />
            <meshStandardMaterial color="#e8dccb" roughness={0.6} />
          </mesh>
        ))}
        <mesh position={[0, -3.35, 0.35]}>
          <boxGeometry args={[8.8, 0.18, 0.7]} />
          <meshStandardMaterial color="#e8dccb" roughness={0.6} />
        </mesh>
      </group>
      </OnWall>
      {/* cahaya senja dari jendela */}
      <pointLight position={[ROOM.x1 - 2, FLOOR_Y + 14, (ROOM.z0 + ROOM.z1) / 2]} intensity={40} distance={34} decay={1.5} color="#ffb98a" />
      <hemisphereLight args={['#ffd9b5', '#3a2a20', 0.4]} />
      <Chair controls={controls} />
      {/* perabot */}
      <OnWall side="left">
        <Door x={ROOM.x0} z={9} s={2.1} />
        <LightSwitch x={ROOM.x0} z={2.6} y={12} on={ceilingOn} onToggle={onSwitch} />
        <ShoeRack x={ROOM.x0} z={18} s={1.6} />
      </OnWall>
      <CeilingLamp position={[-9.5, 17, 16]} on={ceilingOn} />
      <OnWall side="back">
        <Bookshelf position={[-11.6, 0, -5.6]} s={1.9} />
        <Frames z={ROOM.z0} />
      </OnWall>
      <Fan position={[12.2, 0, 17.2, -2.6]} s={1.8} />
      <Sofa position={[0, 0, 17.6]} s={2} />
    </group>
  )
}

// kursi beroda: tahan & geser di lantai
const FLOOR_PLANE = new THREE.Plane(new THREE.Vector3(0, 1, 0), -FLOOR_Y)
function Chair({ controls }) {
  const fabric = <meshStandardMaterial color="#2f2b2a" roughness={0.9} />
  const metal = <meshStandardMaterial color="#1c1c1f" metalness={0.6} roughness={0.35} />
  const g = useRef()
  const drag = useRef(null) // selisih titik pegang terhadap posisi kursi
  const target = useRef(null) // titik tujuan saat ditarik
  const vel = useRef(new THREE.Vector2())
  const lastBump = useRef(0)
  const hit = useMemo(() => new THREE.Vector3(), [])
  const R = 2.3 // jari-jari kaki kursi
  // penghalang: kotak [x0, x1, z0, z1] dan lingkaran [x, z, r]
  const boxes = [
    [-9.2, 9.2, 13.9, 21.5], // sofa
    [ROOM.x0, ROOM.x0 + 2.8, 14.9, 21.5], // rak sepatu
  ]
  const circles = [
    [12.2, 17.2, 2.1], // kipas
    [-6.7, 4.2, 0.35], // kaki meja kiri depan
    [6.7, 4.2, 0.35], // kaki meja kanan depan
  ]
  const bump = (n, speed) => {
    const now = performance.now()
    if (speed > 2 && now - lastBump.current > 180) {
      lastBump.current = now
      bumpSound(speed / 18)
    }
  }
  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 1 / 30)
    const p = g.current.position
    const v = vel.current
    if (target.current) {
      // ikut ke titik tarik dengan pegas
      v.x += ((target.current.x - p.x) * 14 - v.x) * Math.min(1, dt * 10)
      v.y += ((target.current.y - p.z) * 14 - v.y) * Math.min(1, dt * 10)
    } else {
      // meluncur lalu berhenti (gesekan roda)
      v.multiplyScalar(Math.exp(-2.6 * dt))
      if (v.length() < 0.05) v.set(0, 0)
    }
    const speed = v.length()
    // langkah kecil supaya kursi yang cepat tidak menembus penghalang
    const steps = Math.max(1, Math.ceil((speed * dt) / 0.3))
    let x = p.x, z = p.z
    const push = (cx, cz, minDist) => {
      const dx = x - cx, dz = z - cz
      const d = Math.hypot(dx, dz)
      if (d >= minDist || d < 1e-6) return
      const nx = dx / d, nz = dz / d
      x = cx + nx * minDist
      z = cz + nz * minDist
      const vn = v.x * nx + v.y * nz
      if (vn < 0) {
        bump(0, -vn)
        v.x -= 1.45 * vn * nx
        v.y -= 1.45 * vn * nz
      }
    }
    for (let i = 0; i < steps; i++) {
      x += (v.x * dt) / steps
      z += (v.y * dt) / steps
      // dinding & tepi depan meja
      const lim = [ROOM.x0 + R, ROOM.x1 - R, 4.2, ROOM.z1 - R]
      if (x < lim[0]) { x = lim[0]; bump(0, Math.abs(v.x)); v.x = Math.abs(v.x) * 0.45 }
      if (x > lim[1]) { x = lim[1]; bump(0, Math.abs(v.x)); v.x = -Math.abs(v.x) * 0.45 }
      if (z < lim[2]) { z = lim[2]; bump(0, Math.abs(v.y)); v.y = Math.abs(v.y) * 0.45 }
      if (z > lim[3]) { z = lim[3]; bump(0, Math.abs(v.y)); v.y = -Math.abs(v.y) * 0.45 }
      for (const [x0, x1, z0, z1] of boxes) {
        if (x > x0 && x < x1 && z > z0 && z < z1) {
          // terlanjur di dalam kotak: keluarkan lewat sisi terdekat
          const pen = [x - x0, x1 - x, z - z0, z1 - z]
          const k = pen.indexOf(Math.min(...pen))
          const n = [[-1, 0], [1, 0], [0, -1], [0, 1]][k]
          x = k === 0 ? x0 - R : k === 1 ? x1 + R : x
          z = k === 2 ? z0 - R : k === 3 ? z1 + R : z
          const vn = v.x * n[0] + v.y * n[1]
          if (vn < 0) {
            bump(0, -vn)
            v.x -= 1.45 * vn * n[0]
            v.y -= 1.45 * vn * n[1]
          }
        } else push(THREE.MathUtils.clamp(x, x0, x1), THREE.MathUtils.clamp(z, z0, z1), R)
      }
      for (const [cx, cz, r] of circles) push(cx, cz, R + r)
    }
    // saat ditarik, titik tujuan juga tidak boleh berada di dalam penghalang
    if (target.current) {
      for (const [x0, x1, z0, z1] of boxes) {
        const t = target.current
        if (t.x > x0 - R && t.x < x1 + R && t.y > z0 - R && t.y < z1 + R) t.y = Math.min(t.y, z0 - R)
      }
    }
    // kursi sedikit berputar mengikuti gerak
    g.current.rotation.y += v.x * dt * 0.08
    p.set(x, FLOOR_Y, z)
    if (import.meta.env.DEV) window.__chair = { x, z, speed } // untuk pengujian lokal
    rollSound(drag.current || speed > 0.3 ? speed : 0)
  })
  const onDown = (e) => {
    e.stopPropagation()
    if (!e.ray.intersectPlane(FLOOR_PLANE, hit)) return
    drag.current = { dx: g.current.position.x - hit.x, dz: g.current.position.z - hit.z }
    target.current = new THREE.Vector2(g.current.position.x, g.current.position.z)
    e.target.setPointerCapture?.(e.pointerId)
    if (controls.current) controls.current.enabled = false
    document.body.style.cursor = 'grabbing'
  }
  const onMove = (e) => {
    if (!drag.current || !e.ray.intersectPlane(FLOOR_PLANE, hit)) return
    e.stopPropagation()
    target.current.set(hit.x + drag.current.dx, hit.z + drag.current.dz)
  }
  const onUp = (e) => {
    if (!drag.current) return
    e.stopPropagation()
    drag.current = null
    target.current = null // lepas → kursi meluncur sendiri
    e.target.releasePointerCapture?.(e.pointerId)
    if (controls.current) controls.current.enabled = true
    document.body.style.cursor = 'grab'
  }
  return (
    <group
      ref={g}
      position={[0.3, FLOOR_Y, 8]}
      rotation-y={0.15}
      scale={1.4}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerOver={(e) => {
        e.stopPropagation()
        if (!drag.current) document.body.style.cursor = 'grab'
      }}
      onPointerOut={() => {
        if (!drag.current) document.body.style.cursor = ''
      }}
    >
      {/* kaki bintang + roda */}
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2
        return (
          <group key={i} rotation-y={a}>
            <mesh position={[0.9, 0.35, 0]} rotation-z={-0.12} castShadow>
              <boxGeometry args={[1.8, 0.16, 0.22]} />
              {metal}
            </mesh>
            <mesh position={[1.75, 0.14, 0]}>
              <sphereGeometry args={[0.14, 12, 10]} />
              {metal}
            </mesh>
          </group>
        )
      })}
      <mesh position={[0, 1.6, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.18, 2.6, 16]} />
        {metal}
      </mesh>
      {/* dudukan */}
      <RoundedBox args={[3.2, 0.55, 3]} radius={0.22} position={[0, 3.1, 0]} castShadow receiveShadow>
        {fabric}
      </RoundedBox>
      {/* sandaran (di sisi menjauhi meja) */}
      <mesh position={[0, 4.2, 1.35]} castShadow>
        <boxGeometry args={[0.3, 2.2, 0.2]} />
        {metal}
      </mesh>
      <RoundedBox args={[3.1, 3.4, 0.45]} radius={0.2} position={[0, 5.8, 1.5]} rotation-x={0.12} castShadow>
        {fabric}
      </RoundedBox>
      {/* sandaran tangan */}
      {[-1.7, 1.7].map((x) => (
        <group key={x}>
          <mesh position={[x, 3.9, 0.2]}>
            <boxGeometry args={[0.14, 1.2, 0.14]} />
            {metal}
          </mesh>
          <RoundedBox args={[0.35, 0.18, 1.6]} radius={0.06} position={[x, 4.5, 0.1]} castShadow>
            {fabric}
          </RoundedBox>
        </group>
      ))}
    </group>
  )
}

// batang lurus dari titik a ke b
function Rod({ a, b, r = 0.06, color = '#2b2622' }) {
  const { pos, quat, len } = useMemo(() => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b)
    const dir = B.clone().sub(A)
    return {
      pos: A.clone().add(B).multiplyScalar(0.5),
      len: dir.length(),
      quat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()),
    }
  }, [a, b])
  return (
    <mesh position={pos} quaternion={quat} castShadow>
      <cylinderGeometry args={[r, r, len, 16]} />
      <meshStandardMaterial color={color} metalness={0.5} roughness={0.45} />
    </mesh>
  )
}

// lampu belajar: cahaya oranye hangat menyorot laptop & keyboard
const LAMP_BASE = [-3.1, 0, -3.1]
const LAMP_ELBOW = [-2.9, 2.6, -2.7]
const LAMP_HEAD = [-1.35, 3.5, -1.25]
const LAMP_AIM = new THREE.Vector3(0.2, 0, 1.5)
function DeskLamp({ on, onToggle }) {
  const light = useRef()
  const head = useRef()
  const { scene } = useThree()
  const target = useMemo(() => {
    const o = new THREE.Object3D()
    o.position.copy(LAMP_AIM)
    return o
  }, [])
  useEffect(() => {
    scene.add(target)
    if (light.current) light.current.target = target
    if (head.current) head.current.lookAt(LAMP_AIM)
    return () => scene.remove(target)
  }, [scene, target])
  return (
    <group {...clickable(onToggle)}>
      <mesh position={[LAMP_BASE[0], 0.05, LAMP_BASE[2]]} castShadow receiveShadow>
        <cylinderGeometry args={[0.55, 0.6, 0.1, 40]} />
        <meshStandardMaterial color="#2b2622" metalness={0.5} roughness={0.45} />
      </mesh>
      <Rod a={[LAMP_BASE[0], 0.08, LAMP_BASE[2]]} b={LAMP_ELBOW} />
      <mesh position={LAMP_ELBOW}>
        <sphereGeometry args={[0.1, 16, 12]} />
        <meshStandardMaterial color="#3a332d" metalness={0.6} roughness={0.4} />
      </mesh>
      <Rod a={LAMP_ELBOW} b={LAMP_HEAD} />
      {/* kap lampu menghadap ke laptop (sumbu -z dari lookAt diputar ke depan) */}
      <group ref={head} position={LAMP_HEAD}>
        <mesh rotation-x={Math.PI / 2} position={[0, 0, 0.22]} castShadow>
          <cylinderGeometry args={[0.22, 0.5, 0.55, 32, 1, true]} />
          <meshStandardMaterial color="#2b2622" metalness={0.4} roughness={0.5} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0, 0.32]}>
          <sphereGeometry args={[0.16, 20, 14]} />
          <meshStandardMaterial color="#fff1d6" emissive="#ffb35c" emissiveIntensity={on ? 3 : 0} toneMapped={!on} />
        </mesh>
      </group>
      <spotLight
        ref={light}
        position={LAMP_HEAD}
        angle={0.62}
        penumbra={0.75}
        intensity={on ? 42 : 0}
        distance={16}
        decay={1.6}
        color="#ffab5e"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0006}
      />
      {/* cahaya pantul hangat di sekitar laptop */}
      <pointLight position={[0, 1.6, 1.2]} intensity={on ? 2.2 : 0} distance={6} decay={2} color="#ff9e4a" />
    </group>
  )
}

// beri tahu bahwa adegan sudah tergambar beberapa frame
function FirstFrames({ onReady }) {
  const n = useRef(0)
  useFrame(() => {
    n.current += 1
    if (n.current === 4) onReady()
  })
  return null
}

function Flat({ map, size, position, rotY = 0, y = 0.012, transparent = false }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, rotY]} position={[position[0], y, position[1]]} receiveShadow castShadow>
      <planeGeometry args={size} />
      <meshStandardMaterial map={map} transparent={transparent} roughness={0.8} />
    </mesh>
  )
}

function Keyboard() {
  const keys = useMemo(() => {
    const out = []
    const rows = [15, 14, 13, 12]
    rows.forEach((n, r) => {
      const w = 4.1 / 15
      for (let i = 0; i < n; i++) {
        const x = -2.05 + (r * w) / 2 + w / 2 + i * w
        const accent = (r === 0 && i === 0) || (r === 1 && i === n - 1) || (r === 2 && i === n - 1) || (r === 3 && i === 0)
        out.push({ x, z: -0.5 + r * 0.27, w: w * 0.86, c: accent ? '#8a5a3c' : '#e3d6c1' })
      }
    })
    out.push({ x: 0.1, z: -0.5 + 4 * 0.27, w: 1.9, c: '#e3d6c1' }) // spasi
    out.push({ x: -1.6, z: -0.5 + 4 * 0.27, w: 0.5, c: '#8a5a3c' })
    out.push({ x: 1.6, z: -0.5 + 4 * 0.27, w: 0.5, c: '#8a5a3c' })
    return out
  }, [])
  const refs = useRef([])
  const pressed = useRef({}) // index → waktu ditekan
  useFrame(() => {
    const now = performance.now()
    for (const [i, t0] of Object.entries(pressed.current)) {
      const t = (now - t0) / 140
      const m = refs.current[i]
      if (m) m.position.y = 0.24 - 0.07 * (t < 1 ? 1 : Math.max(0, 2 - t))
      if (t > 2) delete pressed.current[i]
    }
  })
  return (
    <group position={[0, 0, 2.85]}>
      <RoundedBox args={[4.4, 0.18, 1.6]} radius={0.08} position={[0, 0.09, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#2b211b" roughness={0.6} />
      </RoundedBox>
      {keys.map((k, i) => (
        <RoundedBox
          key={i}
          ref={(m) => (refs.current[i] = m)}
          args={[k.w, 0.12, 0.22]}
          radius={0.03}
          position={[k.x, 0.24, k.z]}
          castShadow
          {...clickable(() => {
            pressed.current[i] = performance.now()
            keySound()
          })}
        >
          <meshStandardMaterial color={k.c} roughness={0.55} />
        </RoundedBox>
      ))}
    </group>
  )
}

function Mouse() {
  const body = useRef()
  const clickT = useRef(0)
  useFrame(() => {
    if (body.current) body.current.scale.y = 0.22 * (1 - 0.18 * bounce(clickT.current, 0.18))
  })
  const cable = useMemo(() => {
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(3.55, 0.06, 2.12),
      new THREE.Vector3(3.5, 0.03, 1.45),
      new THREE.Vector3(2.85, 0.03, 0.85),
      new THREE.Vector3(2.15, 0.04, 0.5),
      new THREE.Vector3(1.86, 0.07, 0.45),
    ])
    return new THREE.TubeGeometry(c, 40, 0.03, 6, false)
  }, [])
  return (
    <>
      <mesh ref={body} position={[3.55, 0.12, 2.75]} scale={[0.42, 0.22, 0.65]} castShadow {...clickable(() => { clickT.current = performance.now(); mouseSound() })}>
        <sphereGeometry args={[1, 32, 20]} />
        <meshStandardMaterial color="#1b1c20" roughness={0.35} />
      </mesh>
      <mesh position={[3.55, 0.3, 2.42]}>
        <boxGeometry args={[0.04, 0.04, 0.32]} />
        <meshStandardMaterial color="#3a3d44" />
      </mesh>
      <mesh geometry={cable} castShadow>
        <meshStandardMaterial color="#202126" roughness={0.7} />
      </mesh>
      {/* colokan USB yang masuk ke sisi kanan laptop */}
      <mesh position={[1.79, 0.07, 0.45]} castShadow>
        <boxGeometry args={[0.16, 0.07, 0.11]} />
        <meshStandardMaterial color="#2a2b30" roughness={0.5} />
      </mesh>
      <mesh position={[1.71, 0.07, 0.45]}>
        <boxGeometry args={[0.05, 0.045, 0.08]} />
        <meshStandardMaterial color="#c0c4cb" metalness={0.9} roughness={0.25} />
      </mesh>
    </>
  )
}

function Duck() {
  const yellow = <meshStandardMaterial color="#ffd23f" roughness={0.45} />
  const g = useRef()
  const t0 = useRef(0)
  useFrame(() => {
    const b = bounce(t0.current)
    if (!g.current) return
    g.current.position.y = b * 0.6
    g.current.scale.set(1 + b * 0.15, 1 - b * 0.12, 1 + b * 0.15)
  })
  return (
    <group
      ref={g}
      position={[-2.1, 0, -1.55]}
      rotation-y={0.6}
      {...clickable(() => {
        t0.current = performance.now()
        duckSound()
      })}
    >
      <mesh position={[0, 0.28, 0]} scale={[1.25, 0.85, 1]} castShadow>
        <sphereGeometry args={[0.34, 32, 20]} />
        {yellow}
      </mesh>
      <mesh position={[0.22, 0.62, 0]} castShadow>
        <sphereGeometry args={[0.22, 32, 20]} />
        {yellow}
      </mesh>
      <mesh position={[0.45, 0.6, 0]} rotation-z={-Math.PI / 2} scale={[1, 1, 0.6]}>
        <coneGeometry args={[0.09, 0.2, 16]} />
        <meshStandardMaterial color="#ff8a2a" />
      </mesh>
      <mesh position={[0.32, 0.7, 0.12]}>
        <sphereGeometry args={[0.03, 12, 8]} />
        <meshStandardMaterial color="#111" />
      </mesh>
      <mesh position={[0.32, 0.7, -0.12]}>
        <sphereGeometry args={[0.03, 12, 8]} />
        <meshStandardMaterial color="#111" />
      </mesh>
    </group>
  )
}

function Headphones() {
  return (
    <group position={[-4.7, 0, -1.7]} rotation-y={0.5}>
      <mesh position={[0, 0.12, 0]} rotation-x={-Math.PI / 2}>
        <torusGeometry args={[0.85, 0.09, 12, 40, Math.PI]} />
        <meshStandardMaterial color="#2b2b31" roughness={0.5} />
      </mesh>
      {[-0.85, 0.85].map((x) => (
        <group key={x} position={[x, 0.16, 0.1]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.38, 0.38, 0.28, 32]} />
            <meshStandardMaterial color="#2b2b31" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.145, 0]}>
            <cylinderGeometry args={[0.2, 0.2, 0.01, 24]} />
            <meshStandardMaterial color="#6b4a33" roughness={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

// ——— kamera: masuk ke layar saat laptop dibuka ———
const TARGET = new THREE.Vector3(0, 0.6, -1.3)

function overview(camera, aspect) {
  // cukup jauh supaya lebar meja (±6 unit ke kiri/kanan) selalu terlihat
  const tanH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
  // lebar (±6,6) dan tinggi (papan sampai keyboard) harus muat
  const d = Math.max((aspect < 0.7 ? 5.7 : 6.6) / (tanH * aspect), 6.4 / tanH)
  return new THREE.Vector3(0, d * 0.84, d * 0.54).add(TARGET)
}

function screenPose(camera, aspect) {
  const hinge = new THREE.Vector3(0, 0.14, HINGE_Z + 0.1)
  const a = -OPEN_ANGLE
  const center = hinge.clone().add(new THREE.Vector3(0, -1.17 * Math.sin(a), 1.17 * Math.cos(a)))
  const normal = new THREE.Vector3(0, -Math.cos(a), -Math.sin(a))
  const tanH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
  const dist = Math.min(1.0 / tanH, 1.55 / (tanH * aspect)) * 0.9
  return { pos: center.clone().add(normal.multiplyScalar(dist)), look: center }
}


function CameraRig({ anim, controls, onDone }) {
  const { camera, size } = useThree()
  const from = useRef(null)
  const doneFor = useRef(null)
  const look = useRef(TARGET.clone())
  const aspect = size.width / size.height
  if (import.meta.env.DEV) window.__deskCam = { camera, controls } // untuk pengujian lokal
  useEffect(() => {
    if (anim.current) return
    camera.position.copy(overview(camera, aspect))
    camera.lookAt(TARGET)
  }, [aspect, camera, anim])
  useFrame(() => {
    const a = anim.current
    if (!a || doneFor.current === a) return
    const t = (performance.now() - a.t0) / 1000
    const scr = screenPose(camera, aspect)
    if (a.type === 'open' || a.type === 'dive') {
      if (from.current?.anim !== a) from.current = { anim: a, pos: camera.position.clone(), look: controls.current?.target.clone() ?? TARGET.clone() }
      // open: berhenti di depan laptop yang terbuka · dive: masuk ke layar
      let end = scr.pos
      if (a.type === 'open') {
        const tanH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
        const back = Math.max(7, 3.8 / (tanH * aspect))
        end = scr.look.clone().add(scr.pos.clone().sub(scr.look).normalize().multiplyScalar(back)).add(new THREE.Vector3(0, 1.4, 0))
      }
      const [delay, dur] = a.type === 'open' ? [0.3, 1.5] : [0, 1.4]
      const k = easeInOut(clamp01((t - delay) / dur))
      camera.position.lerpVectors(from.current.pos, end, k)
      look.current.lerpVectors(from.current.look, scr.look, k)
      camera.lookAt(look.current)
      if (t > delay + dur + 0.05) {
        doneFor.current = a
        if (a.type === 'open' && controls.current) controls.current.target.copy(scr.look)
        onDone(a.type === 'open' ? 'opened' : 'entered')
      }
    } else {
      const k = easeInOut(clamp01(t / 1.6))
      camera.position.lerpVectors(scr.pos, overview(camera, aspect), k)
      look.current.lerpVectors(scr.look, TARGET, k)
      camera.lookAt(look.current)
      if (t > 2.6) {
        doneFor.current = a
        if (controls.current) controls.current.target.copy(TARGET)
        onDone('closed')
      }
    }
  })
  return null
}

export default function Desk({ onEnter, leaving, returning }) {
  const [tex, setTex] = useState(null)
  const [hovered, setHovered] = useState(false)
  // idle → opening → (pindah ke dunia)   |   returning: closing → closed (tulisan terima kasih)
  const [state, setState] = useState(returning ? 'closing' : 'idle')
  const anim = useRef(returning ? { type: 'close', t0: performance.now() } : null)
  const controls = useRef()
  const busy = state === 'opening' || state === 'diving' || state === 'closing'
  const [boardReady, setBoardReady] = useState(false)
  const [drawn, setDrawn] = useState(false)
  const ready = !!tex && boardReady && drawn
  const [playing, setPlaying] = useState(false)
  const [lampOn, setLampOn] = useState(true)
  const [ceilingOn, setCeilingOn] = useState(true)
  const flip = (set) => () => {
    clickSound()
    set((v) => !v)
  }
  useEffect(() => loadYouTube(setPlaying), [])
  // ikuti klik pengunjung, bukan status buffering YouTube
  const toggleSong = () => {
    if (!ytReady) return
    if (playing) {
      ytPlayer.pauseVideo()
      setPlaying(false)
    } else {
      ytPlayer.playVideo()
      setPlaying(true)
    }
  }
  useEffect(() => {
    makeTextures().then(setTex)
  }, [])
  useEffect(() => {
    document.body.style.cursor = hovered && !busy ? 'pointer' : ''
    return () => {
      document.body.style.cursor = ''
    }
  }, [hovered, busy])

  const open = () => {
    if (busy) return
    unlockAudio()
    clickSound()
    anim.current = { type: 'open', t0: performance.now() }
    stopSong()
    setPlaying(false)
    setState('opening')
  }
  // laptop sudah terbuka → klik layar untuk masuk
  const dive = () => {
    if (state !== 'opened') return
    clickSound()
    anim.current = { type: 'dive', t0: performance.now() }
    setState('diving')
  }
  const dismissBye = () => setState((st) => (st === 'closed' ? 'explore' : st))
  useEffect(() => {
    if (ready && anim.current?.type === 'close') anim.current.t0 = performance.now() // mulai menutup setelah adegan siap
  }, [ready])
  const onAnimDone = (what) => {
    if (what === 'opened') setState('opened')
    else if (what === 'entered') onEnter()
    else setState('closed')
  }

  return (
    <div
      onPointerDown={dismissBye}
      className={`fixed inset-0 z-[60] bg-[#3a2a1f] transition-opacity duration-500 ${leaving ? 'pointer-events-none opacity-0' : ''} ${returning ? 'desk-fadein' : ''}`}
    >
      {tex && (
        <Canvas shadows dpr={[1, 1.5]} gl={{ antialias: false, powerPreference: 'high-performance' }} camera={{ fov: 38, near: 0.5, far: 260, position: [0, 9.5, 3.2] }}>
          <color attach="background" args={['#17110d']} />
          {!isMobile && <SoftShadows size={14} samples={8} focus={0.6} />}
          <Environment resolution={256}>
            <Lightformer form="rect" intensity={0.55} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[12, 8, 1]} />
            {/* cahaya pantul dari segala arah, supaya benda logam tidak gelap saat meja diputar */}
            <Lightformer form="ring" intensity={0.35} color="#ffd9b0" position={[0, 2, 0]} rotation-x={Math.PI / 2} scale={18} />
            <Lightformer form="rect" intensity={0.35} color="#ffcf9e" position={[-7, 2, 0]} rotation-y={Math.PI / 2} scale={[10, 3, 1]} />
            <Lightformer form="rect" intensity={0.3} position={[7, 2, 0]} rotation-y={-Math.PI / 2} scale={[10, 3, 1]} />
            <Lightformer form="rect" intensity={0.3} position={[0, 2, 7]} rotation-y={Math.PI} scale={[10, 3, 1]} />
            <Lightformer form="rect" intensity={0.3} position={[0, 2, -7]} scale={[10, 3, 1]} />
          </Environment>
          <ambientLight intensity={isMobile ? 0.55 : 0.28} />
          <directionalLight
            position={[5, 11, 4]}
            intensity={isMobile ? 1.15 : 0.75}
            color="#fff1e0"
            castShadow
            shadow-mapSize={[1536, 1536]}
            shadow-camera-left={-11}
            shadow-camera-right={11}
            shadow-camera-top={11}
            shadow-camera-bottom={-11}
            shadow-bias={-0.0004}
          />
          <DeskLamp on={lampOn} onToggle={flip(setLampOn)} />
          <PirateFigure position={[1.45, 0, -2.75]} rotation={-0.35} />

          <Room tex={tex} ceilingOn={ceilingOn} onSwitch={flip(setCeilingOn)} controls={controls} />
          <Flat map={tex.mat} size={[10, 6.5]} position={[0, 0.9]} y={0.004} />
          <Laptop tex={tex} anim={anim} busy={busy} onClick={state === 'opened' ? dive : open} hovered={hovered} setHovered={setHovered} />

          <IdCard map={tex.card} />

          <Coffee />
          <Keyboard />
          <Mouse />
          <Duck />
          <Plant />
          <Whiteboard onReady={() => setBoardReady(true)} />
          <Speaker playing={playing} onToggle={toggleSong} />
          <FirstFrames onReady={() => setDrawn(true)} />
          <Headphones />
          <group position={[4.6, 0, 0.75]} rotation-y={-0.2}>
            <RoundedBox args={[1.05, 0.09, 2.1]} radius={0.12} position={[0, 0.045, 0]} castShadow>
              <meshStandardMaterial color="#16161a" metalness={0.4} roughness={0.3} />
            </RoundedBox>
            <Flat map={tex.phone} size={[0.95, 1.98]} position={[0, 0]} y={0.0915} />
          </group>
                    
          <OrbitControls
            ref={controls}
            enabled={!busy}
            target={[0, 0.6, -1.3]}
            enablePan={false}
            enableDamping
            rotateSpeed={0.5}
            minDistance={6}
            maxDistance={44}
            minPolarAngle={0.05}
            maxPolarAngle={1.35}
          />
          <CameraRig anim={anim} controls={controls} onDone={onAnimDone} />
          <LiteMode on={playing} />
          {!playing && !isMobile && (
            <EffectComposer multisampling={0} enableNormalPass={false}>
              <N8AO aoRadius={0.5} intensity={1.4} distanceFalloff={1} halfRes />
              <Vignette offset={0.35} darkness={0.35} />
            </EffectComposer>
          )}
        </Canvas>
      )}

      {state === 'closed' && (
        <div className="pointer-events-none absolute inset-x-0 bottom-6 flex justify-center px-4">
          <div onPointerDown={(e) => e.stopPropagation()} className="desk-bye pointer-events-auto relative max-w-md rounded-2xl bg-[#1d1611]/85 px-6 py-5 text-center text-[#f3e9dc] shadow-2xl backdrop-blur-sm">
            <button
              className="absolute right-3 top-2 text-[18px] text-[#a8977f] hover:text-white"
              onClick={dismissBye}
              aria-label="Close"
            >
              ✕
            </button>
            <div className="text-[22px] font-bold leading-snug">{TXT.bye}</div>
            <div className="mt-1 text-[15px] text-[#cdbda8]">{TXT.bye2}</div>
            <div className="mt-3 flex flex-wrap justify-center gap-2 text-[14px]">
              <a className="rounded-full bg-[#f3e9dc] px-3 py-1 font-semibold text-[#2a1d14] hover:bg-white" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
              <a className="rounded-full bg-[#f3e9dc] px-3 py-1 font-semibold text-[#2a1d14] hover:bg-white" href={profile.github} target="_blank" rel="noreferrer">GitHub</a>
              <a className="rounded-full bg-[#f3e9dc] px-3 py-1 font-semibold text-[#2a1d14] hover:bg-white" href={`mailto:${profile.email}`}>Email</a>
            </div>
            <div className="mt-3 text-[13px] text-[#a8977f]">{TXT.again}</div>
          </div>
        </div>
      )}

      <div
        className={`desk-loader absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 transition-opacity duration-700 ${
          ready ? 'pointer-events-none opacity-0' : ''
        }`}
      >
        <div className="desk-spinner" />
        <div className="text-[15px] tracking-wide text-[#e9dccb]">{TXT.loading}</div>
      </div>

      {state === 'opened' && (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center px-4">
          <div className="desk-bye rounded-full bg-black/55 px-3 py-1.5 text-center text-[13px] text-white/90 backdrop-blur-sm">
            {TXT.enter}
          </div>
        </div>
      )}

      {(state === 'idle' || state === 'explore') && ready && (
        <>
          <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center px-4">
            <div className="rounded-full bg-black/55 px-3 py-1.5 text-center text-[13px] text-white/90 backdrop-blur-sm">
              {TXT.hint}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
