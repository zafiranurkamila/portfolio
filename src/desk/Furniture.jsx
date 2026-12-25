// Perabot ruang belajar: pintu, saklar + lampu gantung, rak buku, rak sepatu, pigura, kipas, sofa, karpet, figure.
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'

export const FLOOR_Y = -7.5

function tex(w, h, draw) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

const pointer = (onClick) => ({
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
})

// ——— pintu di dinding kiri ———
export function Door({ x, z, s = 1 }) {
  return (
    <group position={[x + 0.03, FLOOR_Y, z]} rotation-y={Math.PI / 2} scale={s}>
      {/* kusen */}
      {[[-2.45, 4.9, 0.35, 9.9], [2.45, 4.9, 0.35, 9.9], [0, 9.85, 5.25, 0.35]].map(([px, py, w, h], i) => (
        <mesh key={i} position={[px, py, 0.08]}>
          <boxGeometry args={[w, h, 0.25]} />
          <meshStandardMaterial color="#e6dccd" roughness={0.6} />
        </mesh>
      ))}
      {/* daun pintu dengan panel */}
      <mesh position={[0, 4.75, 0.06]} castShadow>
        <boxGeometry args={[4.5, 9.5, 0.12]} />
        <meshStandardMaterial color="#8b5e3c" roughness={0.55} />
      </mesh>
      {[[0, 7.1], [0, 2.6]].map(([px, py], i) => (
        <mesh key={i} position={[px, py, 0.13]}>
          <boxGeometry args={[3.3, 3.4, 0.04]} />
          <meshStandardMaterial color="#7a5133" roughness={0.6} />
        </mesh>
      ))}
      {/* gagang */}
      <mesh position={[1.75, 4.6, 0.28]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.09, 0.09, 0.3, 16]} />
        <meshStandardMaterial color="#d8c08a" metalness={0.9} roughness={0.25} />
      </mesh>
      <mesh position={[1.55, 4.6, 0.42]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.07, 0.07, 0.55, 16]} />
        <meshStandardMaterial color="#d8c08a" metalness={0.9} roughness={0.25} />
      </mesh>
    </group>
  )
}

// ——— saklar lampu ———
export function LightSwitch({ x, z, on, onToggle, y = 5.2 }) {
  const rocker = useRef()
  useFrame(() => {
    if (rocker.current) rocker.current.rotation.x += ((on ? -0.25 : 0.25) - rocker.current.rotation.x) * 0.3
  })
  return (
    <group position={[x + 0.03, FLOOR_Y + y, z]} rotation-y={Math.PI / 2} scale={1.3} {...pointer(onToggle)}>
      <RoundedBox args={[0.75, 1.1, 0.08]} radius={0.04} position={[0, 0, 0.04]}>
        <meshStandardMaterial color="#f2eee7" roughness={0.5} />
      </RoundedBox>
      <mesh ref={rocker} position={[0, 0, 0.12]}>
        <boxGeometry args={[0.32, 0.55, 0.1]} />
        <meshStandardMaterial color={on ? '#ffffff' : '#d9d4cc'} roughness={0.4} />
      </mesh>
    </group>
  )
}

// ——— lampu gantung di langit-langit ———
export function CeilingLamp({ position, on }) {
  const [x, y, z] = position
  return (
    <group position={[x, y, z]}>
      <mesh position={[0, 2, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 4, 8]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      <mesh position={[0, -0.2, 0]}>
        <coneGeometry args={[1.3, 1.1, 40, 1, true]} />
        <meshStandardMaterial color="#e9e2d6" roughness={0.6} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, -0.55, 0]}>
        <sphereGeometry args={[0.32, 20, 14]} />
        <meshStandardMaterial
          color="#fff6e5"
          emissive="#ffe2b0"
          emissiveIntensity={on ? 3.5 : 0}
          toneMapped={!on}
        />
      </mesh>
      <pointLight position={[0, -1, 0]} intensity={on ? 55 : 0} distance={42} decay={1.4} color="#ffe6c4" />
    </group>
  )
}

