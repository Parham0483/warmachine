import { useRef, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useIncidentStore } from '../store/incidentStore'
import type { Incident } from '../types'
import { EVENT_COLORS } from '../types'

interface IncidentSpikeProps {
  incident: Incident
}

function latLngToVec3(lat: number, lng: number, radius = 1.01): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180)
  const theta = (lng + 180) * (Math.PI / 180)
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  )
}

export function IncidentSpike({ incident }: IncidentSpikeProps) {
  const meshRef = useRef<THREE.Mesh>(null)
  const glowRef = useRef<THREE.Mesh>(null)
  const setSelectedIncident = useIncidentStore((s) => s.setSelectedIncident)
  const { camera } = useThree()

  const { position, quaternion, height, color, pulseSpeed } = useMemo(() => {
    const pos = latLngToVec3(incident.lat, incident.lng)
    const height = 0.05 + (incident.confidenceScore / 100) * 0.75

    // Pulse speed based on recency
    const ageMs = Date.now() - new Date(incident.firstReportedAt).getTime()
    const ageMin = ageMs / 60000
    const pulseSpeed = ageMin < 30 ? 4 : ageMin < 360 ? 2 : 0.8

    const color = EVENT_COLORS[incident.eventType] ?? EVENT_COLORS.unknown

    // Orient spike outward from globe center
    const up = new THREE.Vector3(0, 1, 0)
    const quat = new THREE.Quaternion()
    quat.setFromUnitVectors(up, pos.clone().normalize())

    return { position: pos, quaternion: quat, height, color, pulseSpeed }
  }, [incident])

  useFrame(({ clock }) => {
    if (meshRef.current && glowRef.current) {
      const t = clock.elapsedTime * pulseSpeed
      const pulse = 0.85 + 0.15 * Math.sin(t)
      meshRef.current.scale.setScalar(pulse)
      const glowMat = glowRef.current.material as THREE.MeshBasicMaterial
      glowMat.opacity = 0.15 + 0.1 * Math.sin(t * 1.3)
    }
  })

  const handleClick = (e: { stopPropagation: () => void }) => {
    e.stopPropagation()
    setSelectedIncident(incident)

    // Animate camera toward incident
    const target = position.clone().multiplyScalar(2.5)
    const start = camera.position.clone()
    let progress = 0
    const animate = () => {
      progress += 0.02
      if (progress >= 1) return
      camera.position.lerpVectors(start, target, progress)
      camera.lookAt(0, 0, 0)
      requestAnimationFrame(animate)
    }
    animate()
  }

  return (
    <group position={position} quaternion={quaternion}>
      {/* Main spike cylinder */}
      <mesh ref={meshRef} position={[0, height / 2, 0]} onClick={handleClick}>
        <cylinderGeometry args={[0.006, 0.012, height, 8]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={1.5}
          transparent
          opacity={0.95}
        />
      </mesh>

      {/* Glow halo */}
      <mesh ref={glowRef} position={[0, height / 2, 0]}>
        <cylinderGeometry args={[0.025, 0.03, height * 1.1, 8]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.2}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Base glow disk */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.001, 0]}>
        <circleGeometry args={[0.04, 16]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.25}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  )
}
