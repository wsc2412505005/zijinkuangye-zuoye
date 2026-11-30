import { useMemo } from 'react'
import styles from './KeywordCloud.module.css'

export default function KeywordCloud({ keywords, activeKeyword = '', onSelectKeyword, className = '' }) {
  const sortedKeywords = useMemo(() => {
    return [...keywords].sort((a, b) => b.count - a.count)
  }, [keywords])

  const getWeightClass = (count) => {
    if (count >= 5) return styles.weightHighMax
    if (count === 4) return styles.weightHigh
    if (count === 3) return styles.weightMediumHigh
    if (count === 2) return styles.weightMedium
    return styles.weightLow
  }

  return (
    <div className={[styles.tagsWrapper, className].filter(Boolean).join(' ')}>
      {sortedKeywords.map((kw) => {
        const isActive = activeKeyword === kw.name
        return (
          <button
            key={kw.name}
            type="button"
            className={[styles.cloudTag, getWeightClass(kw.count), isActive && styles.isActive]
              .filter(Boolean)
              .join(' ')}
            onClick={() => onSelectKeyword(kw.name)}
            aria-pressed={isActive}
            title={`${kw.name} · 出现 ${kw.count} 次`}
          >
            {kw.name}
            <span className={styles.tagCount}>{kw.count}</span>
          </button>
        )
      })}
    </div>
  )
}
