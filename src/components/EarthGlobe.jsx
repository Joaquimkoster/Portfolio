import { useEffect, useRef, useState } from 'react'
import earthUrl from '../models/earth-smooth.glb?url'
import sunlightUrl from '../models/earth-sunlight.hdr?url'
import earthDetails from '../models/earth-details.json'

export default function EarthGlobe({ t, motionEnabled }) {
  const viewerRef = useRef(null)
  const motionRef = useRef(motionEnabled)
  const [failed, setFailed] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    motionRef.current = motionEnabled
    const viewer = viewerRef.current
    if (viewer.loaded) {
      if (motionEnabled) viewer.play()
      else viewer.pause()
    }
  }, [motionEnabled])

  useEffect(() => {
    const viewer = viewerRef.current
    let active = true
    const onError = () => {
      if (active) setFailed(true)
    }
    const onProgress = (event) => {
      if (active) setProgress(event.detail.totalProgress)
    }
    const onLoad = () => {
      if (active) setLoaded(true)
      for (const name of [earthDetails.surfaceMaterial, 'Clouds']) {
        const material = viewer.model.getMaterialByName(name)
        if (!material) continue
        const surface = material.pbrMetallicRoughness
        // Sunlight shapes the matte surface without adding glossy reflections.
        surface.setMetallicFactor(0)
        surface.setRoughnessFactor(1)
        material.setSpecularFactor(0)
      }
      if (motionRef.current) viewer.play()
      else viewer.pause()
      onVisibility()
    }
    const onVisibility = () => {
      const wrapper = viewer.parentElement
      if (wrapper) wrapper.dataset.visible = String(viewer.modelIsVisible)
    }
    const loadViewer = () => {
      // Keep the 3D engine out of the home page's initial JavaScript bundle.
      import('@google/model-viewer').catch(onError)
    }

    viewer.addEventListener('error', onError)
    viewer.addEventListener('load', onLoad)
    viewer.addEventListener('progress', onProgress)
    viewer.addEventListener('model-visibility', onVisibility)
    if (viewer.loaded) onLoad()
    let observer
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver((entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        observer.disconnect()
        loadViewer()
      }, { rootMargin: '400px' })
      observer.observe(viewer)
    } else {
      loadViewer()
    }

    return () => {
      active = false
      observer?.disconnect()
      viewer.removeEventListener('error', onError)
      viewer.removeEventListener('load', onLoad)
      viewer.removeEventListener('progress', onProgress)
      viewer.removeEventListener('model-visibility', onVisibility)
    }
  }, [])

  return (
    <div className={`about-globe${motionEnabled ? ' is-animated' : ''}`}>
      <model-viewer
        ref={viewerRef}
        src={earthUrl}
        alt={t('about.globeAlt')}
        hidden={failed}
        camera-controls=""
        auto-rotate={motionEnabled ? '' : undefined}
        auto-rotate-delay="2000"
        rotation-per-second="6deg"
        animation-name={earthDetails.animation}
        autoplay={motionEnabled ? '' : undefined}
        camera-orbit="10deg 75deg 105%"
        min-camera-orbit="auto auto 105%"
        max-camera-orbit="auto auto 105%"
        camera-target="0m 0m 0m"
        environment-image={sunlightUrl}
        tone-mapping="neutral"
        exposure="1"
        shadow-intensity="0"
        interaction-prompt="none"
        touch-action="pan-y"
        disable-pan=""
        disable-tap=""
        disable-zoom=""
        loading="lazy"
        reveal="auto"
      >
        <span slot="pan-target" hidden />
        {earthDetails.markers.map((marker) => (
          <div
            key={marker.id}
            slot={`hotspot-${marker.id}`}
            className={`earth-country earth-country--${marker.id}`}
            data-position={marker.position.map((value) => `${value}m`).join(' ')}
            data-normal={marker.normal.join(' ')}
            data-visibility-attribute="visible"
            aria-hidden="true"
          >
            <span className="earth-marker-pulse" />
            <span className="earth-country-label">{t(`about.country.${marker.id}`)}</span>
          </div>
        ))}
      </model-viewer>
      {!failed && (
        <div className={`globe-loader${loaded ? ' is-done' : ''}`} role="status" aria-hidden={loaded}>
          <span className="globe-loader-ring" />
          <span className="globe-loader-arc" />
          <span className="globe-loader-text">
            {t('about.globeLoading')}
            <strong>{Math.round(progress * 100)}%</strong>
          </span>
        </div>
      )}
      {failed && <p className="about-globe-error" role="status">{t('about.globeError')}</p>}
    </div>
  )
}
