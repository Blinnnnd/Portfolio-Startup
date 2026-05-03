'use client'

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import {
  CameraControls, Sparkles, Stars, Float, Html, Billboard,
  Instance, Instances, Line, PerformanceMonitor,
} from '@react-three/drei'
import { useRef, useState, useMemo, useEffect, Suspense } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import * as THREE from 'three'

/* ──────── DATA ──────── */

type Milestone = {
  id: string
  year: number
  title: string
  tagline: string
  description: string
  metrics: { label: string; value: string }[]
  position: [number, number, number]
  cameraPos: [number, number, number]
  color: string
  glow: string
  type: 'tree' | 'lantern' | 'signpost' | 'tent' | 'tower'
}

const milestones: Milestone[] = [
  {
    id: 'tree', year: 2020, title: 'Las raíces', type: 'tree',
    tagline: 'Donde todo empezó',
    description: 'En 2020, dos amigos en Buenos Aires plantaron la semilla de lo que hoy es el estudio. Sin oficina, sin clientes, solo una visión clara: construir productos digitales que importen.',
    metrics: [
      { label: 'Founders', value: '2' },
      { label: 'Office', value: 'Garage' },
      { label: 'Coffee', value: '∞' },
    ],
    position: [-5.5, 0, 3], cameraPos: [-2, 2.4, 6],
    color: '#a78bfa', glow: '#7c3aed',
  },
  {
    id: 'lantern', year: 2021, title: 'Primera luz', type: 'lantern',
    tagline: 'El primer producto',
    description: 'Encendimos nuestra primera plataforma SaaS. De cero a 10.000 usuarios en seis meses. La luz que guió a todo lo que vino después.',
    metrics: [
      { label: 'Users', value: '10K+' },
      { label: 'Launch', value: 'Mar 2021' },
      { label: 'MRR', value: '$15K' },
    ],
    position: [-1.5, 0, 5], cameraPos: [1.5, 2, 7],
    color: '#fbbf24', glow: '#f59e0b',
  },
  {
    id: 'signpost', year: 2022, title: 'El cruce', type: 'signpost',
    tagline: 'Primer cliente corporativo',
    description: 'Una empresa Fortune 500 nos eligió. Rediseñamos su plataforma digital completa. Marcamos un antes y un después en el camino.',
    metrics: [
      { label: 'Client', value: 'Fortune 500' },
      { label: 'Duration', value: '8 months' },
      { label: 'Team', value: '6 people' },
    ],
    position: [2, 0, 1], cameraPos: [4.5, 2, 4],
    color: '#22d3ee', glow: '#06b6d4',
  },
  {
    id: 'tent', year: 2023, title: 'El campamento', type: 'tent',
    tagline: 'Crecimos como equipo',
    description: 'De 2 personas a 15. Tres continentes. Cinco países. El equipo dejó de ser un dúo para convertirse en una tribu de creadores.',
    metrics: [
      { label: 'Team', value: '15' },
      { label: 'Countries', value: '5' },
      { label: 'Projects', value: '40+' },
    ],
    position: [4.5, 0, -2.5], cameraPos: [6.5, 2.2, -0.5],
    color: '#34d399', glow: '#10b981',
  },
  {
    id: 'tower', year: 2024, title: 'La atalaya', type: 'tower',
    tagline: 'Studio 2.0',
    description: 'Pivotamos a un modelo creativo-tecnológico. Subimos a la torre para mirar más lejos. AI, 3D, motion design. Un nuevo capítulo.',
    metrics: [
      { label: 'Revenue', value: '$2M+' },
      { label: 'Areas', value: 'AI · 3D · Motion' },
      { label: 'Status', value: 'Active' },
    ],
    position: [-1, 0, -5.5], cameraPos: [2, 3, -3],
    color: '#818cf8', glow: '#6366f1',
  },
]

const DEFAULT_CAM: [number, number, number] = [10, 9, 10]
const DEFAULT_LOOK: [number, number, number] = [0, 0.5, 0]

/* ──────── UTILITIES ──────── */

const seededRand = (seed: number) => {
  const x = Math.sin(seed * 12.9898) * 43758.5453
  return x - Math.floor(x)
}

/* ──────── PATH SYSTEM ──────── */

function PathStones() {
  const { points, lights } = useMemo(() => {
    const pts = milestones.map(m => new THREE.Vector3(m.position[0], 0.02, m.position[2]))
    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.4)
    const samples = curve.getPoints(140)
    const stones = samples.map((p, i) => ({
      pos: [p.x + (seededRand(i) - 0.5) * 0.4, 0.02, p.z + (seededRand(i + 1) - 0.5) * 0.4] as [number, number, number],
      scale: 0.5 + seededRand(i + 50) * 0.6,
      rot: seededRand(i + 100) * Math.PI,
    }))
    const lights = samples
      .filter((_, i) => i % 14 === 0)
      .map((p, i) => ({
        pos: [p.x + (seededRand(i + 999) - 0.5) * 0.6, 0, p.z + (seededRand(i + 998) - 0.5) * 0.6] as [number, number, number],
        scale: 0.7 + seededRand(i + 777) * 0.4,
      }))
    return { points: stones, lights }
  }, [])

  return (
    <>
      <Instances limit={200} range={200}>
        <cylinderGeometry args={[0.18, 0.22, 0.08, 6]} />
        <meshStandardMaterial color="#1c1612" roughness={1} />
        {points.map((s, i) => (
          <Instance key={i} position={s.pos} scale={s.scale} rotation={[0, s.rot, 0]} />
        ))}
      </Instances>
      {lights.map((l, i) => (
        <group key={i} position={l.pos} scale={l.scale}>
          <mesh position={[0, 0.06, 0]}>
            <cylinderGeometry args={[0.04, 0.06, 0.12, 6]} />
            <meshStandardMaterial color="#e7d5b8" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.18, 0]}>
            <sphereGeometry args={[0.1, 8, 8]} />
            <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={1.8} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </>
  )
}

