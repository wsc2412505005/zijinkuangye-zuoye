import styles from './ui.module.css'

export default function Skeleton({ width = '100%', height = 16, radius, style, className = '' }) {
  return (
    <div
      className={[styles.skeleton, className].filter(Boolean).join(' ')}
      style={{ width, height, borderRadius: radius, ...style }}
    />
  )
}
