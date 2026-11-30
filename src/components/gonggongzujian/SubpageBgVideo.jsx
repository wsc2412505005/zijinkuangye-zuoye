import { useRef } from 'react'
import styles from './SubpageBgVideo.module.css'

const DEFAULT_VIDEO =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260525_052706_d2e390fd-1846-4fe7-a4d8-8d2f1c875358.mp4'

export default function SubpageBgVideo({ src = DEFAULT_VIDEO }) {
  const videoRef = useRef(null)

  const handleVideoError = () => {
    console.log('视频加载失败', videoRef.current)
    if (videoRef.current) {
      videoRef.current.style.display = 'none'
    }
  }

  return (
    <div className={styles.subpageBgVideo}>
      <video
        ref={videoRef}
        className={styles.backgroundVideo}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        onError={handleVideoError}
      >
        <source src={src} type="video/mp4" />
      </video>
      <div className={styles.videoOverlay}></div>
    </div>
  )
}