/* ──────── FOREST (instanced) ──────── */

function generateForest() {
  const trees: { pos: [number, number, number]; scale: number; rot: number; type: 0 | 1 }[] = []
  let i = 0
  while (trees.length < 80 && i < 600) {
    i++
    const angle = seededRand(i * 7) * Math.PI * 2
    const radius = 3.5 + seededRand(i * 11) * 11
    const x = Math.cos(angle) * radius
    const z = Math.sin(angle) * radius

    const tooCloseToMilestone = milestones.some(m =>
      Math.hypot(m.position[0] - x, m.position[2] - z) < 2
    )
    if (tooCloseToMilestone) continue

    const tooCloseToPath = milestones.some(m => {
      const dx = m.position[0] - x, dz = m.position[2] - z
      return Math.abs(dx) + Math.abs(dz) < 1.2
    })
    if (tooCloseToPath) continue

    trees.push({
      pos: [x, 0, z],
      scale: 0.55 + seededRand(i * 13) * 0.95,
      rot: seededRand(i * 17) * Math.PI * 2,
      type: seededRand(i * 19) > 0.6 ? 1 : 0,
    })
  }
  return trees
}

function Forest() {
  const trees = useMemo(generateForest, [])
  const treesA = trees.filter(t => t.type === 0)
  const treesB = trees.filter(t => t.type === 1)

  return (
    <>
      {/* Trunks (shared) */}
      <Instances limit={120}>
        <cylinderGeometry args={[0.1, 0.16, 1.2, 6]} />
        <meshStandardMaterial color="#1c1208" roughness={0.95} />
        {trees.map((t, i) => (
          <Instance key={i} position={[t.pos[0], 0.6 * t.scale, t.pos[2]]} scale={[t.scale, t.scale, t.scale]} rotation={[0, t.rot, 0]} />
        ))}
      </Instances>
      {/* Pine type A — broad fir */}
      <Instances limit={80}>
        <coneGeometry args={[0.65, 1.7, 7]} />
        <meshStandardMaterial color="#0a2515" roughness={0.9} flatShading />
        {treesA.map((t, i) => (
          <Instance key={i} position={[t.pos[0], 1.5 * t.scale, t.pos[2]]} scale={[t.scale, t.scale, t.scale]} rotation={[0, t.rot, 0]} />
        ))}
      </Instances>
      <Instances limit={80}>
        <coneGeometry args={[0.45, 1.2, 6]} />
        <meshStandardMaterial color="#13361f" roughness={0.9} flatShading />
        {treesA.map((t, i) => (
          <Instance key={i} position={[t.pos[0], 2.05 * t.scale, t.pos[2]]} scale={[t.scale, t.scale, t.scale]} rotation={[0, t.rot, 0]} />
        ))}
      </Instances>
      <Instances limit={80}>
        <coneGeometry args={[0.28, 0.8, 5]} />
        <meshStandardMaterial color="#1d4a2c" roughness={0.9} flatShading />
        {treesA.map((t, i) => (
          <Instance key={i} position={[t.pos[0], 2.55 * t.scale, t.pos[2]]} scale={[t.scale, t.scale, t.scale]} rotation={[0, t.rot, 0]} />
        ))}
      </Instances>
      {/* Pine type B — round canopy */}
      <Instances limit={80}>
        <icosahedronGeometry args={[0.7, 0]} />
        <meshStandardMaterial color="#13301c" roughness={0.9} flatShading />
        {treesB.map((t, i) => (
          <Instance key={i} position={[t.pos[0], 1.6 * t.scale, t.pos[2]]} scale={[t.scale, t.scale, t.scale]} rotation={[t.rot * 0.4, t.rot, 0]} />
        ))}
      </Instances>
      <Instances limit={80}>
        <icosahedronGeometry args={[0.45, 0]} />
        <meshStandardMaterial color="#1f4730" roughness={0.9} flatShading />
        {treesB.map((t, i) => (
          <Instance key={i} position={[t.pos[0], 2.1 * t.scale, t.pos[2]]} scale={[t.scale, t.scale, t.scale]} rotation={[0, t.rot * 1.3, 0]} />
        ))}
      </Instances>
    </>
  )
}

/* ──────── GROUND ROCKS ──────── */

function GroundDetails() {
  const rocks = useMemo(() => {
    const arr: { pos: [number, number, number]; scale: number; rot: [number, number, number] }[] = []
    for (let i = 0; i < 30; i++) {
      const angle = seededRand(i * 23) * Math.PI * 2
      const r = 3 + seededRand(i * 29) * 10
      const x = Math.cos(angle) * r
      const z = Math.sin(angle) * r
      const tooClose = milestones.some(m => Math.hypot(m.position[0] - x, m.position[2] - z) < 1.5)
      if (tooClose) continue
      arr.push({
        pos: [x, 0.05, z],
        scale: 0.18 + seededRand(i * 31) * 0.35,
        rot: [seededRand(i * 37) * 0.5, seededRand(i * 41) * Math.PI, seededRand(i * 43) * 0.5],
      })
    }
    return arr
  }, [])

  return (
    <Instances limit={40}>
      <icosahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color="#2a2a30" roughness={0.95} flatShading />
      {rocks.map((r, i) => (
        <Instance key={i} position={r.pos} scale={r.scale} rotation={r.rot} />
      ))}
    </Instances>
  )
}

/* ──────── 1. ANCIENT TREE ──────── */

