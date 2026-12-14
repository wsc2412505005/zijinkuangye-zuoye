import { useRef, useState } from 'react'
import styles from './AnalysisRegionBar.module.css'

const colors = [
  'rgba(201, 162, 39, 0.9)',
  'rgba(111, 143, 124, 0.85)',
  'rgba(224, 164, 88, 0.85)',
  'rgba(122, 167, 217, 0.85)',
  'rgba(242, 220, 166, 0.9)'
]

export default function AnalysisRegionBar({ data, activeFilter = '', onSelectRegion, onClearFilter }) {
  const svgRef = useRef(null)
  const [hoveredIndex, setHoveredIndex] = useState(-1)
  const [tooltip, setTooltip] = useState({
    visible: false,
    x: 0,
    y: 0,
    data: { name: '', value: 0 },
    color: '',
    percent: 0,
    rank: 0
  })

  const getBarColor = (index) => colors[index % colors.length]

  const totalValue = data.reduce((sum, d) => sum + d.value, 0) || 1

  const maxValue = Math.max(...data.map((d) => d.value), 1)

  const scaleFactor = (() => {
    const maxBarHeight = 150
    return maxBarHeight / maxValue
  })()

  const getPercent = (value) => {
    return Math.round((value / totalValue) * 100)
  }

  const getBarHeight = (value) => {
    return value * scaleFactor
  }

  const getBarY = (value) => {
    return 180 - getBarHeight(value)
  }

  const gridLines = (() => {
    const lines = []
    for (let i = 1; i <= 4; i++) {
      lines.push({ y: 180 - (150 * i) / 5 })
    }
    return lines
  })()

  const handleMouseEnter = (item, index) => {
    setHoveredIndex(index)
    const svgRect = svgRef.current.getBoundingClientRect()
    const barCenterX = 50 + index * 80 + 25
    const barTopY = getBarY(item.value)

    const scaleX = svgRect.width / 300
    const scaleY = svgRect.height / 200

    const sortedData = [...data].sort((a, b) => b.value - a.value)
    const rank = sortedData.findIndex((d) => d.name === item.name) + 1

    setTooltip({
      visible: true,
      x: barCenterX * scaleX,
      y: barTopY * scaleY - 10,
      data: item,
      color: getBarColor(index),
      percent: getPercent(item.value),
      rank: rank
    })
  }

  const handleMouseLeave = () => {
    setHoveredIndex(-1)
    setTooltip((prev) => ({ ...prev, visible: false }))
  }

  const handleBarClick = (item) => {
    if (activeFilter === item.name) {
      if (onClearFilter) onClearFilter()
    } else {
      if (onSelectRegion) onSelectRegion(item.name)
    }
  }

  const clearFilter = () => {
    if (onClearFilter) onClearFilter()
  }

  return (
    <div className={[styles.chartCard, 'region-bar-card'].join(' ')}>
      <div className={styles.chartCardHeader}>
        <div>
          <h3 className={styles.chartCardTitle}>区域文献分布</h3>
          <p className={styles.chartCardDesc}>点击柱形筛选区域，再次点击取消筛选。</p>
        </div>
        {activeFilter && (
          <div className={styles.filterIndicator}>
            <span className={styles.filterText}>已筛选: {activeFilter}</span>
            <button
              className={styles.filterClear}
              onClick={(event) => {
                event.stopPropagation()
                clearFilter()
              }}
              title="清除筛选"
            >
              ×
            </button>
          </div>
        )}
      </div>
      <div className={styles.chartContent}>
        <svg ref={svgRef} viewBox="0 0 300 200" className={styles.regionSvg}>
          <g className="grid-lines">
            {gridLines.map((g) => (
              <line
                key={g.y}
                x1="40"
                y1={g.y}
                x2="290"
                y2={g.y}
                stroke="rgba(236,231,220),0.06)"
                strokeWidth="1"
                strokeDasharray="2,2"
              />
            ))}
          </g>
          <g className="bars">
            {data.map((item, index) => (
              <g
                key={item.name}
                className={[
                  styles.barGroup,
                  activeFilter === item.name && styles.isActive,
                  activeFilter && activeFilter !== item.name && styles.isDimmed
                ]
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => handleBarClick(item, index)}
                onMouseEnter={() => handleMouseEnter(item, index)}
                onMouseLeave={handleMouseLeave}
              >
                <rect
                  x={50 + index * 80}
                  y={getBarY(item.value)}
                  width="50"
                  height={getBarHeight(item.value)}
                  fill={getBarColor(index)}
                  rx="6"
                  className={styles.barRect}
                />
                <rect
                  x={50 + index * 80}
                  y={getBarY(item.value) + 5}
                  width="50"
                  height={Math.min(getBarHeight(item.value) - 10, 10)}
                  fill="rgba(236,231,220),0.12)"
                  rx="3"
                  className={styles.barHighlight}
                  style={{ opacity: hoveredIndex === index ? 1 : 0 }}
                />
                <text
                  x={50 + index * 80 + 25}
                  y="195"
                  textAnchor="middle"
                  fill={
                    activeFilter === item.name ? 'var(--color-primary)' : 'var(--color-text-muted)'
                  }
                  fontSize="12"
                  className={styles.barLabel}
                >
                  {item.name}
                </text>
                <text
                  x={50 + index * 80 + 25}
                  y={getBarY(item.value) - 5}
                  textAnchor="middle"
                  fill="var(--color-text)"
                  fontSize="14"
                  fontWeight="600"
                  className="bar-value"
                >
                  {item.value}
                </text>
                <text
                  x={50 + index * 80 + 25}
                  y={getBarY(item.value) - 18}
                  textAnchor="middle"
                  fill="var(--color-primary)"
                  fontSize="10"
                  className="bar-percent"
                >
                  {getPercent(item.value)}%
                </text>
              </g>
            ))}
          </g>
        </svg>

        {tooltip.visible && (
          <div
            className={styles.regionTooltip}
            style={{ left: tooltip.x + 'px', top: tooltip.y + 'px' }}
          >
            <div className={styles.tooltipHeader}>
              <span className={styles.tooltipDot} style={{ background: tooltip.color }}></span>
              <strong>{tooltip.data.name}</strong>
            </div>
            <div className={styles.tooltipBody}>
              <div className={styles.tooltipRow}>
                <span className={styles.tooltipLabel}>文献数量</span>
                <span className={styles.tooltipValue}>{tooltip.data.value} 篇</span>
              </div>
              <div className={styles.tooltipRow}>
                <span className={styles.tooltipLabel}>占比</span>
                <span className={styles.tooltipValue}>{tooltip.percent}%</span>
              </div>
              <div className={styles.tooltipRow}>
                <span className={styles.tooltipLabel}>排名</span>
                <span className={styles.tooltipValue}>第 {tooltip.rank} 位</span>
              </div>
            </div>
            <div className={styles.tooltipHint}>点击柱状图进行筛选</div>
          </div>
        )}
      </div>
    </div>
  )
}
