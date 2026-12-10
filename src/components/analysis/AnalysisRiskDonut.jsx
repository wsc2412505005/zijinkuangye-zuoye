﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿import styles from './AnalysisRiskDonut.module.css'

const circumference = 2 * Math.PI * 70
const colors = ['#c25b5b', '#d08a3e', '#4fa98a']

export default function AnalysisRiskDonut({ data }) {
  const total = data.reduce((sum, item) => sum + item.value, 0)

  const highCount = (() => {
    const item = data.find((d) => d.name === '高风险')
    return item ? item.value : 0
  })()

  const mediumCount = (() => {
    const item = data.find((d) => d.name === '中风险')
    return item ? item.value : 0
  })()

  const lowCount = (() => {
    const item = data.find((d) => d.name === '低风险')
    return item ? item.value : 0
  })()

  const segments = (() => {
    let offset = 0
    return data.map((item, index) => {
      const percentage = total > 0 ? item.value / total : 0
      const dashArray = `${percentage * circumference} ${circumference}`
      const dashOffset = -offset
      offset += percentage * circumference

      return {
        color: colors[index] || '#ccc',
        dashArray,
        dashOffset
      }
    })
  })()

  return (
    <div className={[styles.chartCard, 'risk-donut-card'].join(' ')}>
      <div className={styles.chartCardHeader}>
        <h3 className={styles.chartCardTitle}>风险等级分布</h3>
        <div className={styles.legend}>
          <span className={styles.legendItem}>
            <span className={styles.legendColor} style={{ background: '#c25b5b' }}></span>
            <span>高风险</span>
          </span>
          <span className={styles.legendItem}>
            <span className={styles.legendColor} style={{ background: '#d08a3e' }}></span>
            <span>中风险</span>
          </span>
          <span className={styles.legendItem}>
            <span className={styles.legendColor} style={{ background: '#4fa98a' }}></span>
            <span>低风险</span>
          </span>
        </div>
      </div>
      <div className={styles.chartContent}>
        <div className={styles.donutWrapper}>
          <svg viewBox="0 0 200 200" className={styles.donutSvg}>
            {segments.map((segment, index) => (
              <circle
                key={index}
                cx="100"
                cy="100"
                r="70"
                fill="none"
                stroke={segment.color}
                strokeWidth="24"
                strokeDasharray={segment.dashArray}
                strokeDashoffset={segment.dashOffset}
                transform="rotate(-90 100 100)"
                className={styles.donutSegment}
                style={{ animationDelay: `${index * 0.2}s` }}
              />
            ))}
          </svg>
          <div className={styles.donutCenter}>
            <div className={styles.donutValue}>{total}</div>
            <div className={styles.donutLabel}>文献总数</div>
          </div>
        </div>
        <div className={styles.riskStats}>
          <div className={styles.riskStatItem}>
            <div className={[styles.riskStatValue, styles.high].join(' ')}>{highCount}</div>
            <div className={styles.riskStatLabel}>高风险</div>
          </div>
          <div className={styles.riskStatItem}>
            <div className={[styles.riskStatValue, styles.medium].join(' ')}>{mediumCount}</div>
            <div className={styles.riskStatLabel}>中风险</div>
          </div>
          <div className={styles.riskStatItem}>
            <div className={[styles.riskStatValue, styles.low].join(' ')}>{lowCount}</div>
            <div className={styles.riskStatLabel}>低风险</div>
          </div>
        </div>
      </div>
    </div>
  )
}