// ——— rak buku ———
export function Bookshelf({ position, s = 1 }) {
  const books = useMemo(() => {
    const colors = ['#2f5d8a', '#c0392b', '#e1a33b', '#3f7d5a', '#6c4f8a', '#d9cdb8', '#1f2a36', '#b5651d', '#4a90a4']
    const rows = []
    for (let r = 0; r < 4; r++) {
      let x = -1.45
      while (x < 1.3) {
        const w = 0.18 + Math.random() * 0.16
        const h = 1.2 + Math.random() * 0.55
        const lean = Math.random() < 0.1 ? 0.2 : 0
        rows.push({ x: x + w / 2, y: 0.25 + r * 2.35 + h / 2, w, h, c: colors[Math.floor(Math.random() * colors.length)], lean })
        x += w + 0.02
      }
    }
    return rows
  }, [])
  const wood = <meshStandardMaterial color="#5c3f2b" roughness={0.7} />
  return (
    <group position={[position[0], FLOOR_Y, position[2]]} scale={s}>
      {/* sisi, belakang, papan */}
      {[-1.6, 1.6].map((x) => (
        <mesh key={x} position={[x, 4.9, 0]} castShadow>
          <boxGeometry args={[0.15, 9.8, 1.3]} />
          {wood}
        </mesh>
      ))}
      <mesh position={[0, 4.9, -0.6]}>
        <boxGeometry args={[3.3, 9.8, 0.08]} />
        <meshStandardMaterial color="#4a3222" roughness={0.8} />
      </mesh>
      {[0.1, 2.45, 4.8, 7.15, 9.75].map((y) => (
        <mesh key={y} position={[0, y, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.3, 0.15, 1.3]} />
          {wood}
        </mesh>
      ))}
      {books.map((b, i) => (
        <mesh key={i} position={[b.x, b.y, 0.05]} rotation-z={b.lean} castShadow>
          <boxGeometry args={[b.w, b.h, 0.95]} />
          <meshStandardMaterial color={b.c} roughness={0.7} />
        </mesh>
      ))}
    </group>
  )
}

// ——— rak sepatu dekat pintu ———
export function ShoeRack({ x, z, s = 1 }) {
  const shoes = [
    ['#e9e4dc', -0.9, 1], ['#2f5d8a', 0.2, 1], ['#c0392b', 1.1, 1],
    ['#222428', -0.7, 0], ['#d9a441', 0.5, 0],
  ]
  return (
    <group position={[x + 0.85 * s, FLOOR_Y, z]} rotation-y={Math.PI / 2} scale={s}>
      {[-1.9, 1.9].map((px) => (
        <mesh key={px} position={[px, 1.1, 0]} castShadow>
          <boxGeometry args={[0.12, 2.2, 1.3]} />
          <meshStandardMaterial color="#d8cbb7" roughness={0.7} />
        </mesh>
      ))}
      {[0.3, 1.35, 2.2].map((y) => (
        <mesh key={y} position={[0, y, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.9, 0.1, 1.3]} />
          <meshStandardMaterial color="#e3d7c3" roughness={0.7} />
        </mesh>
      ))}
      {shoes.map(([c, px, row], i) =>
        [-0.17, 0.17].map((dz) => (
          <Sneaker key={i + ':' + dz} color={c} position={[px, 0.36 + row * 1.05, dz]} />
        )),
      )}
    </group>
  )
}