function AncientTree({ hovered, focused, color }: { hovered: boolean; focused: boolean; color: string }) {
  const groupRef = useRef<THREE.Group>(null)
  const intensity = focused ? 0.7 : hovered ? 0.4 : 0.08

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.z = Math.sin(clock.elapsedTime * 0.4) * 0.012
    }
  })

  return (
    <group ref={groupRef}>
      {/* Visible roots */}
      {[[0.4, 0, 0.2], [-0.3, 0, 0.4], [0.2, 0, -0.4], [-0.4, 0, -0.2]].map((p, i) => (
        <mesh key={i} position={p as [number, number, number]} rotation={[Math.PI / 2.5, 0, i * 1.5]}>
          <coneGeometry args={[0.1, 0.5, 5]} />
          <meshStandardMaterial color="#1f1208" roughness={0.95} flatShading />
        </mesh>
      ))}
      {/* Twisted trunk in segments */}
      <mesh position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.32, 0.45, 1, 8]} />
        <meshStandardMaterial color="#2a1810" roughness={0.95} flatShading />
      </mesh>
      <mesh position={[0.05, 1.3, 0.05]} rotation={[0, 0, 0.08]}>
        <cylinderGeometry args={[0.26, 0.32, 0.7, 8]} />
        <meshStandardMaterial color="#2a1810" roughness={0.95} flatShading />
      </mesh>
      <mesh position={[0.1, 1.85, 0.05]} rotation={[0, 0, 0.05]}>
        <cylinderGeometry args={[0.2, 0.26, 0.5, 8]} />
        <meshStandardMaterial color="#2a1810" roughness={0.95} flatShading />
      </mesh>
      {/* Outstretched branches */}
      <mesh position={[0.5, 1.7, 0.3]} rotation={[0, 0.5, -0.5]}>
        <cylinderGeometry args={[0.04, 0.08, 0.6, 6]} />
        <meshStandardMaterial color="#2a1810" roughness={0.95} />
      </mesh>
      <mesh position={[-0.45, 1.5, -0.2]} rotation={[0, -0.6, 0.6]}>
        <cylinderGeometry args={[0.04, 0.08, 0.55, 6]} />
        <meshStandardMaterial color="#2a1810" roughness={0.95} />
      </mesh>
      {/* Foliage clusters — multiple */}
      <mesh position={[0, 2.4, 0]}>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial color="#1a3525" roughness={0.85} emissive={color} emissiveIntensity={intensity} flatShading />
      </mesh>
      <mesh position={[0.65, 2.7, 0.3]}>
        <icosahedronGeometry args={[0.6, 1]} />
        <meshStandardMaterial color="#264e35" roughness={0.85} emissive={color} emissiveIntensity={intensity * 0.8} flatShading />
      </mesh>
      <mesh position={[-0.55, 2.6, -0.2]}>
        <icosahedronGeometry args={[0.7, 1]} />
        <meshStandardMaterial color="#1f3d2a" roughness={0.85} emissive={color} emissiveIntensity={intensity * 0.85} flatShading />
      </mesh>
      <mesh position={[0.2, 3.1, -0.3]}>
        <icosahedronGeometry args={[0.5, 1]} />
        <meshStandardMaterial color="#2c5840" roughness={0.85} emissive={color} emissiveIntensity={intensity * 0.7} flatShading />
      </mesh>
      {/* Tiny glowing fruits */}
      {focused && (
        <>
          <mesh position={[0.4, 2.5, 0.4]}><sphereGeometry args={[0.06, 8, 8]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={2} toneMapped={false} /></mesh>
          <mesh position={[-0.3, 2.8, 0.3]}><sphereGeometry args={[0.05, 8, 8]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={2} toneMapped={false} /></mesh>
          <mesh position={[0.1, 3, -0.4]}><sphereGeometry args={[0.05, 8, 8]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={2} toneMapped={false} /></mesh>
        </>
      )}
      {/* Mushrooms at base */}
      <group position={[0.5, 0, 0.3]} scale={0.6}>
        <mesh position={[0, 0.05, 0]}><cylinderGeometry args={[0.04, 0.05, 0.1, 6]} /><meshStandardMaterial color="#e8dcc0" /></mesh>
        <mesh position={[0, 0.13, 0]}><sphereGeometry args={[0.08, 8, 6]} /><meshStandardMaterial color="#a8312a" emissive="#a8312a" emissiveIntensity={0.2} /></mesh>
      </group>
      <group position={[-0.4, 0, -0.4]} scale={0.5}>
        <mesh position={[0, 0.04, 0]}><cylinderGeometry args={[0.03, 0.04, 0.08, 6]} /><meshStandardMaterial color="#e8dcc0" /></mesh>
        <mesh position={[0, 0.1, 0]}><sphereGeometry args={[0.07, 8, 6]} /><meshStandardMaterial color="#c54824" emissive="#c54824" emissiveIntensity={0.15} /></mesh>
      </group>
    </group>
  )
}

/* ──────── 2. LANTERN ──────── */

function Lantern({ hovered, focused, color, glow }: { hovered: boolean; focused: boolean; color: string; glow: string }) {
  const lightRef = useRef<THREE.PointLight>(null)
  const flameRef = useRef<THREE.Mesh>(null)

  useFrame(({ clock }) => {
    if (lightRef.current) {
      lightRef.current.intensity = 2.2 + Math.sin(clock.elapsedTime * 5) * 0.4 + (hovered ? 1.5 : 0)
    }
    if (flameRef.current) {
      const s = 1 + Math.sin(clock.elapsedTime * 9) * 0.15
      flameRef.current.scale.set(s * 0.9, s * 1.1, s * 0.9)
    }
  })

  const emissive = focused ? 4.5 : hovered ? 3.2 : 2

  return (
    <group>
      {/* Wooden post — taller, with iron bands */}
      <mesh position={[0, 1.1, 0]}>
        <cylinderGeometry args={[0.06, 0.09, 2.2, 8]} />
        <meshStandardMaterial color="#2a1c10" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.085, 0.085, 0.06, 8]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.4} metalness={0.8} />
      </mesh>
      <mesh position={[0, 1.7, 0]}>
        <cylinderGeometry args={[0.075, 0.075, 0.06, 8]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.4} metalness={0.8} />
      </mesh>
      {/* Curved hanger arm */}
      <mesh position={[0.18, 2.2, 0]} rotation={[0, 0, -Math.PI / 4]}>
        <cylinderGeometry args={[0.025, 0.025, 0.4, 6]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.5} metalness={0.7} />
      </mesh>
      <mesh position={[0.4, 2.15, 0]}>
        <torusGeometry args={[0.04, 0.012, 6, 12]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.5} metalness={0.7} />
      </mesh>
      {/* Hanging chain */}
      {[0, 0.06, 0.12].map((y, i) => (
        <mesh key={i} position={[0.4, 2.05 - y, 0]} rotation={[i % 2 ? Math.PI / 2 : 0, 0, 0]}>
          <torusGeometry args={[0.03, 0.008, 4, 8]} />
          <meshStandardMaterial color="#0f0f0f" roughness={0.4} metalness={0.9} />
        </mesh>
      ))}
      {/* LANTERN BODY — hexagonal cage with glass */}
      <Float speed={1.2} rotationIntensity={0.1} floatIntensity={0.15}>
        <group position={[0.4, 1.75, 0]}>
          {/* Top cap */}
          <mesh position={[0, 0.3, 0]}>
            <coneGeometry args={[0.18, 0.12, 6]} />
            <meshStandardMaterial color="#1a1a1a" roughness={0.5} metalness={0.7} />
          </mesh>
          <mesh position={[0, 0.39, 0]}>
            <sphereGeometry args={[0.025, 6, 6]} />
            <meshStandardMaterial color="#1a1a1a" roughness={0.4} metalness={0.8} />
          </mesh>
          {/* Top frame ring */}
          <mesh position={[0, 0.22, 0]}>
            <torusGeometry args={[0.13, 0.015, 6, 12]} />
            <meshStandardMaterial color="#0f0f0f" roughness={0.4} metalness={0.9} />
          </mesh>
          {/* Vertical cage bars */}
          {Array.from({ length: 6 }).map((_, i) => {
            const a = (i / 6) * Math.PI * 2
            return (
              <mesh key={i} position={[Math.cos(a) * 0.13, 0, Math.sin(a) * 0.13]}>
                <cylinderGeometry args={[0.012, 0.012, 0.42, 4]} />
                <meshStandardMaterial color="#0f0f0f" roughness={0.4} metalness={0.9} />
              </mesh>
            )
          })}
          {/* Bottom frame ring */}
          <mesh position={[0, -0.22, 0]}>
            <torusGeometry args={[0.13, 0.015, 6, 12]} />
            <meshStandardMaterial color="#0f0f0f" roughness={0.4} metalness={0.9} />
          </mesh>
          {/* Bottom plate */}
          <mesh position={[0, -0.24, 0]}>
            <cylinderGeometry args={[0.13, 0.14, 0.04, 6]} />
            <meshStandardMaterial color="#1a1a1a" roughness={0.5} metalness={0.7} />
          </mesh>
          {/* Inner glow body (glass effect) */}
          <mesh>
            <cylinderGeometry args={[0.1, 0.1, 0.4, 6]} />
            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={emissive}
              transparent
              opacity={0.7}
              toneMapped={false}
            />
          </mesh>
          {/* Flame core */}
          <mesh ref={flameRef} position={[0, 0, 0]}>
            <coneGeometry args={[0.04, 0.18, 6]} />
            <meshStandardMaterial color="#fff5d4" emissive="#fff5d4" emissiveIntensity={6} toneMapped={false} />
          </mesh>
        </group>
      </Float>
      {/* Lantern light */}
      <pointLight ref={lightRef} position={[0.4, 1.75, 0]} color={glow} intensity={2.2} distance={7} decay={1.5} />
      {/* Mosquitoes/moths around the lantern */}
      <Sparkles count={20} scale={[1.4, 1.4, 1.4]} position={[0.4, 1.75, 0]} size={1.5} speed={2} color="#fef3c7" opacity={0.8} />
      {/* Ground halo */}
      <mesh position={[0.4, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0, 1.5, 32]} />
        <meshBasicMaterial color={glow} transparent opacity={hovered || focused ? 0.18 : 0.1} />
      </mesh>
    </group>
  )
}

