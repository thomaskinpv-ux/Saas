'use client'

import { useRef, useMemo, useEffect } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

function Particles() {
  const meshRef = useRef<THREE.Points>(null)
  const linesRef = useRef<THREE.LineSegments>(null)
  const count = 800
  const maxDistance = 120

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 800
      pos[i * 3 + 1] = (Math.random() - 0.5) * 800
      pos[i * 3 + 2] = (Math.random() - 0.5) * 800
    }
    return pos
  }, [])

  const velocities = useMemo(() => {
    const vel = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      vel[i * 3] = (Math.random() - 0.5) * 0.3
      vel[i * 3 + 1] = (Math.random() - 0.5) * 0.3
      vel[i * 3 + 2] = (Math.random() - 0.5) * 0.3
    }
    return vel
  }, [])

  useFrame((state) => {
    if (!meshRef.current) return

    const posArray = meshRef.current.geometry.attributes.position.array as Float32Array

    for (let i = 0; i < count; i++) {
      posArray[i * 3] += velocities[i * 3]
      posArray[i * 3 + 1] += velocities[i * 3 + 1]
      posArray[i * 3 + 2] += velocities[i * 3 + 2]

      for (let j = 0; j < 3; j++) {
        if (Math.abs(posArray[i * 3 + j]) > 400) {
          velocities[i * 3 + j] *= -1
        }
      }
    }

    meshRef.current.geometry.attributes.position.needsUpdate = true

    // Camera rotation
    state.camera.rotation.y += 0.0003

    // Update connection lines
    if (linesRef.current) {
      const linePositions: number[] = []
      const lineColors: number[] = []

      for (let i = 0; i < count; i++) {
        for (let j = i + 1; j < count; j++) {
          const dx = posArray[i * 3] - posArray[j * 3]
          const dy = posArray[i * 3 + 1] - posArray[j * 3 + 1]
          const dz = posArray[i * 3 + 2] - posArray[j * 3 + 2]
          const dist = Math.sqrt(dx * dx + dy * dy + dz * dz)

          if (dist < maxDistance) {
            linePositions.push(
              posArray[i * 3], posArray[i * 3 + 1], posArray[i * 3 + 2],
              posArray[j * 3], posArray[j * 3 + 1], posArray[j * 3 + 2]
            )
            const opacity = 0.08 * (1 - dist / maxDistance)
            lineColors.push(opacity, opacity, opacity, opacity, opacity, opacity)
          }
        }
      }

      const lineGeom = linesRef.current.geometry
      lineGeom.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3))
      lineGeom.setAttribute('color', new THREE.Float32BufferAttribute(lineColors, 3))
      lineGeom.attributes.position.needsUpdate = true
      lineGeom.attributes.color.needsUpdate = true
    }
  })

  return (
    <>
      <points ref={meshRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[positions, 3]}
            count={count}
          />
        </bufferGeometry>
        <pointsMaterial
          size={2}
          color="#ffffff"
          transparent
          opacity={0.4}
          sizeAttenuation
        />
      </points>
      <lineSegments ref={linesRef}>
        <bufferGeometry />
        <lineBasicMaterial vertexColors transparent opacity={1} />
      </lineSegments>
    </>
  )
}

function Scene() {
  const { camera } = useThree()

  useEffect(() => {
    camera.position.set(0, 0, 300)
  }, [camera])

  return <Particles />
}

export default function ThreeBackground() {
  return (
    <div className="fixed inset-0 z-0" style={{ pointerEvents: 'none' }}>
      <Canvas
        camera={{ fov: 60, near: 1, far: 2000 }}
        style={{ background: 'transparent' }}
        gl={{ alpha: true, antialias: false }}
      >
        <Scene />
      </Canvas>
    </div>
  )
}
