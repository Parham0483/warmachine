import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { shaderMaterial } from '@react-three/drei'
import { extend } from '@react-three/fiber'

const AtmosphereMaterial = shaderMaterial(
  { time: 0 },
  // vertex
  `
    varying vec3 vNormal;
    varying vec3 vPosition;
    void main() {
      vNormal = normalize(normalMatrix * normal);
      vPosition = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  // fragment
  `
    varying vec3 vNormal;
    uniform float time;
    void main() {
      float intensity = pow(0.65 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.0);
      vec3 atmColor = vec3(0.1, 0.4, 0.9);
      float pulse = 1.0 + 0.05 * sin(time * 0.5);
      gl_FragColor = vec4(atmColor, intensity * 0.5 * pulse);
    }
  `
)

extend({ AtmosphereMaterial })

declare module '@react-three/fiber' {
  interface ThreeElements {
    atmosphereMaterial: JSX.IntrinsicElements['shaderMaterial'] & { time?: number }
  }
}

export function AtmosphereShader() {
  const matRef = useRef<THREE.ShaderMaterial & { time: number }>(null)

  useFrame(({ clock }) => {
    if (matRef.current) {
      matRef.current.time = clock.elapsedTime
    }
  })

  return (
    <mesh scale={[1.08, 1.08, 1.08]}>
      <sphereGeometry args={[1, 64, 64]} />
      <atmosphereMaterial
        ref={matRef}
        side={THREE.BackSide}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  )
}