/* ──────── 3. SIGNPOST ──────── */

function Signpost({ hovered, focused, color }: { hovered: boolean; focused: boolean; color: string }) {
  const intensity = focused ? 1.4 : hovered ? 0.7 : 0.15
  return (
    <group>
      {/* Stone base */}
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.28, 0.32, 0.2, 6]} />
        <meshStandardMaterial color="#3a3a40" roughness={0.95} flatShading />
      </mesh>
      {/* Weathered post */}
      <mesh position={[0, 1.05, 0]}>
        <cylinderGeometry args={[0.07, 0.08, 1.7, 6]} />
        <meshStandardMaterial color="#3a2818" roughness={0.95} flatShading />
      </mesh>
      {/* Sign 1 — pointing right */}
      <group position={[0.32, 1.65, 0]}>
        <mesh>
          <boxGeometry args={[0.6, 0.2, 0.05]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={intensity} roughness={0.5} />
        </mesh>
        <mesh position={[-0.3, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <coneGeometry args={[0.1, 0.15, 4]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={intensity * 0.8} />
        </mesh>
      </group>
      {/* Sign 2 — pointing back-left */}
      <group position={[-0.28, 1.3, 0.1]} rotation={[0, 0.7, 0]}>
        <mesh>
          <boxGeometry args={[0.5, 0.16, 0.04]} />
          <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={intensity * 0.7} roughness={0.5} />
        </mesh>
      </group>
      {/* Sign 3 — pointing forward */}
      <group position={[0.18, 0.95, -0.1]} rotation={[0, -0.4, 0]}>
        <mesh>
          <boxGeometry args={[0.42, 0.14, 0.04]} />
          <meshStandardMaterial color="#a78bfa" emissive="#a78bfa" emissiveIntensity={intensity * 0.6} roughness={0.5} />
        </mesh>
      </group>
      {/* Top decoration */}
      <mesh position={[0, 1.95, 0]}>
        <sphereGeometry args={[0.06, 8, 8]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={focused ? 2 : 0.4} toneMapped={false} />
      </mesh>
      {/* Small rocks around base */}
      {[[0.25, -0.15], [-0.2, -0.18], [0.05, 0.22]].map((p, i) => (
        <mesh key={i} position={[p[0], 0.04, p[1]]} scale={0.15 + seededRand(i + 50) * 0.1}>
          <icosahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color="#2a2a30" roughness={0.95} flatShading />
        </mesh>
      ))}
    </group>
  )
}

/* ──────── 4. CAMP — tent + fire + logs ──────── */

function CampScene({ hovered, focused, color, glow }: { hovered: boolean; focused: boolean; color: string; glow: string }) {
  const fireMain = useRef<THREE.Mesh>(null)
  const fireMid = useRef<THREE.Mesh>(null)
  const fireTop = useRef<THREE.Mesh>(null)
  const fireLight = useRef<THREE.PointLight>(null)
  const tentGlow = useRef<THREE.MeshStandardMaterial>(null)

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (fireMain.current) fireMain.current.scale.set(1 + Math.sin(t * 8) * 0.1, 1 + Math.sin(t * 11) * 0.15, 1 + Math.sin(t * 8) * 0.1)
    if (fireMid.current) fireMid.current.scale.set(1 + Math.sin(t * 9 + 1) * 0.12, 1 + Math.sin(t * 10) * 0.18, 1 + Math.sin(t * 9 + 1) * 0.12)
    if (fireTop.current) fireTop.current.scale.set(1 + Math.sin(t * 12 + 2) * 0.2, 1 + Math.sin(t * 13) * 0.25, 1 + Math.sin(t * 12 + 2) * 0.2)
    if (fireLight.current) fireLight.current.intensity = 2 + Math.sin(t * 7) * 0.5 + (hovered ? 1.5 : 0)
    if (tentGlow.current) tentGlow.current.emissiveIntensity = 0.4 + Math.sin(t * 3) * 0.15 + (focused ? 0.4 : 0)
  })

  const fireIntensity = focused ? 5 : hovered ? 4 : 3

  return (
    <group>
      {/* === TENT === */}
      <group position={[-0.7, 0, 0]}>
        {/* Main tent body — triangular prism */}
        <mesh position={[0, 0.4, 0]} rotation={[0, 0, 0]}>
          <coneGeometry args={[0.7, 0.85, 4, 1]} />
          <meshStandardMaterial color={color} roughness={0.85} flatShading />
        </mesh>
        {/* Inner glow (light leak) */}
        <mesh position={[0, 0.35, 0]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[0.55, 0.7, 4, 1]} />
          <meshStandardMaterial ref={tentGlow} color={glow} emissive={glow} emissiveIntensity={0.4} transparent opacity={0.4} side={THREE.BackSide} />
        </mesh>
        {/* Door flap (slightly open) */}
        <mesh position={[0, 0.3, 0.4]} rotation={[0.3, Math.PI / 4, 0]}>
          <planeGeometry args={[0.35, 0.5]} />
          <meshStandardMaterial color="#2a3525" roughness={0.9} side={THREE.DoubleSide} />
        </mesh>
        {/* Ropes to stakes */}
        <mesh position={[0.45, 0.15, 0.45]} rotation={[Math.PI / 3, 0, -Math.PI / 4]}>
          <cylinderGeometry args={[0.005, 0.005, 0.5, 4]} />
          <meshStandardMaterial color="#a89070" />
        </mesh>
        <mesh position={[-0.45, 0.15, 0.45]} rotation={[Math.PI / 3, 0, Math.PI / 4]}>
          <cylinderGeometry args={[0.005, 0.005, 0.5, 4]} />
          <meshStandardMaterial color="#a89070" />
        </mesh>
        {/* Stakes */}
        <mesh position={[0.6, 0.04, 0.6]}><cylinderGeometry args={[0.01, 0.01, 0.08, 4]} /><meshStandardMaterial color="#1a1208" /></mesh>
        <mesh position={[-0.6, 0.04, 0.6]}><cylinderGeometry args={[0.01, 0.01, 0.08, 4]} /><meshStandardMaterial color="#1a1208" /></mesh>
      </group>

      {/* === CAMPFIRE === */}
      <group position={[0.6, 0, 0.2]}>
        {/* Stone ring */}
        {Array.from({ length: 6 }).map((_, i) => {
          const a = (i / 6) * Math.PI * 2
          return (
            <mesh key={i} position={[Math.cos(a) * 0.28, 0.04, Math.sin(a) * 0.28]} scale={0.08 + seededRand(i + 70) * 0.04}>
              <icosahedronGeometry args={[1, 0]} />
              <meshStandardMaterial color="#3a3a40" roughness={0.95} flatShading />
            </mesh>
          )
        })}
        {/* Burning logs (tipi shape) */}
        <mesh position={[0, 0.1, 0]} rotation={[0.3, 0, 0.3]}>
          <cylinderGeometry args={[0.04, 0.05, 0.3, 6]} />
          <meshStandardMaterial color="#1a0f06" roughness={0.95} emissive="#5a1f0a" emissiveIntensity={0.4} />
        </mesh>
        <mesh position={[0, 0.1, 0]} rotation={[-0.2, 1.5, 0.3]}>
          <cylinderGeometry args={[0.04, 0.05, 0.3, 6]} />
          <meshStandardMaterial color="#1a0f06" roughness={0.95} emissive="#5a1f0a" emissiveIntensity={0.4} />
        </mesh>
        <mesh position={[0, 0.1, 0]} rotation={[0.4, -1, -0.4]}>
          <cylinderGeometry args={[0.04, 0.05, 0.3, 6]} />
          <meshStandardMaterial color="#1a0f06" roughness={0.95} emissive="#5a1f0a" emissiveIntensity={0.4} />
        </mesh>
        {/* Fire layers */}
        <mesh ref={fireMain} position={[0, 0.18, 0]}>
          <coneGeometry args={[0.12, 0.3, 6]} />
          <meshStandardMaterial color="#ea580c" emissive="#ea580c" emissiveIntensity={fireIntensity} transparent opacity={0.85} toneMapped={false} />
        </mesh>
        <mesh ref={fireMid} position={[0, 0.25, 0]}>
          <coneGeometry args={[0.08, 0.25, 6]} />
          <meshStandardMaterial color="#fb923c" emissive="#fb923c" emissiveIntensity={fireIntensity * 1.2} transparent opacity={0.9} toneMapped={false} />
        </mesh>
        <mesh ref={fireTop} position={[0, 0.32, 0]}>
          <coneGeometry args={[0.05, 0.2, 6]} />
          <meshStandardMaterial color="#fef3c7" emissive="#fef3c7" emissiveIntensity={fireIntensity * 1.5} transparent opacity={0.95} toneMapped={false} />
        </mesh>
        {/* Embers / sparks */}
        <Sparkles count={15} scale={[0.6, 1.2, 0.6]} position={[0, 0.5, 0]} size={2} speed={1.5} color="#fb923c" opacity={0.9} />
        {/* Smoke trail */}
        <Sparkles count={10} scale={[0.4, 2, 0.4]} position={[0, 1.2, 0]} size={3} speed={0.4} color="#94a3b8" opacity={0.3} />
        {/* Fire light */}
        <pointLight ref={fireLight} position={[0, 0.3, 0]} color="#f97316" intensity={2} distance={5} decay={1.5} />
      </group>

      {/* === SITTING LOG === */}
      <mesh position={[0.3, 0.07, -0.45]} rotation={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.5, 8]} />
        <meshStandardMaterial color="#3a2418" roughness={0.95} />
      </mesh>
      <mesh position={[-0.1, 0.07, -0.5]} rotation={[0, -0.5, 0]}>
        <cylinderGeometry args={[0.07, 0.07, 0.4, 8]} />
        <meshStandardMaterial color="#3a2418" roughness={0.95} />
      </mesh>
    </group>
  )
}