// sepatu kets: sol putih, badan sepatu membulat, kerah tumit
function Sneaker({ color, position }) {
  return (
    <group position={position}>
      <RoundedBox args={[0.82, 0.08, 0.3]} radius={0.035} position={[0, 0.04, 0]} castShadow>
        <meshStandardMaterial color="#f4f2ee" roughness={0.6} />
      </RoundedBox>
      {/* badan sepatu */}
      <mesh position={[-0.05, 0.17, 0]} scale={[0.4, 0.15, 0.145]} castShadow>
        <sphereGeometry args={[1, 24, 16]} />
        <meshStandardMaterial color={color} roughness={0.65} />
      </mesh>
      {/* ujung depan */}
      <mesh position={[0.28, 0.12, 0]} scale={[0.14, 0.08, 0.13]}>
        <sphereGeometry args={[1, 16, 12]} />
        <meshStandardMaterial color={color} roughness={0.65} />
      </mesh>
      {/* kerah tumit + lubang kaki */}
      <mesh position={[-0.27, 0.25, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.13, 0.16, 20]} />
        <meshStandardMaterial color={color} roughness={0.65} />
      </mesh>
      <mesh position={[-0.25, 0.33, 0]}>
        <cylinderGeometry args={[0.085, 0.085, 0.02, 20]} />
        <meshStandardMaterial color="#2a2a2a" />
      </mesh>
      {/* tali */}
      {[0.02, 0.12].map((x) => (
        <mesh key={x} position={[x, 0.3, 0]}>
          <boxGeometry args={[0.03, 0.015, 0.2]} />
          <meshStandardMaterial color="#f4f2ee" />
        </mesh>
      ))}
    </group>
  )
}

