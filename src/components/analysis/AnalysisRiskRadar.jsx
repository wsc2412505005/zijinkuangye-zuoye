import { useEffect, useRef } from 'react'
import * as echarts from 'echarts'
import styles from './AnalysisRiskRadar.module.css'

export default function AnalysisRiskRadar({ data }) {
  const chartRef = useRef(null)
  const chartInstanceRef = useRef(null)
  const resizeObserverRef = useRef(null)
  const isFirstRenderRef = useRef(true)

  const initChart = () => {
    if (!chartRef.current) return

    chartInstanceRef.current = echarts.init(chartRef.current, 'dark')

    const indicator = [
      { name: '高风险', max: Math.max(...data.map((item) => item.high), 1) },
      { name: '中风险', max: Math.max(...data.map((item) => item.medium), 1) },
      { name: '低风险', max: Math.max(...data.map((item) => item.low), 1) }
    ]

    const seriesData = data.map((item) => ({
      name: item.region,
      value: [item.high, item.medium, item.low]
    }))

    const option = {
      backgroundColor: 'transparent',
      color: ['#d9b96e', '#5fd3b0', '#7aa7d9'],
      tooltip: {
        backgroundColor: 'rgba(12, 17, 23, 0.92)',
        borderColor: 'rgba(217, 185, 110, 0.2)',
        borderWidth: 1,
        textStyle: {
          color: '#ece8de',
          fontSize: 12,
          fontFamily: 'inherit'
        }
      },
      legend: {
        data: data.map((item) => item.region),
        bottom: '2%',
        textStyle: {
          color: 'rgba(236, 232, 222, 0.65)',
          fontSize: 11
        }
      },
      radar: {
        indicator,
        center: ['50%', '45%'],
        radius: '65%',
        axisName: {
          color: 'rgba(236, 232, 222, 0.55)',
          fontSize: 12
        },
        splitArea: {
          areaStyle: {
            color: ['rgba(217, 185, 110, 0.035)', 'rgba(95, 211, 176, 0.03)']
          }
        },
        axisLine: {
          lineStyle: {
            color: 'rgba(236, 232, 222, 0.1)'
          }
        },
        splitLine: {
          lineStyle: {
            color: 'rgba(236, 232, 222, 0.07)'
          }
        }
      },
      series: [
        {
          type: 'radar',
          data: seriesData,
          lineStyle: {
            width: 2
          },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(217, 185, 110, 0.34)' },
                { offset: 1, color: 'rgba(95, 211, 176, 0.08)' }
              ]
            }
          },
          symbol: 'circle',
          symbolSize: 6,
          itemStyle: {
            color: '#d9b96e'
          }
        }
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
    const instance = chartInstanceRef.current
    if (instance && !instance.isDisposed()) {
      const indicator = [
        { name: '高风险', max: Math.max(...data.map((item) => item.high), 1) },
        { name: '中风险', max: Math.max(...data.map((item) => item.medium), 1) },
        { name: '低风险', max: Math.max(...data.map((item) => item.low), 1) }
      ]

      const seriesData = data.map((item) => ({
        name: item.region,
        value: [item.high, item.medium, item.low]
      }))

      instance.setOption({
        legend: {
          data: data.map((item) => item.region)
        },
        radar: {
          indicator
        },
        series: [
          {
            data: seriesData
          }
        ]
      })
    }
  }, [data])

  return (
    <div className={styles.chartCard}>
      <div className={styles.cardHead}>
        <h3>地域风险分布</h3>
        <p>对比三个观察区域的风险结构差异。</p>
      </div>
      <div ref={chartRef} className={styles.chartContainer}></div>
    </div>
  )
}