/* ──────── 5. WATCHTOWER ──────── */

function Watchtower({ hovered, focused, color, glow }: { hovered: boolean; focused: boolean; color: string; glow: string }) {
  const beaconRef = useRef<THREE.Group>(null)
  const flagRef = useRef<THREE.Mesh>(null)

  useFrame(({ clock }) => {
    if (beaconRef.current) beaconRef.current.rotation.y = clock.elapsedTime * 0.7
    if (flagRef.current) flagRef.current.rotation.y = Math.sin(clock.elapsedTime * 2) * 0.15
  })

  const intensity = focused ? 4 : hovered ? 2.5 : 1
  return (
    <group>
      {/* Stone base */}
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.6, 0.7, 0.4, 8]} />
        <meshStandardMaterial color="#2a2a30" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, 0.42, 0]}>
        <torusGeometry args={[0.55, 0.04, 6, 16]} />
        <meshStandardMaterial color="#1a1a20" roughness={0.6} metalness={0.4} />
      </mesh>
      {/* Wooden body */}
      <mesh position={[0, 1.5, 0]}>
        <cylinderGeometry args={[0.28, 0.35, 2, 8]} />
        <meshStandardMaterial color="#3a2818" roughness={0.85} />
      </mesh>
      {/* Wood plank bands */}
      {[0.8, 1.4, 2].map((y, i) => (
        <mesh key={i} position={[0, y, 0]}>
          <torusGeometry args={[0.31, 0.025, 6, 16]} />
          <meshStandardMaterial color="#1f1208" roughness={0.6} metalness={0.4} />
        </mesh>
      ))}
      {/* Small windows */}
      <mesh position={[0, 1, 0.32]}>
        <boxGeometry args={[0.12, 0.18, 0.04]} />
        <meshStandardMaterial color={glow} emissive={glow} emissiveIntensity={focused ? 2 : 1} toneMapped={false} />
      </mesh>
      <mesh position={[0.32, 1.6, 0]}>
        <boxGeometry args={[0.04, 0.18, 0.12]} />
        <meshStandardMaterial color={glow} emissive={glow} emissiveIntensity={focused ? 2 : 1} toneMapped={false} />
      </mesh>
      <mesh position={[-0.32, 1.2, 0]}>
        <boxGeometry args={[0.04, 0.16, 0.1]} />
        <meshStandardMaterial color={glow} emissive={glow} emissiveIntensity={focused ? 2 : 1} toneMapped={false} />
      </mesh>
      {/* Observation deck */}
      <mesh position={[0, 2.6, 0]}>
        <cylinderGeometry args={[0.5, 0.5, 0.08, 8]} />
        <meshStandardMaterial color="#2a1810" roughness={0.85} />
      </mesh>
      {/* Railing posts */}
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i / 8) * Math.PI * 2
        return (
          <mesh key={i} position={[Math.cos(a) * 0.45, 2.78, Math.sin(a) * 0.45]}>
            <cylinderGeometry args={[0.015, 0.015, 0.18, 4]} />
            <meshStandardMaterial color="#1f1208" />
          </mesh>
        )
      })}
      <mesh position={[0, 2.88, 0]}>
        <torusGeometry args={[0.45, 0.012, 6, 16]} />
        <meshStandardMaterial color="#1f1208" />
      </mesh>
      {/* Lookout cabin */}
      <mesh position={[0, 3.05, 0]}>
        <cylinderGeometry args={[0.32, 0.36, 0.3, 8]} />
        <meshStandardMaterial color="#3a2818" roughness={0.85} />
      </mesh>
      {/* Beacon (rotating light) */}
      <group ref={beaconRef} position={[0, 3.2, 0]}>
        <mesh>
          <boxGeometry args={[0.7, 0.05, 0.1]} />
          <meshStandardMaterial color={glow} emissive={glow} emissiveIntensity={intensity} toneMapped={false} />
        </mesh>
        <mesh rotation={[0, Math.PI / 2, 0]}>
          <boxGeometry args={[0.5, 0.04, 0.08]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={intensity * 0.7} toneMapped={false} />
        </mesh>
      </group>
      {/* Conical roof */}
      <mesh position={[0, 3.4, 0]}>
        <coneGeometry args={[0.4, 0.4, 8]} />
        <meshStandardMaterial color="#2a2a30" roughness={0.5} metalness={0.3} flatShading />
      </mesh>
      {/* Flagpole + flag */}
      <mesh position={[0, 3.75, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.4, 4]} />
        <meshStandardMaterial color="#1a1a1a" metalness={0.6} />
      </mesh>
      <mesh ref={flagRef} position={[0.12, 3.85, 0]}>
        <planeGeometry args={[0.2, 0.13]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={focused ? 0.7 : 0.2} side={THREE.DoubleSide} />
      </mesh>
      {/* Beacon point light */}
      <pointLight position={[0, 3.2, 0]} color={glow} intensity={hovered || focused ? 4 : 2} distance={9} decay={1.5} />
      {/* Aerial fireflies */}
      <Sparkles count={12} scale={[1.2, 1.5, 1.2]} position={[0, 3.3, 0]} size={1.3} speed={1.2} color={color} opacity={0.9} />
    </group>
  )
}