// ——— pigura di dinding belakang ———
export function Frames({ z }) {
  const art = useMemo(
    () => [
      tex(512, 640, (g, w, h) => {
        const gr = g.createLinearGradient(0, 0, 0, h)
        gr.addColorStop(0, '#f6d7a7')
        gr.addColorStop(1, '#e98a5f')
        g.fillStyle = gr
        g.fillRect(0, 0, w, h)
        g.fillStyle = '#fff3dc'
        g.beginPath(); g.arc(w * 0.62, h * 0.38, 70, 0, Math.PI * 2); g.fill()
        g.fillStyle = '#3f6e6a'
        g.beginPath(); g.moveTo(0, h); g.lineTo(w * 0.35, h * 0.5); g.lineTo(w * 0.7, h); g.fill()
        g.fillStyle = '#2b4f52'
        g.beginPath(); g.moveTo(w * 0.3, h); g.lineTo(w * 0.7, h * 0.58); g.lineTo(w, h * 0.8); g.lineTo(w, h); g.fill()
      }),
      tex(512, 512, (g, w, h) => {
        g.fillStyle = '#f3efe6'
        g.fillRect(0, 0, w, h)
        const cs = ['#2f5d8a', '#e1a33b', '#c0392b', '#3f7d5a']
        cs.forEach((c, i) => {
          g.fillStyle = c
          g.beginPath()
          g.arc(140 + (i % 2) * 230, 140 + Math.floor(i / 2) * 230, 90, 0, Math.PI * 2)
          g.fill()
        })
      }),
    ],
    [],
  )
  return (
    <group>
      {[[8.6, 5.2, 2.6, 3.2, 0], [12, 4.4, 2.4, 2.4, 1]].map(([x, y, w, h, a]) => (
        <group key={x} position={[x, y, z + 0.06]}>
          <mesh castShadow>
            <boxGeometry args={[w + 0.3, h + 0.3, 0.12]} />
            <meshStandardMaterial color="#1f1a17" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0, 0.065]}>
            <planeGeometry args={[w, h]} />
            <meshStandardMaterial map={art[a]} roughness={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

// ——— kipas angin berdiri, menoleh kanan-kiri ———
export function Fan({ position, s = 1 }) {
  const head = useRef()
  const blades = useRef()
  useFrame(({ clock }, dt) => {
    if (head.current) head.current.rotation.y = Math.sin(clock.elapsedTime * 0.6) * 0.8
    if (blades.current) blades.current.rotation.z += dt * 18
  })
  const metal = <meshStandardMaterial color="#e9e6e1" roughness={0.4} metalness={0.2} />
  return (
    <group position={[position[0], FLOOR_Y, position[2]]} rotation-y={position[3] ?? 0} scale={s}>
      <mesh position={[0, 0.12, 0]} castShadow>
        <cylinderGeometry args={[1.1, 1.2, 0.24, 40]} />
        {metal}
      </mesh>
      <mesh position={[0, 3.2, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.12, 6.2, 16]} />
        {metal}
      </mesh>
      <group ref={head} position={[0, 6.4, 0]}>
        <mesh position={[0, 0, -0.35]} rotation-x={Math.PI / 2} castShadow>
          <cylinderGeometry args={[0.35, 0.45, 0.8, 24]} />
          {metal}
        </mesh>
        {/* pelindung baling-baling */}
        {[0.02, 0.5].map((gz) => (
          <group key={gz} position={[0, 0, gz]}>
            <mesh>
              <torusGeometry args={[1.45, 0.05, 8, 48]} />
              <meshStandardMaterial color="#cfd3d8" metalness={0.6} roughness={0.3} />
            </mesh>
            <mesh>
              <torusGeometry args={[0.8, 0.025, 6, 40]} />
              <meshStandardMaterial color="#cfd3d8" metalness={0.6} roughness={0.3} />
            </mesh>
            {Array.from({ length: 12 }, (_, i) => (
              <mesh key={i} rotation-z={(i / 12) * Math.PI * 2} position={[0, 0, 0]}>
                <mesh position={[0, 0.75, 0]}>
                  <boxGeometry args={[0.025, 1.4, 0.025]} />
                  <meshStandardMaterial color="#cfd3d8" metalness={0.6} roughness={0.3} />
                </mesh>
              </mesh>
            ))}
          </group>
        ))}
        <mesh position={[0, 0, 0.53]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.28, 0.28, 0.05, 24]} />
          <meshStandardMaterial color="#7fb6d6" roughness={0.4} />
        </mesh>
        <group ref={blades} position={[0, 0, 0.25]}>
          {[0, 1, 2].map((i) => (
            <mesh key={i} rotation-z={(i / 3) * Math.PI * 2} position={[0, 0, 0]}>
              <mesh position={[0, 0.65, 0]} rotation-y={0.35} scale={[0.45, 0.75, 0.04]}>
                <sphereGeometry args={[1, 16, 10]} />
                <meshStandardMaterial color="#7fb6d6" transparent opacity={0.85} roughness={0.3} />
              </mesh>
            </mesh>
          ))}
          <mesh>
            <sphereGeometry args={[0.22, 16, 12]} />
            {metal}
          </mesh>
        </group>
      </group>
    </group>
  )
}

// ——— sofa di belakang kursi ———
export function Sofa({ position, s = 1 }) {
  const fabric = <meshStandardMaterial color="#2f5d55" roughness={0.95} />
  return (
    <group position={[position[0], FLOOR_Y, position[2]]} rotation-y={Math.PI} scale={s}>
      <RoundedBox args={[9, 1.6, 3.6]} radius={0.3} position={[0, 1.3, 0]} castShadow receiveShadow>
        {fabric}
      </RoundedBox>
      <RoundedBox args={[9, 3.2, 1]} radius={0.35} position={[0, 3, -1.4]} castShadow>
        {fabric}
      </RoundedBox>
      {[-4.4, 4.4].map((x) => (
        <RoundedBox key={x} args={[0.9, 2.6, 3.6]} radius={0.35} position={[x, 2.1, 0]} castShadow>
          {fabric}
        </RoundedBox>
      ))}
      {[-2.05, 2.05].map((x) => (
        <RoundedBox key={x} args={[3.9, 0.6, 2.6]} radius={0.25} position={[x, 2.35, 0.3]} castShadow>
          <meshStandardMaterial color="#3a6f66" roughness={0.95} />
        </RoundedBox>
      ))}
      {/* bantal empuk bersandar ke sandaran */}
      {[[-2.9, '#e1a33b', 0.12], [2.9, '#f3efe6', -0.1]].map(([x, c, tilt]) => (
        <mesh key={x} position={[x, 3.35, -0.55]} rotation={[-0.28, 0, tilt]} scale={[0.78, 0.72, 0.24]} castShadow>
          <sphereGeometry args={[1, 32, 20]} />
          <meshStandardMaterial color={c} roughness={0.95} />
        </mesh>
      ))}
      {[-4, 4].map((x) =>
        [-1.4, 1.4].map((zz) => (
          <mesh key={x + ':' + zz} position={[x, 0.25, zz]}>
            <cylinderGeometry args={[0.12, 0.08, 0.5, 10]} />
            <meshStandardMaterial color="#2a1d15" />
          </mesh>
        )),
      )}
    </group>
  )
}

// ——— karpet bundar warna-warni ———
export function ColorRug({ position, radius = 6.5 }) {
  const map = useMemo(
    () =>
      tex(1024, 1024, (g, w) => {
        const rings = ['#2f5d8a', '#e1a33b', '#f3efe6', '#3f7d5a', '#d9643a', '#f3efe6', '#2f5d8a', '#e1a33b']
        rings.forEach((c, i) => {
          g.fillStyle = c
          g.beginPath()
          g.arc(w / 2, w / 2, (w / 2) * (1 - i / rings.length), 0, Math.PI * 2)
          g.fill()
        })
        // rumbai kecil di tepi
        g.strokeStyle = 'rgba(0,0,0,.12)'
        g.lineWidth = 2
        for (let a = 0; a < Math.PI * 2; a += 0.03) {
          g.beginPath()
          g.moveTo(w / 2 + Math.cos(a) * (w / 2 - 14), w / 2 + Math.sin(a) * (w / 2 - 14))
          g.lineTo(w / 2 + Math.cos(a) * (w / 2 - 2), w / 2 + Math.sin(a) * (w / 2 - 2))
          g.stroke()
        }
      }),
    [],
  )
  return (
    <mesh rotation-x={-Math.PI / 2} position={[position[0], FLOOR_Y + 0.02, position[2]]} receiveShadow>
      <circleGeometry args={[radius, 64]} />
      <meshStandardMaterial map={map} roughness={1} />
    </mesh>
  )
}

// ——— figure bajak laut bertopi jerami (gaya chibi, versi sendiri) ———
export function PirateFigure({ position, rotation = 0 }) {
  const skin = <meshStandardMaterial color="#f1c7a1" roughness={0.6} />
  return (
    <group position={position} rotation-y={rotation} scale={0.55}>
      {/* alas */}
      <mesh position={[0, 0.08, 0]} castShadow>
        <cylinderGeometry args={[0.55, 0.6, 0.16, 32]} />
        <meshStandardMaterial color="#20232a" roughness={0.4} />
      </mesh>
      {/* kaki: celana biru, sandal */}
      {[-0.17, 0.17].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.45, 0]} castShadow>
            <cylinderGeometry args={[0.13, 0.12, 0.55, 12]} />
            <meshStandardMaterial color="#2f5d8a" roughness={0.7} />
          </mesh>
          <mesh position={[x, 0.2, 0.04]}>
            <boxGeometry args={[0.2, 0.06, 0.32]} />
            <meshStandardMaterial color="#8b5e3c" />
          </mesh>
        </group>
      ))}
      {/* sabuk kuning */}
      <mesh position={[0, 0.76, 0]}>
        <cylinderGeometry args={[0.32, 0.32, 0.1, 20]} />
        <meshStandardMaterial color="#e8c547" />
      </mesh>
      {/* rompi merah */}
      <mesh position={[0, 1.05, 0]} castShadow>
        <cylinderGeometry args={[0.28, 0.33, 0.55, 20]} />
        <meshStandardMaterial color="#c8302c" roughness={0.6} />
      </mesh>
      {/* lengan terangkat (pose semangat) */}
      <mesh position={[0.38, 1.35, 0]} rotation-z={-0.6} castShadow>
        <cylinderGeometry args={[0.07, 0.07, 0.6, 10]} />
        {skin}
      </mesh>
      <mesh position={[-0.36, 1.0, 0]} rotation-z={0.35} castShadow>
        <cylinderGeometry args={[0.07, 0.07, 0.5, 10]} />
        {skin}
      </mesh>
      {/* kepala + rambut */}
      <mesh position={[0, 1.62, 0]} castShadow>
        <sphereGeometry args={[0.34, 24, 18]} />
        {skin}
      </mesh>
      <mesh position={[0, 1.72, -0.04]} scale={[1.05, 0.8, 1.05]}>
        <sphereGeometry args={[0.34, 24, 18, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#1b1b1f" roughness={0.8} />
      </mesh>
      {/* mata & senyum */}
      {[-0.11, 0.11].map((x) => (
        <mesh key={x} position={[x, 1.66, 0.31]}>
          <sphereGeometry args={[0.035, 10, 8]} />
          <meshStandardMaterial color="#111" />
        </mesh>
      ))}
      <mesh position={[0, 1.53, 0.3]} rotation-x={0.2}>
        <torusGeometry args={[0.09, 0.018, 6, 16, Math.PI]} />
        <meshStandardMaterial color="#5a2a1f" />
      </mesh>
      {/* topi jerami dengan pita merah */}
      <mesh position={[0, 1.93, 0]} castShadow>
        <cylinderGeometry args={[0.62, 0.62, 0.04, 36]} />
        <meshStandardMaterial color="#e8c96a" roughness={0.8} />
      </mesh>
      <mesh position={[0, 2.05, 0]} castShadow>
        <cylinderGeometry args={[0.3, 0.34, 0.24, 28]} />
        <meshStandardMaterial color="#e8c96a" roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.98, 0]}>
        <cylinderGeometry args={[0.345, 0.345, 0.08, 28]} />
        <meshStandardMaterial color="#c8302c" />
      </mesh>
    </group>
  )
}

