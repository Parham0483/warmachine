import { useRef, Suspense, memo } from 'react'
import { Canvas, useFrame, useLoader } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { TextureLoader } from 'three'
import { StarField } from './StarField'
import { AtmosphereShader } from './AtmosphereShader'
import { IncidentSpike } from './IncidentSpike'
import { useIncidentStore } from '../store/incidentStore'
import { useFilteredIncidents } from '../hooks/useIncidents'
import type { Incident } from '../types'

const EARTH_DAY = 'https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg'
const EARTH_NIGHT = 'https://unpkg.com/three-globe/example/img/earth-night.jpg'
const EARTH_BUMP = 'https://unpkg.com/three-globe/example/img/earth-topology.png'

function Earth() {
  const meshRef = useRef<THREE.Mesh>(null)
  const [dayTex, , bumpTex] = useLoader(TextureLoader, [EARTH_DAY, EARTH_NIGHT, EARTH_BUMP])

  useFrame((_state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.05
    }
  })

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[1, 64, 64]} />
      <meshStandardMaterial
        map={dayTex}
        bumpMap={bumpTex}
        bumpScale={0.02}
        roughness={0.8}
        metalness={0.1}
      />
    </mesh>
  )
}

// Memoize spikes so they only re-render when their own incident data changes
const MemoSpike = memo(IncidentSpike)

interface GlobeSceneProps {
  incidents: Incident[]
  autoRotate: boolean
}

function GlobeScene({ incidents, autoRotate }: GlobeSceneProps) {
  return (
    <>
      {/* Lighting */}
      <ambientLight color={0x111133} intensity={0.5} />
      <directionalLight position={[100, 10, 50]} intensity={1.5} color="#fff5e0" />
      <pointLight position={[-5, 3, -5]} intensity={0.3} color="#3366ff" />

      {/* Scene */}
      <Suspense fallback={null}>
        <Earth />
        <AtmosphereShader />
      </Suspense>

      <StarField count={8000} />

      {/* Incident spikes */}
      {incidents.map((incident) => (
        <MemoSpike key={incident.id} incident={incident} />
      ))}

      {/* Camera controls */}
      <OrbitControls
        autoRotate={autoRotate}
        autoRotateSpeed={0.5}
        enablePan={false}
        minDistance={1.5}
        maxDistance={6}
        zoomSpeed={0.5}
        rotateSpeed={0.4}
        enableDamping
        dampingFactor={0.05}
      />
    </>
  )
}

export function Globe3D() {
  // Subscriptions live OUTSIDE the Canvas — only pass stable derived values in
  const incidents = useFilteredIncidents()
  const autoRotate = useIncidentStore((s) => s.selectedIncident === null)

  return (
    <Canvas
      camera={{ position: [0, 0, 2.5], fov: 45 }}
      gl={{ antialias: true, alpha: false }}
      style={{ background: '#020408', position: 'absolute', inset: 0 }}
      dpr={[1, 2]}
    >
      <color attach="background" args={['#020408']} />
      <fog attach="fog" args={['#020408', 50, 200]} />
      <GlobeScene incidents={incidents} autoRotate={autoRotate} />
    </Canvas>
  )
}