/* ──────── RENDERER MAP ──────── */

const RENDERERS = { tree: AncientTree, lantern: Lantern, signpost: Signpost, tent: CampScene, tower: Watchtower } as const

/* ──────── MILESTONE NODE (object + halo) ──────── */

function MilestoneNode({
  data, focusedId, onSelect,
}: { data: Milestone; focusedId: string | null; onSelect: (id: string) => void }) {
  const [hovered, setHovered] = useState(false)
  const focused = focusedId === data.id
  const Renderer = RENDERERS[data.type]

  return (
    <group
      position={data.position}
      onPointerEnter={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer' }}
      onPointerLeave={() => { setHovered(false); document.body.style.cursor = 'none' }}
      onClick={(e) => { e.stopPropagation(); onSelect(data.id) }}
    >
      <Renderer hovered={hovered} focused={focused} color={data.color} glow={data.glow} />
      <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.85, 1.05, 32]} />
        <meshBasicMaterial color={data.color} transparent opacity={hovered || focused ? 0.7 : 0.18} />
      </mesh>
      <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.85, 32]} />
        <meshBasicMaterial color={data.color} transparent opacity={hovered || focused ? 0.12 : 0.04} />
      </mesh>
    </group>
  )
}

/* ──────── IN-WORLD 3D INFO CARD ──────── */

