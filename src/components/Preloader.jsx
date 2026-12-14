import { useEffect, useRef, useState } from 'react'
import logoImg from '../assets/logo.png'

function Preloader() {
  const [progress, setProgress] = useState(0)
  const [hiding, setHiding] = useState(false)
  const [mounted, setMounted] = useState(true)
  const barRef = useRef(null)

  useEffect(() => {
    let active = true
    let frameId = 0
    let hideTimer = 0
    let unmountTimer = 0
    let finished = false

    let current = 0
    let target = 0

    // Track all eager (non-lazy) images + document fonts + window load
    const allImages = Array.from(document.querySelectorAll('img')).filter(
      (img) => img.getAttribute('loading') !== 'lazy',
    )

    const totalTasks = allImages.length + 2 // images + fonts + window.load
    let completed = 0

    const markStep = () => {
      if (!active) return
      completed += 1
      target = Math.min(100, Math.round((completed / totalTasks) * 100))
    }

    const cleanups = []

    const settleImage = (img) => {
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {}).finally(markStep)
      } else {
        markStep()
      }
    }

    allImages.forEach((img) => {
      if (img.complete && img.naturalWidth > 0) {
        settleImage(img)
      } else {
        const onLoad = () => {
          img.removeEventListener('load', onLoad)
          img.removeEventListener('error', onError)
          settleImage(img)
        }
        const onError = () => {
          img.removeEventListener('load', onLoad)
          img.removeEventListener('error', onError)
          markStep()
        }
        img.addEventListener('load', onLoad, { once: true })
        img.addEventListener('error', onError, { once: true })
        cleanups.push(() => {
          img.removeEventListener('load', onLoad)
          img.removeEventListener('error', onError)
        })
      }
    })

    // Track webfont readiness
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(markStep).catch(markStep)
    } else {
      markStep()
    }

    // Track full window load
    if (document.readyState === 'complete') {
      markStep()
    } else {
      const onWindowLoad = () => {
        window.removeEventListener('load', onWindowLoad)
        markStep()
      }
      window.addEventListener('load', onWindowLoad, { once: true })
      cleanups.push(() => window.removeEventListener('load', onWindowLoad))
    }

    // Safety fallback so slow networks never stall indefinitely
    const safetyTimer = window.setTimeout(() => {
      target = 100
    }, 5000)

    // Smoothly glide bar from 0% following actual loaded target progress
    const tick = () => {
      if (!active) return

      const delta = target - current
      if (delta > 0.05) {
        // Gentle velocity cap so it glides smoothly from 0% instead of jumping straight to 50%+
        const step = Math.min(delta * 0.075, 2.2)
        current = Math.min(target, current + Math.max(step, 0.35))
      }

      const rounded = Math.round(current)
      if (barRef.current) {
        barRef.current.style.width = `${current.toFixed(2)}%`
      }
      setProgress(rounded)

      if (target >= 100 && current >= 99.6) {
        if (!finished) {
          finished = true
          if (barRef.current) {
            barRef.current.style.width = '100%'
          }
          setProgress(100)
          hideTimer = window.setTimeout(() => {
            if (!active) return
            setHiding(true)
            unmountTimer = window.setTimeout(() => {
              if (active) setMounted(false)
            }, 460)
          }, 160)
        }
        return
      }

      frameId = window.requestAnimationFrame(tick)
    }

    frameId = window.requestAnimationFrame(tick)

    return () => {
      active = false
      window.cancelAnimationFrame(frameId)
      window.clearTimeout(safetyTimer)
      window.clearTimeout(hideTimer)
      window.clearTimeout(unmountTimer)
      cleanups.forEach((fn) => fn())
    }
  }, [])

  if (!mounted) return null

  return (
    <div
      className={`zefa-preloader ${hiding ? 'zefa-preloader--hiding' : ''}`}
      role="status"
      aria-live="polite"
      aria-label={`Loading PT ZEFA KOMODITI NUSANTARA ${progress}%`}
    >
      <img
        src={logoImg}
        alt="PT ZEFA KOMODITI NUSANTARA"
        width="440"
        height="325"
        fetchPriority="high"
        decoding="sync"
        className="zefa-preloader-logo"
      />

      <div className="zefa-preloader-track mt-6" aria-hidden="true">
        <div
          ref={barRef}
          className="zefa-preloader-bar"
          style={{ width: '0%' }}
        />
      </div>

      <p className="zefa-preloader-caption mt-3">
        PT ZEFA KOMODITI NUSANTARA &middot; {progress}%
      </p>
    </div>
  )
}

export default Preloader
