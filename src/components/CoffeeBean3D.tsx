import { Suspense, useRef, useState, useMemo, useEffect } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment } from '@react-three/drei'
import * as THREE from 'three'

// ─── Internal mesh component (must live inside <Canvas>) ───

function CoffeeBeanMesh({ auraColor }: { auraColor: string }) {
  const meshRef = useRef<THREE.Mesh>(null!)
  const [hovered, setHovered] = useState(false)

  // Pointer position on the mesh surface
  const pointerPos = useRef({ x: 0, y: 0 })

  // Smooth animation targets
  const rotationSpeed = useRef(0.3)
  const targetScale = useRef(1)
  const currentScale = useRef(1)
  const tiltX = useRef(0)
  const tiltZ = useRef(0)
  const targetTiltX = useRef(0)
  const targetTiltZ = useRef(0)
  const baseRotationY = useRef(0)

  // Color interpolation refs
  const targetColor = useRef(new THREE.Color(auraColor).multiplyScalar(0.4))
  const currentColor = useRef(new THREE.Color(auraColor).multiplyScalar(0.4))

  // Update target color when auraColor changes
  useEffect(() => {
    targetColor.current.set(auraColor).multiplyScalar(0.4)
  }, [auraColor])

  // ─── Procedural coffee bean geometry ───
  const geometry = useMemo(() => {
    const geo = new THREE.SphereGeometry(1, 64, 32)
    const pos = geo.attributes.position
    const vec = new THREE.Vector3()

    for (let i = 0; i < pos.count; i++) {
      vec.fromBufferAttribute(pos, i)

      // Scale into ellipsoid — elongated on Y, flattened on Z
      vec.x *= 0.62
      vec.z *= 0.42

      // Center crease on the front face (+Z side)
      if (vec.z > -0.03) {
        const distFromCenter = Math.abs(vec.x)
        const creaseDepth = 0.13 * Math.exp(-(distFromCenter * distFromCenter) / 0.035)
        const yFalloff = 1.0 - vec.y * vec.y * 0.7 // crease fades at top/bottom poles
        vec.z -= creaseDepth * Math.max(0, yFalloff)
      }

      // Subtle bump/organic noise on the surface
      const noiseScale = 0.02
      const noise = Math.sin(vec.x * 12.7 + vec.y * 8.3) * Math.cos(vec.y * 9.1 + vec.z * 6.4)
      vec.x += noise * noiseScale
      vec.y += noise * noiseScale * 0.5
      vec.z += noise * noiseScale * 0.8

      pos.setXYZ(i, vec.x, vec.y, vec.z)
    }

    geo.computeVertexNormals()
    return geo
  }, [])

  // ─── Material ───
  const material = useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: currentColor.current,
      roughness: 0.38,
      metalness: 0.0,
      clearcoat: 0.35,
      clearcoatRoughness: 0.35,
      envMapIntensity: 0.8,
    })
  }, [])

  // ─── Cursor styling ───
  const { gl } = useThree()
  useEffect(() => {
    if (hovered) {
      gl.domElement.style.cursor = 'grab'
    } else {
      gl.domElement.style.cursor = 'auto'
    }
  }, [hovered, gl])

  // ─── Animation loop ───
  useFrame((state, delta) => {
    if (!meshRef.current) return
    const t = state.clock.elapsedTime

    // Framerate-independent lerp factor
    const lerpFactor = 1 - Math.pow(0.003, delta)

    // ─── Color interpolation ───
    currentColor.current.lerp(targetColor.current, lerpFactor)
    material.color.copy(currentColor.current)

    // ─── Hover targets ───
    if (hovered) {
      targetScale.current = 1.1
      rotationSpeed.current = THREE.MathUtils.lerp(rotationSpeed.current, 1.0, lerpFactor)
      targetTiltX.current = -pointerPos.current.y * 0.25
      targetTiltZ.current = pointerPos.current.x * 0.25
    } else {
      targetScale.current = 1.0
      rotationSpeed.current = THREE.MathUtils.lerp(rotationSpeed.current, 0.3, lerpFactor)
      targetTiltX.current = 0
      targetTiltZ.current = 0
    }

    // ─── Smooth scale ───
    currentScale.current = THREE.MathUtils.lerp(currentScale.current, targetScale.current, lerpFactor)
    meshRef.current.scale.setScalar(currentScale.current)

    // ─── Smooth tilt ───
    tiltX.current = THREE.MathUtils.lerp(tiltX.current, targetTiltX.current, lerpFactor)
    tiltZ.current = THREE.MathUtils.lerp(tiltZ.current, targetTiltZ.current, lerpFactor)

    // ─── Base rotation + float ───
    baseRotationY.current += rotationSpeed.current * delta
    meshRef.current.rotation.x = tiltX.current + Math.sin(t * 0.6) * 0.03
    meshRef.current.rotation.y = baseRotationY.current
    meshRef.current.rotation.z = tiltZ.current

    // ─── Vertical float ───
    meshRef.current.position.y = Math.sin(t * 0.8) * 0.08
  })

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      material={material}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => {
        setHovered(false)
        pointerPos.current = { x: 0, y: 0 }
      }}
      onPointerMove={(e) => {
        if (e.point) {
          pointerPos.current = { x: e.point.x, y: e.point.y }
        }
      }}
    />
  )
}

// ─── Public component — wraps Canvas + lighting ───

interface CoffeeBean3DProps {
  auraColor: string
}

export default function CoffeeBean3D({ auraColor }: CoffeeBean3DProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  // Force canvas resize after mount — fixes R3F initial 300×150 default
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const fix = () => {
      const canvas = el.querySelector('canvas')
      if (!canvas || (canvas.width !== 300 && canvas.height !== 150)) return
      // Canvas is still at default size — trigger R3F's resize observer
      // by briefly toggling the container width
      el.style.width = '99.9%'
      requestAnimationFrame(() => {
        el.style.width = '100%'
      })
    }
    const t1 = setTimeout(fix, 50)
    const t2 = setTimeout(fix, 200)
    const t3 = setTimeout(fix, 500)
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3) }
  }, [])

  return (
    <div ref={containerRef} style={{ width: '100%', height: '100%' }}>
      <Canvas
        camera={{ position: [0, 0, 3.2], fov: 40 }}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        dpr={[1, 2]}
        style={{ background: 'transparent' }}
        resize={{ offsetSize: true }}
      >
        <Suspense fallback={null}>
          <CoffeeBeanMesh auraColor={auraColor} />
          <Environment preset="city" environmentIntensity={0.3} />
        </Suspense>

        {/* Key light — warm, upper-right */}
        <directionalLight position={[3, 4, 5]} intensity={1.4} color="#ffe4c4" />

        {/* Fill light — cool, from left */}
        <directionalLight position={[-4, 2, 2]} intensity={0.5} color="#c4d4ff" />

        {/* Rim light — for edge definition */}
        <pointLight position={[0, -3, -5]} intensity={0.7} color="#ffffff" />

        {/* Soft ambient base */}
        <ambientLight intensity={0.2} />
      </Canvas>
    </div>
  )
}
