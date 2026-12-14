import { useEffect, useRef } from 'react'
import * as THREE from 'three'

function HeroCanvas({ theme = 'dark' }) {
  const containerRef = useRef(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return undefined

    const isLight = theme === 'light'
    const isMobile = window.innerWidth < 768

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isMobile,
        alpha: true,
        powerPreference: 'high-performance',
      })
    } catch {
      return undefined
    }

    const scene = new THREE.Scene()
    const width = container.clientWidth || window.innerWidth
    const height = container.clientHeight || window.innerHeight

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100)
    camera.position.z = 14

    const maxDpr = isMobile ? 1.5 : 2
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr))
    renderer.setSize(width, height)
    renderer.setClearColor(0x000000, 0)
    container.appendChild(renderer.domElement)

    // Soft circular gold particle texture created procedurally
    const spriteCanvas = document.createElement('canvas')
    spriteCanvas.width = 64
    spriteCanvas.height = 64
    const ctx = spriteCanvas.getContext('2d')
    if (ctx) {
      const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30)
      if (isLight) {
        grad.addColorStop(0, 'rgba(164, 118, 42, 0.95)')
        grad.addColorStop(0.4, 'rgba(196, 150, 70, 0.55)')
        grad.addColorStop(1, 'rgba(196, 150, 70, 0)')
      } else {
        grad.addColorStop(0, 'rgba(255, 244, 210, 1)')
        grad.addColorStop(0.35, 'rgba(235, 198, 120, 0.72)')
        grad.addColorStop(0.7, 'rgba(196, 148, 68, 0.18)')
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)')
      }
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, 64, 64)
    }
    const spriteTexture = new THREE.CanvasTexture(spriteCanvas)

    // Adaptive particle budget for mobile vs desktop
    const particleCount = isMobile ? 65 : 130
    const positions = new Float32Array(particleCount * 3)

    for (let i = 0; i < particleCount; i += 1) {
      const i3 = i * 3
      const biasRight = Math.random() > 0.35
      positions[i3] = biasRight
        ? (Math.random() - 0.15) * 14
        : (Math.random() - 0.5) * 22
      positions[i3 + 1] = (Math.random() - 0.45) * 10
      positions[i3 + 2] = (Math.random() - 0.5) * 8
    }

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))

    const material = new THREE.PointsMaterial({
      size: isLight ? 0.2 : 0.24,
      map: spriteTexture,
      transparent: true,
      opacity: isLight ? 0.45 : 0.75,
      depthWrite: false,
      blending: isLight ? THREE.NormalBlending : THREE.AdditiveBlending,
      color: new THREE.Color(isLight ? '#a87d32' : '#f4d898'),
    })

    const dustCloud = new THREE.Points(geometry, material)
    scene.add(dustCloud)

    // Subtle golden orbital ring shimmer near top-right globe region
    const ringGeometry = new THREE.BufferGeometry()
    const ringPoints = isMobile ? 56 : 96
    const ringPositions = new Float32Array(ringPoints * 3)
    for (let i = 0; i < ringPoints; i += 1) {
      const angle = (i / ringPoints) * Math.PI * 2
      const rx = 4.4
      const ry = 1.15
      ringPositions[i * 3] = Math.cos(angle) * rx
      ringPositions[i * 3 + 1] = Math.sin(angle) * ry
      ringPositions[i * 3 + 2] = Math.sin(angle) * 1.4
    }
    ringGeometry.setAttribute('position', new THREE.BufferAttribute(ringPositions, 3))

    const ringMaterial = new THREE.PointsMaterial({
      size: 0.12,
      map: spriteTexture,
      transparent: true,
      opacity: isLight ? 0.3 : 0.45,
      depthWrite: false,
      blending: isLight ? THREE.NormalBlending : THREE.AdditiveBlending,
      color: new THREE.Color(isLight ? '#9f752c' : '#f9e4b2'),
    })

    const orbitRing = new THREE.Points(ringGeometry, ringMaterial)
    orbitRing.position.set(4.1, 1.35, -1.5)
    orbitRing.rotation.z = 0.24
    scene.add(orbitRing)

    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 }

    const handlePointerMove = (event) => {
      if (isMobile) return
      pointer.targetX = (event.clientX / window.innerWidth - 0.5) * 0.9
      pointer.targetY = (event.clientY / window.innerHeight - 0.5) * 0.5
    }

    const handleResize = () => {
      if (!container) return
      const w = container.clientWidth || window.innerWidth
      const h = container.clientHeight || window.innerHeight
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }

    let frameId = 0
    let isInView = true
    let isPageVisible = !document.hidden
    const clock = new THREE.Clock()

    const animate = () => {
      if (!isInView || !isPageVisible) {
        frameId = 0
        return
      }
      frameId = window.requestAnimationFrame(animate)
      const elapsed = clock.getElapsedTime()

      pointer.x += (pointer.targetX - pointer.x) * 0.04
      pointer.y += (pointer.targetY - pointer.y) * 0.04

      dustCloud.rotation.y = elapsed * 0.025 + pointer.x * 0.22
      dustCloud.rotation.x = Math.sin(elapsed * 0.15) * 0.04 - pointer.y * 0.14
      dustCloud.position.y = Math.sin(elapsed * 0.35) * 0.18

      orbitRing.rotation.y = elapsed * 0.12
      orbitRing.position.x = 4.1 + pointer.x * 0.35
      orbitRing.position.y = 1.35 - pointer.y * 0.22

      renderer.render(scene, camera)
    }

    const startLoop = () => {
      if (!frameId && isInView && isPageVisible) {
        clock.start()
        animate()
      }
    }

    const stopLoop = () => {
      if (frameId) {
        window.cancelAnimationFrame(frameId)
        frameId = 0
      }
    }

    // Pause WebGL rendering automatically when Hero scrolls off-screen
    const observer = new IntersectionObserver(
      (entries) => {
        isInView = entries[0]?.isIntersecting ?? true
        if (isInView) {
          startLoop()
        } else {
          stopLoop()
        }
      },
      { threshold: 0.01 },
    )
    observer.observe(container)

    const handleVisibilityChange = () => {
      isPageVisible = !document.hidden
      if (isPageVisible) {
        startLoop()
      } else {
        stopLoop()
      }
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    window.addEventListener('resize', handleResize)
    document.addEventListener('visibilitychange', handleVisibilityChange)

    startLoop()

    return () => {
      stopLoop()
      observer.disconnect()
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('resize', handleResize)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      geometry.dispose()
      material.dispose()
      ringGeometry.dispose()
      ringMaterial.dispose()
      spriteTexture.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [theme])

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 z-10"
      aria-hidden="true"
    />
  )
}

export default HeroCanvas