// ——— karpet bulu putih (beberapa lapis tipis berlubang supaya terlihat berbulu) ———
export function FluffyRug({ position, radius = 6.5 }) {
  const { base, fur } = useMemo(() => {
    const base = tex(512, 512, (g, w, h) => {
      g.fillStyle = '#ece8e1'
      g.fillRect(0, 0, w, h)
      const d = g.getImageData(0, 0, w, h)
      for (let i = 0; i < d.data.length; i += 4) {
        const n = (Math.random() - 0.5) * 34
        d.data[i] += n
        d.data[i + 1] += n
        d.data[i + 2] += n
      }
      g.putImageData(d, 0, 0)
    })
    base.wrapS = base.wrapT = THREE.RepeatWrapping
    base.repeat.set(4, 4)
    // titik-titik bulu: putih di tempat helai, transparan di sela-sela
    const fur = tex(512, 512, (g, w, h) => {
      g.clearRect(0, 0, w, h)
      for (let i = 0; i < 9000; i++) {
        const v = 225 + Math.random() * 30
        g.fillStyle = `rgba(${v},${v - 3},${v - 8},1)`
        g.fillRect(Math.random() * w, Math.random() * h, 2, 2)
      }
    })
    fur.wrapS = fur.wrapT = THREE.RepeatWrapping
    fur.repeat.set(6, 6)
    return { base, fur }
  }, [])
  const layers = 6
  return (
    <group position={[position[0], FLOOR_Y, position[2]]}>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, 0]} receiveShadow>
        <circleGeometry args={[radius, 64]} />
        <meshStandardMaterial map={base} roughness={1} />
      </mesh>
      {Array.from({ length: layers }, (_, i) => (
        <mesh key={i} rotation-x={-Math.PI / 2} rotation-z={i * 0.7} position={[0, 0.04 + i * 0.035, 0]}>
          <circleGeometry args={[radius - i * 0.04, 64]} />
          <meshStandardMaterial map={fur} transparent alphaTest={0.5} roughness={1} color={i % 2 ? '#f4f1ec' : '#e6e1d9'} depthWrite={false} />
        </mesh>
      ))}
    </group>
  )
}