function InWorldCard({ milestone, onClose }: { milestone: Milestone; onClose: () => void }) {
  const cardY = milestone.position[1] + 4.2

  return (
    <>
      {/* Connector line from object to card */}
      <Line
        points={[
          [milestone.position[0], milestone.position[1] + 1.2, milestone.position[2]],
          [milestone.position[0], cardY - 0.6, milestone.position[2]],
        ]}
        color={milestone.color}
        lineWidth={1}
        transparent
        opacity={0.5}
        dashed
        dashSize={0.1}
        gapSize={0.08}
      />
      <Billboard
        position={[milestone.position[0], cardY, milestone.position[2]]}
        follow={true}
      >
        <Float speed={1.5} rotationIntensity={0} floatIntensity={0.2}>
          <Html
            center
            transform
            distanceFactor={6}
            zIndexRange={[10, 0]}
            style={{ pointerEvents: 'auto' }}
          >
            <div
              style={{
                width: 280,
                padding: 20,
                borderRadius: 16,
                background: 'rgba(8, 12, 24, 0.85)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                border: `1px solid ${milestone.color}40`,
                boxShadow: `0 0 40px ${milestone.color}30, inset 0 1px 0 rgba(255,255,255,0.06)`,
                fontFamily: 'var(--font-body), Inter, sans-serif',
                color: 'white',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ width: 6, height: 6, borderRadius: 999, background: milestone.color, boxShadow: `0 0 12px ${milestone.color}` }} />
                  <span style={{ fontSize: 10, letterSpacing: '0.25em', textTransform: 'uppercase', color: milestone.color }}>
                    {milestone.year}
                  </span>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); onClose() }}
                  style={{
                    fontSize: 9,
                    letterSpacing: '0.2em',
                    color: 'rgba(255,255,255,0.4)',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    padding: 0,
                  }}
                  data-hover
                >
                  CLOSE ×
                </button>
              </div>
              <div style={{ fontSize: 22, fontWeight: 700, lineHeight: 1.1, fontFamily: 'var(--font-heading), sans-serif', marginBottom: 4 }}>
                {milestone.title}
              </div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginBottom: 14 }}>
                {milestone.tagline}
              </div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.7)', lineHeight: 1.55, marginBottom: 16 }}>
                {milestone.description}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {milestone.metrics.map((m, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 8 }}>
                    <span style={{ fontSize: 9, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)' }}>{m.label}</span>
                    <span style={{ fontSize: 11, color: 'white', fontWeight: 500 }}>{m.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </Html>
        </Float>
      </Billboard>
    </>
  )
}

/* ──────── GROUND ──────── */

function Ground() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[60, 60, 1, 1]} />
        <meshStandardMaterial color="#070f0a" roughness={1} metalness={0} />
      </mesh>
      {/* Subtle grid */}
      <gridHelper args={[60, 30, '#0a2e1c', '#06180e']} position={[0, 0, 0]} />
      {/* Soft circle clearing */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
        <ringGeometry args={[6, 8, 64]} />
        <meshBasicMaterial color="#102a1d" transparent opacity={0.25} />
      </mesh>
    </group>
  )
}

/* ──────── CAMERA + AUTOROTATE ──────── */

