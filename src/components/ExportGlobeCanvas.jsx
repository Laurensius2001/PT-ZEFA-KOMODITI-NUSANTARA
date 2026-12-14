import { useEffect, useRef } from 'react'
import * as THREE from 'three'

function latLonToVector3(lat, lon, radius) {
  const phi = ((90 - lat) * Math.PI) / 180
  const theta = ((lon + 180) * Math.PI) / 180
  const x = -radius * Math.sin(phi) * Math.cos(theta)
  const z = radius * Math.sin(phi) * Math.sin(theta)
  const y = radius * Math.cos(phi)
  return new THREE.Vector3(x, y, z)
}

function ExportGlobeCanvas({ theme = 'dark' }) {
  const mountRef = useRef(null)

  useEffect(() => {
    const container = mountRef.current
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
    const width = container.clientWidth || 540
    const height = container.clientHeight || 480

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100)
    camera.position.set(0, 0.35, 7.6)

    const maxDpr = isMobile ? 1.5 : 2
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr))
    renderer.setSize(width, height)
    renderer.setClearColor(0x000000, 0)
    container.appendChild(renderer.domElement)

    const globeGroup = new THREE.Group()
    // Orient globe so Indonesia (lon ~115E) faces nicely toward viewer
    globeGroup.rotation.y = -3.45
    globeGroup.rotation.x = 0.24
    scene.add(globeGroup)

    const RADIUS = 2.25

    // Soft glowing dot sprite
    const dotCanvas = document.createElement('canvas')
    dotCanvas.width = 64
    dotCanvas.height = 64
    const ctx = dotCanvas.getContext('2d')
    if (ctx) {
      const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30)
      if (isLight) {
        grad.addColorStop(0, 'rgba(145, 102, 32, 0.95)')
        grad.addColorStop(0.45, 'rgba(176, 130, 52, 0.55)')
        grad.addColorStop(1, 'rgba(176, 130, 52, 0)')
      } else {
        grad.addColorStop(0, 'rgba(255, 245, 214, 1)')
        grad.addColorStop(0.4, 'rgba(235, 198, 120, 0.78)')
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)')
      }
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, 64, 64)
    }
    const dotTexture = new THREE.CanvasTexture(dotCanvas)

    // 1. Core sphere (obsidian in dark mode, warm porcelain alabaster in light mode)
    const coreGeo = new THREE.SphereGeometry(RADIUS - 0.02, 48, 48)
    const coreMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(isLight ? '#efe6d6' : '#0c0906'),
      transparent: true,
      opacity: isLight ? 0.94 : 0.96,
    })
    const coreMesh = new THREE.Mesh(coreGeo, coreMat)
    globeGroup.add(coreMesh)

    // 2. Delicate gold latitude / longitude wireframe graticule
    const graticulePoints = []
    const latSteps = [-60, -30, 0, 30, 60]
    latSteps.forEach((lat) => {
      for (let lon = -180; lon < 180; lon += 6) {
        graticulePoints.push(
          latLonToVector3(lat, lon, RADIUS),
          latLonToVector3(lat, lon + 6, RADIUS),
        )
      }
    })
    for (let lon = -180; lon < 180; lon += 30) {
      for (let lat = -84; lat < 84; lat += 6) {
        graticulePoints.push(
          latLonToVector3(lat, lon, RADIUS),
          latLonToVector3(lat + 6, lon, RADIUS),
        )
      }
    }
    const graticuleGeo = new THREE.BufferGeometry().setFromPoints(graticulePoints)
    const graticuleMat = new THREE.LineBasicMaterial({
      color: new THREE.Color(isLight ? '#9d742c' : '#c8a25b'),
      transparent: true,
      opacity: isLight ? 0.28 : 0.2,
    })
    const graticuleLines = new THREE.LineSegments(graticuleGeo, graticuleMat)
    globeGroup.add(graticuleLines)

    // 3. Fibonacci golden surface points for luminous globe body
    const surfaceCount = 950
    const surfacePositions = new Float32Array(surfaceCount * 3)
    const goldenAngle = Math.PI * (3 - Math.sqrt(5))
    for (let i = 0; i < surfaceCount; i += 1) {
      const y = 1 - (i / (surfaceCount - 1)) * 2
      const r = Math.sqrt(1 - y * y)
      const theta = goldenAngle * i
      surfacePositions[i * 3] = Math.cos(theta) * r * (RADIUS + 0.01)
      surfacePositions[i * 3 + 1] = y * (RADIUS + 0.01)
      surfacePositions[i * 3 + 2] = Math.sin(theta) * r * (RADIUS + 0.01)
    }
    const surfaceGeo = new THREE.BufferGeometry()
    surfaceGeo.setAttribute('position', new THREE.BufferAttribute(surfacePositions, 3))
    const surfaceMat = new THREE.PointsMaterial({
      size: 0.065,
      map: dotTexture,
      transparent: true,
      opacity: isLight ? 0.55 : 0.52,
      depthWrite: false,
      blending: isLight ? THREE.NormalBlending : THREE.AdditiveBlending,
      color: new THREE.Color(isLight ? '#9c7128' : '#e4c078'),
    })
    const surfaceDots = new THREE.Points(surfaceGeo, surfaceMat)
    globeGroup.add(surfaceDots)

    // 4. Indonesia origin beacon (Java / Nusantara hub)
    const originPos = latLonToVector3(-6.4, 106.8, RADIUS + 0.03)
    const beaconGeo = new THREE.SphereGeometry(0.065, 16, 16)
    const beaconMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(isLight ? '#8a5f19' : '#fff2c8'),
    })
    const beaconMesh = new THREE.Mesh(beaconGeo, beaconMat)
    beaconMesh.position.copy(originPos)
    globeGroup.add(beaconMesh)

    const haloGeo = new THREE.RingGeometry(0.09, 0.145, 32)
    const haloMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(isLight ? '#b4822c' : '#f2d089'),
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.72,
    })
    const haloMesh = new THREE.Mesh(haloGeo, haloMat)
    haloMesh.position.copy(originPos)
    haloMesh.lookAt(originPos.clone().multiplyScalar(2))
    globeGroup.add(haloMesh)

    // 5. Golden maritime trade corridor arcs radiating globally from Indonesia
    const corridors = [
      [35.6, 139.7],  // Northeast Asia corridor
      [25.2, 55.3],   // Middle East corridor
      [51.9, 4.5],    // Europe corridor
      [-33.8, 151.2], // Oceania corridor
      [33.7, -118.2], // Trans-Pacific corridor
    ]

    const arcDisposables = []
    const travelers = []

    corridors.forEach(([destLat, destLon], idx) => {
      const endPos = latLonToVector3(destLat, destLon, RADIUS + 0.02)
      const mid = originPos.clone().add(endPos).multiplyScalar(0.5)
      const distance = originPos.distanceTo(endPos)
      mid.normalize().multiplyScalar(RADIUS + 0.45 + distance * 0.22)

      const curve = new THREE.QuadraticBezierCurve3(originPos, mid, endPos)
      const curvePoints = curve.getPoints(48)
      const arcGeo = new THREE.BufferGeometry().setFromPoints(curvePoints)
      const arcMat = new THREE.LineBasicMaterial({
        color: new THREE.Color(isLight ? '#9c7124' : '#efd090'),
        transparent: true,
        opacity: isLight ? 0.68 : 0.55,
      })
      const arcLine = new THREE.Line(arcGeo, arcMat)
      globeGroup.add(arcLine)
      arcDisposables.push(arcGeo, arcMat)

      // Endpoint marker
      const endDotGeo = new THREE.SphereGeometry(0.032, 12, 12)
      const endDotMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(isLight ? '#8a6018' : '#f4d89b'),
        transparent: true,
        opacity: 0.85,
      })
      const endDot = new THREE.Mesh(endDotGeo, endDotMat)
      endDot.position.copy(endPos)
      globeGroup.add(endDot)
      arcDisposables.push(endDotGeo, endDotMat)

      // Animated light pulse along arc
      const pulseGeo = new THREE.SphereGeometry(0.038, 10, 10)
      const pulseMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(isLight ? '#c28b2c' : '#fff5d6'),
      })
      const pulseMesh = new THREE.Mesh(pulseGeo, pulseMat)
      globeGroup.add(pulseMesh)
      arcDisposables.push(pulseGeo, pulseMat)

      travelers.push({
        curve,
        mesh: pulseMesh,
        offset: idx * 0.2,
        speed: 0.16 + idx * 0.015,
      })
    })

    // 6. Outer atmospheric golden halo ring
    const outerRingGeo = new THREE.TorusGeometry(RADIUS + 0.42, 0.006, 8, 120)
    const outerRingMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(isLight ? '#9c7328' : '#d9b468'),
      transparent: true,
      opacity: isLight ? 0.34 : 0.28,
    })
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat)
    outerRing.rotation.x = Math.PI / 2.3
    outerRing.rotation.y = 0.22
    scene.add(outerRing)

    const pointer = { targetX: 0, targetY: 0, x: 0, y: 0 }

    const handlePointerMove = (event) => {
      const rect = container.getBoundingClientRect()
      const nx = (event.clientX - rect.left) / rect.width - 0.5
      const ny = (event.clientY - rect.top) / rect.height - 0.5
      pointer.targetX = nx * 0.45
      pointer.targetY = ny * 0.28
    }

    const handlePointerLeave = () => {
      pointer.targetX = 0
      pointer.targetY = 0
    }

    const handleResize = () => {
      if (!container) return
      const w = container.clientWidth || 540
      const h = container.clientHeight || 480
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

      pointer.x += (pointer.targetX - pointer.x) * 0.05
      pointer.y += (pointer.targetY - pointer.y) * 0.05

      globeGroup.rotation.y = -3.45 + elapsed * 0.08 + pointer.x
      globeGroup.rotation.x = 0.24 + pointer.y

      const haloPulse = 1 + Math.sin(elapsed * 2.4) * 0.22
      haloMesh.scale.set(haloPulse, haloPulse, 1)
      haloMat.opacity = 0.45 + Math.sin(elapsed * 2.4) * 0.25

      travelers.forEach((t) => {
        const progress = (elapsed * t.speed + t.offset) % 1
        t.curve.getPoint(progress, t.mesh.position)
      })

      outerRing.rotation.z = elapsed * 0.04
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

    container.addEventListener('pointermove', handlePointerMove, { passive: true })
    container.addEventListener('pointerleave', handlePointerLeave)
    window.addEventListener('resize', handleResize)
    document.addEventListener('visibilitychange', handleVisibilityChange)

    startLoop()

    return () => {
      stopLoop()
      observer.disconnect()
      container.removeEventListener('pointermove', handlePointerMove)
      container.removeEventListener('pointerleave', handlePointerLeave)
      window.removeEventListener('resize', handleResize)
      document.removeEventListener('visibilitychange', handleVisibilityChange)

      coreGeo.dispose()
      coreMat.dispose()
      graticuleGeo.dispose()
      graticuleMat.dispose()
      surfaceGeo.dispose()
      surfaceMat.dispose()
      beaconGeo.dispose()
      beaconMat.dispose()
      haloGeo.dispose()
      haloMat.dispose()
      outerRingGeo.dispose()
      outerRingMat.dispose()
      dotTexture.dispose()
      arcDisposables.forEach((item) => item.dispose())
      renderer.dispose()

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [theme])

  return (
    <div
      ref={mountRef}
      className="h-[360px] w-full cursor-grab active:cursor-grabbing sm:h-[440px] lg:h-[500px]"
      aria-label="Interactive 3D Golden Export Trade Globe"
    />
  )
}

export default ExportGlobeCanvas
