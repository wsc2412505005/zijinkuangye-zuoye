import { useEffect, useRef } from 'react'
import * as echarts from 'echarts'
import styles from './AnalysisCategoryPie.module.css'

export default function AnalysisCategoryPie({ data }) {
  const chartRef = useRef(null)
  const chartInstanceRef = useRef(null)
  const resizeObserverRef = useRef(null)
  const isFirstRenderRef = useRef(true)

  // 类别较多时保留完整分布，只给前 10 类显示标签，避免文字互相压叠
  const sorted = [...data].sort((a, b) => b.value - a.value)
  const pieData = sorted.map((item, index) => ({
    ...item,
    label: { show: index < 10 },
    labelLine: { show: index < 10 }
  }))

  const initChart = () => {
    if (!chartRef.current) return

    chartInstanceRef.current = echarts.init(chartRef.current, 'dark')

    const option = {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'item',
        formatter: '{b} : {c} 篇 ({d}%)',
        backgroundColor: 'rgba(12, 17, 23, 0.92)',
        borderColor: 'rgba(217, 185, 110, 0.2)',
        borderWidth: 1,
        textStyle: {
          color: '#ece8de',
          fontSize: 12,
          fontFamily: 'inherit'
        }
      },
      series: [
        {
          name: '合规主题',
          type: 'pie',
          radius: ['14%', '62%'],
          center: ['50%', '50%'],
          roseType: 'radius',
          itemStyle: {
            borderRadius: 5
          },
          labelLayout: {
            hideOverlap: true,
            moveOverlap: 'shiftY'
          },
          label: {
            show: true,
            color: 'rgba(236, 232, 222, 0.68)',
            fontSize: 10.5,
            formatter: '{b}\n{c}篇'
          },
          labelLine: {
            lineStyle: {
              color: 'rgba(236, 232, 222, 0.16)'
            },
            smooth: 0.2,
            length: 10,
            length2: 12
          },
          data: pieData
        }
      ],
      color: [
        '#e8c87e',
        '#5fd3b0',
        '#e0a458',
        '#7aa7d9',
        '#f2dca6',
        '#4ec9a0',
        '#e06c75',
        '#b9a7d9',
        '#8fc7b8',
        '#d9a27a',
        '#9fb3c8',
        '#c9b47e',
        '#7fb3a0',
        '#c98f8f',
        '#8e9ec7',
        '#d8c48f',
        '#6fb0c9',
        '#b08fc0',
        '#a8c48f',
        '#d9b3a0',
        '#8fb0d9',
        '#c4b08f'
      ]
    }

    chartInstanceRef.current.setOption(option)
  }

  useEffect(() => {
    initChart()

    if (window.ResizeObserver && chartRef.current) {
      resizeObserverRef.current = new ResizeObserver(() => {
        chartInstanceRef.current?.resize()
      })
      const parent = chartRef.current.parentElement
      if (parent) resizeObserverRef.current.observe(parent)
    }

    return () => {
      resizeObserverRef.current?.disconnect()
      chartInstanceRef.current?.dispose()
    }
  }, [])

  useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false
      return
    }
    if (chartInstanceRef.current && !chartInstanceRef.current.isDisposed()) {
      chartInstanceRef.current.setOption({
        series: [{ data: pieData }]
      })
    }
  }, [data])

  return (
    <div className={styles.chartCard}>
      <div className={styles.cardHead}>
        <h3>合规主题类别分布</h3>
        <p>按政策主题拆分文献数量，识别合规关注的核心议题。</p>
      </div>
      <div ref={chartRef} className={styles.chartContainer}></div>
    </div>
  )
}
