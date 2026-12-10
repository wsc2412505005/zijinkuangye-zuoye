﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿import { useState } from 'react'
import styles from './AnalysisRiskTrend.module.css'

const formatMonth = (month) => {
  const [, m] = month.split('-')
  return `${parseInt(m)}月`
}

const createLinePath = (points) => {
  if (!points.length) return ''
  return points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
}

const createAreaPath = (points) => {
  if (!points.length) return ''
  const linePath = createLinePath(points)
  return `${linePath} L ${points[points.length - 1].x} 190 L ${points[0].x} 190 Z`
}

export default function AnalysisRiskTrend({ data, onUpdateRange }) {
  const [selectedRange, setSelectedRange] = useState('6')

  const handleChange = (event) => {
    const nextRange = event.target.value
    setSelectedRange(nextRange)
    if (onUpdateRange) {
      onUpdateRange(parseInt(nextRange))
    }
  }

  const maxValue = (() => {
    let max = 0
    data.forEach((item) => {
      max = Math.max(max, item.high, item.medium, item.low)
    })
    return max + 5
  })()

  const getY = (value) => {
    return 190 - (value / maxValue) * 170
  }

  const highPoints = data.map((item, i) => ({
    x: 40 + i * 70,
    y: getY(item.high)
  }))

  const mediumPoints = data.map((item, i) => ({
    x: 40 + i * 70,
    y: getY(item.medium)
  }))

  const lowPoints = data.map((item, i) => ({
    x: 40 + i * 70,
    y: getY(item.low)
  }))

  const highLinePath = createLinePath(highPoints)
  const highAreaPath = createAreaPath(highPoints)
  const mediumLinePath = createLinePath(mediumPoints)
  const mediumAreaPath = createAreaPath(mediumPoints)
  const lowLinePath = createLinePath(lowPoints)
  const lowAreaPath = createAreaPath(lowPoints)

  const chartWidth = 40 + Math.max(0, data.length - 1) * 70 + 30

  return (
    <div className={[styles.chartCard, 'risk-trend-card'].join(' ')}>
      <div className={styles.chartCardHeader}>
        <h3 className={styles.chartCardTitle}>风险趋势分析</h3>
        <select className={styles.timeRangeSelect} value={selectedRange} onChange={handleChange}>
          <option value="6">近6个月</option>
          <option value="12">近12个月</option>
        </select>
      </div>
      <div className={styles.chartContent}>
        <svg viewBox={`0 0 ${chartWidth} 235`} className={styles.trendSvg}>
          <defs>
            <linearGradient id="highGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#c25b5b" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#c25b5b" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="mediumGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#d08a3e" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#d08a3e" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="lowGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#4fa98a" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#4fa98a" stopOpacity="0" />
            </linearGradient>
          </defs>

          <g className="grid-lines">
            {[1, 2, 3, 4, 5].map((i) => (
              <line
                key={`h${i}`}
                x1="40"
                y1={20 + (i - 1) * 45}
                x2={chartWidth - 10}
                y2={20 + (i - 1) * 45}
                stroke="rgba(236,232,222,0.05)"
              />
            ))}
            {data.map((item, i) => (
              <line
                key={`v${i}`}
                x1={40 + i * 70}
                y1="20"
                x2={40 + i * 70}
                y2="200"
                stroke="rgba(236,232,222,0.05)"
              />
            ))}
          </g>

          <g className="area high-area">
            <path d={highAreaPath} fill="url(#highGradient)" />
            <path
              d={highLinePath}
              fill="none"
              stroke="#c25b5b"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={styles.trendLine}
            />
            {highPoints.map((point, i) => (
              <circle
                key={`h${i}`}
                cx={point.x}
                cy={point.y}
                r="4"
                fill="#c25b5b"
                className={styles.dataPoint}
              />
            ))}
          </g>

          <g className="area medium-area">
            <path d={mediumAreaPath} fill="url(#mediumGradient)" />
            <path
              d={mediumLinePath}
              fill="none"
              stroke="#d08a3e"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={styles.trendLine}
            />
            {mediumPoints.map((point, i) => (
              <circle
                key={`m${i}`}
                cx={point.x}
                cy={point.y}
                r="4"
                fill="#d08a3e"
                className={styles.dataPoint}
              />
            ))}
          </g>

          <g className="area low-area">
            <path d={lowAreaPath} fill="url(#lowGradient)" />
            <path
              d={lowLinePath}
              fill="none"
              stroke="#4fa98a"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={styles.trendLine}
            />
            {lowPoints.map((point, i) => (
              <circle
                key={`l${i}`}
                cx={point.x}
                cy={point.y}
                r="4"
                fill="#4fa98a"
                className={styles.dataPoint}
              />
            ))}
          </g>

          <g className="x-labels">
            {data.map((item, i) => (
              <text
                key={`label${i}`}
                x={40 + i * 70}
                y="215"
                textAnchor="middle"
                fill="var(--color-text-muted)"
                fontSize="11"
              >
                {formatMonth(item.month)}
              </text>
            ))}
          </g>
        </svg>
        <div className={styles.trendLegend}>
          <span className={styles.trendLegendItem}>
            <span className={styles.trendLegendLine} style={{ background: '#c25b5b' }}></span>
            <span>高风险</span>
          </span>
          <span className={styles.trendLegendItem}>
            <span className={styles.trendLegendLine} style={{ background: '#d08a3e' }}></span>
            <span>中风险</span>
          </span>
          <span className={styles.trendLegendItem}>
            <span className={styles.trendLegendLine} style={{ background: '#4fa98a' }}></span>
            <span>低风险</span>
          </span>
        </div>
      </div>
    </div>
  )
}
