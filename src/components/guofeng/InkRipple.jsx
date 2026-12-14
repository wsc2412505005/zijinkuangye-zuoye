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
      const originX = event.clientX - rect.left
      const originY = event.clientY - rect.top

      const ripple = document.createElement('span')
      ripple.className = 'ink-ripple'
      ripple.style.left = `${originX}px`
      ripple.style.top = `${originY}px`
      target.appendChild(ripple)
      window.setTimeout(() => ripple.remove(), 760)

      // data-burst：额外飞溅 5 滴墨点，模拟笔触甩墨
      if (target.hasAttribute('data-burst')) {
        for (let i = 0; i < 5; i += 1) {
          const drop = document.createElement('span')
          const angle = (Math.PI * 2 * i) / 5 + Math.random() * 0.5
          const distance = 26 + Math.random() * 26
          drop.className = 'ink-drop'
          drop.style.left = `${originX}px`
          drop.style.top = `${originY}px`
          drop.style.setProperty('--dx', `${Math.cos(angle) * distance}px`)
          drop.style.setProperty('--dy', `${Math.sin(angle) * distance}px`)
          target.appendChild(drop)
          window.setTimeout(() => drop.remove(), 700)
        }
      }
    }

    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [])

  return null
}
