﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿import { useEffect, useRef, useState } from 'react'
import * as echarts from 'echarts'
import styles from './AnalysisGauge.module.css'

export default function AnalysisGauge({
  value,
  title = '合规安全度',
  previousValue = 0,
  onValueClick
}) {
  const chartRef = useRef(null)
  const chartInstanceRef = useRef(null)
  const resizeObserverRef = useRef(null)
  const rafRef = useRef(null)
  const autoTimerRef = useRef(null)
  const autoStartTimerRef = useRef(null)
  const animatedValueRef = useRef(0)
  const prevValueRef = useRef(value)

  const [animatedValue, setAnimatedValue] = useState(0)
  const [isHovered, setIsHovered] = useState(false)
  const [showDetail, setShowDetail] = useState(false)

  const displayValue = Math.round(animatedValue)

  const valueColor = (() => {
    if (displayValue >= 70) return '#4fa98a'
    if (displayValue >= 30) return '#d08a3e'
    return '#c25b5b'
  })()

  const statusLevel = (() => {
    if (displayValue >= 70) return 'good'
    if (displayValue >= 30) return 'medium'
    return 'poor'
  })()

  const statusLabel = (() => {
    if (displayValue >= 70) return '良好'
    if (displayValue >= 30) return '一般'
    return '需改进'
  })()

  const trendInfo = (() => {
    const delta = displayValue - previousValue
    if (Math.abs(delta) < 1) return { direction: 'flat', delta: 0 }
    return { direction: delta > 0 ? 'up' : 'down', delta: Math.abs(delta).toFixed(1) }
  })()

  const tipText = (() => {
    const v = displayValue
    if (title.includes('风险')) {
      return v >= 70
        ? '低风险比例较高，整体合规状况良好。'
        : v >= 30
          ? '低风险比例中等，需关注中高风险文献。'
          : '低风险比例偏低，建议加强合规审查。'
    }
    if (title.includes('政策')) {
      return v >= 70 ? '业务阶段政策覆盖较全面。' : v >= 30 ? '部分业务阶段政策覆盖不足，建议补充。' : '政策覆盖明显不足，需重点补齐。'
    }
    return v >= 70
      ? '综合合规状况良好。'
      : v >= 30
        ? '综合合规状况一般，存在改进空间。'
        : '综合合规状况欠佳，需系统优化。'
  })()

  const animateValue = (start, end) => {
    const duration = 2000
    const startTime = Date.now()

    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current)
    }

    const animate = () => {
      // 关键判断：实例已销毁则终止动画
      const instance = chartInstanceRef.current
      if (!instance || instance.isDisposed()) return

      const elapsed = Date.now() - startTime
      const progress = Math.min(elapsed / duration, 1)
      const easeProgress = 1 - Math.pow(1 - progress, 3)
      const nextValue = Math.round(start + (end - start) * easeProgress)
      animatedValueRef.current = nextValue
      setAnimatedValue(nextValue)

      if (nextValue !== end) {
        instance.setOption({
          series: [
            {
              data: [
                {
                  value: nextValue,
                  name: title
                }
              ]
            }
          ]
        })
        rafRef.current = requestAnimationFrame(animate)
      }
    }

    rafRef.current = requestAnimationFrame(animate)
  }

  const initChart = () => {
    if (!chartRef.current) return

    // 初始化前销毁旧实例，防止重复创建
    if (chartInstanceRef.current && !chartInstanceRef.current.isDisposed()) {
      chartInstanceRef.current.dispose()
      chartInstanceRef.current = null
    }

    chartInstanceRef.current = echarts.init(chartRef.current, 'dark')

    const option = {
      backgroundColor: 'transparent',
      animation: true,
      animationDuration: 2000,
      animationEasing: 'elasticOut',
      animationDelay: 500,
      series: [
        {
          type: 'gauge',
          startAngle: 180,
          endAngle: 0,
          min: 0,
          max: 100,
          splitNumber: 4,
          radius: '88%',
          center: ['50%', '58%'],
          axisLine: {
            lineStyle: {
              width: 14,
              color: [
                [0.3, '#4fa98a'],
                [0.7, '#d08a3e'],
                [1, '#c25b5b']
              ]
            }
          },
          pointer: {
            itemStyle: {
              color: '#c8a24a',
              shadowColor: 'rgba(200, 162, 74, 0.8)',
              shadowBlur: 10
            },
            length: '60%',
            width: 4
          },
          axisTick: {
            distance: -20,
            length: 8,
            lineStyle: {
              color: 'rgba(200, 162, 74, 0.5)',
              width: 2
            }
          },
          splitLine: {
            distance: -25,
            length: 20,
            lineStyle: {
              color: 'rgba(200, 162, 74, 0.7)',
              width: 3
            }
          },
          axisLabel: {
            color: 'rgba(230, 232, 235, 0.55)',
            fontSize: 12,
            distance: 30,
            formatter: '{value}%'
          },
          detail: {
            valueAnimation: true,
            animationDuration: 2000,
            animationEasing: 'elasticOut',
            formatter: '{value}%',
            color: '#c8a24a',
            fontSize: 32,
            fontWeight: '900',
            offsetCenter: [0, '75%'],
            textShadowColor: 'rgba(200, 162, 74, 0.5)',
            textShadowBlur: 10
          },
          title: {
            offsetCenter: [0, '92%'],
            color: 'rgba(230, 232, 235, 0.45)',
            fontSize: 12
          },
          data: [
            {
              value: animatedValueRef.current,
              name: title
            }
          ]
        }
      ]
    }

    chartInstanceRef.current.setOption(option, true)

    animateValue(0, value)
  }

  const playAnimation = () => {
    if (chartInstanceRef.current && !chartInstanceRef.current.isDisposed()) {
      animateValue(0, value)
    }
  }

  const startAutoUpdate = () => {
    autoTimerRef.current = setInterval(() => {
      // 实例销毁不再自动更新
      const instance = chartInstanceRef.current
      if (!instance || instance.isDisposed()) return
      const fakeValue = 30 + Math.random() * 60
      animateValue(animatedValueRef.current, Math.round(fakeValue))
    }, 5000)
  }

  const stopAutoUpdate = () => {
    if (autoTimerRef.current) {
      clearInterval(autoTimerRef.current)
      autoTimerRef.current = null
    }
  }

  const handleClick = () => {
    setShowDetail((prev) => !prev)
    if (onValueClick) {
      onValueClick({ title, value: displayValue })
    }
  }

  useEffect(() => {
    initChart()

    if (window.ResizeObserver && chartRef.current) {
      resizeObserverRef.current = new ResizeObserver(() => {
        // 实例存活才执行resize
        const instance = chartInstanceRef.current
        if (instance && !instance.isDisposed()) {
          instance.resize()
        }
      })
      const parent = chartRef.current.parentElement
      if (parent) resizeObserverRef.current.observe(parent)
    }

    autoStartTimerRef.current = setTimeout(() => {
      startAutoUpdate()
    }, 3000)

    // 统一在这里清理所有资源
    return () => {
      stopAutoUpdate()
      if (autoStartTimerRef.current) {
        clearTimeout(autoStartTimerRef.current)
        autoStartTimerRef.current = null
      }
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
      if (resizeObserverRef.current) {
        resizeObserverRef.current.disconnect()
        resizeObserverRef.current = null
      }
      if (chartInstanceRef.current && !chartInstanceRef.current.isDisposed()) {
        chartInstanceRef.current.dispose()
        chartInstanceRef.current = null
      }
    }
  }, [])

  useEffect(() => {
    if (prevValueRef.current === value) return
    prevValueRef.current = value
    if (chartInstanceRef.current && !chartInstanceRef.current.isDisposed()) {
      animateValue(animatedValueRef.current, value)
    }
  }, [value])

  return (
    <div className={[styles.chartCard, isHovered && styles.isActive].filter(Boolean).join(' ')}>
      <div className={styles.cardTop}>
        <h3>{title}</h3>
        <div className={[styles.statusTag, styles[statusLevel]].join(' ')}>
          <span className={styles.statusDot}></span>
          {statusLabel}
        </div>
      </div>
      <div
        ref={chartRef}
        className={styles.chartContainer}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      ></div>
      <div className={styles.cardBottom}>
        <div className={styles.valueDisplay} onClick={handleClick} title="点击查看详情">
          <span className={styles.valueNum} style={{ color: valueColor }}>
            {displayValue}
            <small>%</small>
          </span>
          <span className={styles.valueHint}>
            较上期{' '}
            {trendInfo.direction === 'up' ? '+' : trendInfo.direction === 'down' ? '-' : '±'}
            {trendInfo.delta}
          </span>
        </div>
        <div className={styles.cardActions}>
          <button className={styles.actionBtn} onClick={playAnimation} title="重新播放动画">
            <span className={styles.actionIcon}>↻</span>
          </button>
        </div>
      </div>
      {showDetail && (
        <div className={styles.detailPopup} onClick={(event) => event.stopPropagation()}>
          <div className={styles.detailHeader}>
            <h4>{title} - 详细分析</h4>
            <button className={styles.detailClose} onClick={() => setShowDetail(false)}>
              ×
            </button>
          </div>
          <div className={styles.detailContent}>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>当前数值</span>
              <span className={styles.detailValue}>{displayValue}%</span>
            </div>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>状态评级</span>
              <span className={styles.detailValue} style={{ color: valueColor }}>
                {statusLabel}
              </span>
            </div>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>较上期变化</span>
              <span className={[styles.detailValue, styles[trendInfo.direction]].join(' ')}>
                {trendInfo.direction === 'up' ? '↑' : trendInfo.direction === 'down' ? '↓' : '→'}{' '}
                {trendInfo.delta}
              </span>
            </div>
            <div className={styles.detailBar}>
              <div className={styles.detailBarTrack}>
                <div
                  className={styles.detailBarFill}
                  style={{ width: `${displayValue}%`, background: valueColor }}
                ></div>
              </div>
              <div className={styles.detailBarMarks}>
                <span
                  className={[styles.mark, displayValue < 30 && styles.active]
                    .filter(Boolean)
                    .join(' ')}
                >
                  低
                </span>
                <span
                  className={[
                    styles.mark,
                    displayValue >= 30 && displayValue < 70 && styles.active
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  中
                </span>
                <span
                  className={[styles.mark, displayValue >= 70 && styles.active]
                    .filter(Boolean)
                    .join(' ')}
                >
                  高
                </span>
              </div>
            </div>
            <div className={styles.detailTip}>{tipText}</div>
          </div>
        </div>
      )}
      {showDetail && <div className={styles.detailMask} onClick={() => setShowDetail(false)}></div>}
    </div>
  )
}