function CameraRig({
  controlsRef, focused,
}: {
  controlsRef: React.RefObject<CameraControls | null>
  focused: Milestone | null
}) {
  useEffect(() => {
    if (!controlsRef.current) return
    if (focused) {
      controlsRef.current.setLookAt(
        focused.cameraPos[0], focused.cameraPos[1], focused.cameraPos[2],
        focused.position[0], focused.position[1] + 1.6, focused.position[2],
        true
      )
    } else {
      controlsRef.current.setLookAt(
        DEFAULT_CAM[0], DEFAULT_CAM[1], DEFAULT_CAM[2],
        DEFAULT_LOOK[0], DEFAULT_LOOK[1], DEFAULT_LOOK[2],
        true
      )
    }
  }, [focused, controlsRef])
  return null
}

function AutoRotate({ controlsRef, paused }: { controlsRef: React.RefObject<CameraControls | null>; paused: boolean }) {
  useFrame((_, delta) => {
    if (paused) return
    if (controlsRef.current) {
      controlsRef.current.azimuthAngle += delta * 0.04
    }
  })
  return null
}

/* ──────── SCENE ──────── */

function Scene({
  controlsRef, focusedId, onSelect, onClose,
}: {
  controlsRef: React.RefObject<CameraControls | null>
  focusedId: string | null
  onSelect: (id: string) => void
  onClose: () => void
}) {
  const focused = milestones.find(m => m.id === focusedId) ?? null
  return (
    <>
      <fog attach="fog" args={['#040a08', 8, 30]} />
      <color attach="background" args={['#040a08']} />

      <ambientLight intensity={0.22} color="#94a3b8" />
      <directionalLight
        position={[8, 14, 4]}
        intensity={0.7}
        color="#dbeafe"
      />
      <hemisphereLight args={['#1e3a5f', '#070f08', 0.4]} />
      {/* Moon glow */}
      <pointLight position={[0, 18, -20]} color="#a5b4fc" intensity={0.3} distance={50} />

      <Ground />
      <PathStones />
      <Forest />
      <GroundDetails />

      <Stars radius={60} depth={30} count={2500} factor={3.5} saturation={0} fade speed={0.3} />
      <Sparkles count={120} scale={[24, 6, 24]} size={1.8} speed={0.3} color="#fde047" opacity={0.6} />

      {milestones.map(m => (
        <MilestoneNode key={m.id} data={m} focusedId={focusedId} onSelect={onSelect} />
      ))}

      {focused && <InWorldCard milestone={focused} onClose={onClose} />}

      <CameraControls
        ref={controlsRef}
        minDistance={2.5}
        maxDistance={18}
        minPolarAngle={Math.PI / 6}
        maxPolarAngle={Math.PI / 2.4}
        smoothTime={0.6}
        draggingSmoothTime={0.15}
      />
      <CameraRig controlsRef={controlsRef} focused={focused} />
      <AutoRotate controlsRef={controlsRef} paused={!!focusedId} />
    </>
  )
}

/* ──────── EXPORTED COMPONENT ──────── */

export function JourneyMap() {
  const controlsRef = useRef<CameraControls>(null)
  const [focusedId, setFocusedId] = useState<string | null>(null)
  const [dpr, setDpr] = useState<number>(1.5)

  const handleSelect = (id: string) => setFocusedId(prev => prev === id ? null : id)
  const handleClose = () => setFocusedId(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') handleClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <section id="journey" className="relative w-full bg-[#030712] py-32 overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#030712] to-transparent z-10 pointer-events-none" />
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#030712] to-transparent z-10 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 mb-12 relative z-20">
        <p className="eyebrow mb-6">Our Journey</p>
        <h2 className="section-title">
          Five years,<br />
          <span className="text-white/30">five chapters.</span>
        </h2>
        <p className="mt-6 max-w-md section-subtitle">
          Click any object to zoom in. Drag to orbit the forest.{' '}
          <kbd className="px-1.5 py-0.5 text-[10px] border border-white/10 rounded bg-white/5">esc</kbd> to reset.
        </p>
      </div>

      <div className="relative w-full" style={{ height: '85vh' }}>
        <Canvas
          camera={{ position: DEFAULT_CAM, fov: 50 }}
          dpr={dpr}
          gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
        >
          <Suspense fallback={null}>
            <PerformanceMonitor
              onIncline={() => setDpr(prev => Math.min(2, prev + 0.25))}
              onDecline={() => setDpr(prev => Math.max(1, prev - 0.25))}
              flipflops={3}
            />
            <Scene controlsRef={controlsRef} focusedId={focusedId} onSelect={handleSelect} onClose={handleClose} />
          </Suspense>
        </Canvas>

        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at center, transparent 50%, rgba(3,7,18,0.7) 100%)' }}
        />

        {!focusedId && (
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
            <div className="flex items-center gap-3 text-white/30 text-[10px] tracking-[0.25em] uppercase">
              <span className="w-8 h-px bg-white/20" />
              click any object to explore
              <span className="w-8 h-px bg-white/20" />
            </div>
          </div>
        )}
      </div>

      <div className="max-w-7xl mx-auto px-6 mt-12 relative z-20">
        <div className="flex flex-wrap gap-3">
          {milestones.map(m => (
            <button
              key={m.id}
              onClick={() => handleSelect(m.id)}
              className={`group flex items-center gap-3 px-4 py-3 rounded-full border transition-all duration-300 ${
                focusedId === m.id
                  ? 'border-white/20 bg-white/[0.04]'
                  : 'border-white/5 hover:border-white/10 hover:bg-white/[0.02]'
              }`}
              data-hover
            >
              <span
                className="w-1.5 h-1.5 rounded-full transition-all"
                style={{ background: m.color, boxShadow: focusedId === m.id ? `0 0 10px ${m.color}` : 'none' }}
              />
              <span className="text-[11px] tracking-[0.2em] uppercase text-white/50 group-hover:text-white/80 transition-colors">
                {m.year}
              </span>
              <span className="text-xs text-white/70 font-medium hidden sm:inline">{m.title}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
