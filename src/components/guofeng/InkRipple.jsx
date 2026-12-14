import { useEffect } from 'react'

/**
 * 全局水墨点击扩散：给任意元素加 data-ink 即可获得点击反馈。
 * 使用 CSS 动画（transform/opacity），不引入 canvas，保证性能。
 */
export default function InkRipple() {
  useEffect(() => {
    const onPointerDown = (event) => {
      if (event.button !== 0) return
      const target = event.target.closest('[data-ink]')
      if (!target) return

      const rect = target.getBoundingClientRect()
      const ripple = document.createElement('span')
      ripple.className = 'ink-ripple'
      ripple.style.left = `${event.clientX - rect.left}px`
      ripple.style.top = `${event.clientY - rect.top}px`
      target.appendChild(ripple)

      window.setTimeout(() => ripple.remove(), 760)
    }

    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [])

  return null
}
