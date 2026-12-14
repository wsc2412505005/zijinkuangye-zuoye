import { useEffect, useRef } from 'react'
import * as echarts from 'echarts'
import styles from './AnalysisStageBar.module.css'

export default function AnalysisStageBar({ data }) {
  const chartRef = useRef(null)
  const chartInstanceRef = useRef(null)
  const resizeObserverRef = useRef(null)
  const isFirstRenderRef = useRef(true)

  const initChart = () => {
    if (!chartRef.current) return

    chartInstanceRef.current = echarts.init(chartRef.current, 'dark')

    const sortedData = [...data].sort((a, b) => a.value - b.value)

    const option = {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        },
        backgroundColor: 'rgba(12, 17, 23, 0.92)',
        borderColor: 'rgba(217, 185, 110, 0.2)',
        borderWidth: 1,
        textStyle: {
          color: '#ece8de',
          fontSize: 12,
          fontFamily: 'inherit'
        }
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        top: '10%',
        containLabel: true
      },
      xAxis: {
        type: 'value',
        axisLine: {
          lineStyle: {
            color: 'rgba(236, 232, 222, 0.12)'
          }
        },
        axisLabel: {
          color: 'rgba(236, 232, 222, 0.5)',
          fontSize: 11
        },
        splitLine: {
          lineStyle: {
            color: 'rgba(236, 232, 222, 0.06)'
          }
        }
      },
      yAxis: {
        type: 'category',
        data: sortedData.map((item) => item.name),
        axisLine: {
          lineStyle: {
            color: 'rgba(236, 232, 222, 0.12)'
          }
        },
        axisLabel: {
          color: 'rgba(236, 232, 222, 0.7)',
          fontSize: 12
        }
      },
      series: [
        {
          name: '数量',
          type: 'bar',
          data: sortedData.map((item) => item.value),
          barWidth: '60%',
          itemStyle: {
            borderRadius: [0, 6, 6, 0],
            color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
              { offset: 0, color: 'rgba(217, 185, 110, 0.45)' },
              { offset: 1, color: '#e8c87e' }
            ])
          },
          emphasis: {
            itemStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
                { offset: 0, color: 'rgba(232, 200, 126, 0.65)' },
                { offset: 1, color: '#f6e3b4' }
              ])
            }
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
    if (chartInstanceRef.current && !chartInstanceRef.current.isDisposed()) {
      const sortedData = [...data].sort((a, b) => a.value - b.value)
      chartInstanceRef.current.setOption({
        yAxis: {
          data: sortedData.map((item) => item.name)
        },
        series: [
          {
            data: sortedData.map((item) => item.value)
          }
        ]
      })
    }
  }, [data])

  return (
    <div className={styles.chartCard}>
      <div className={styles.cardHead}>
        <h3>业务环节分布</h3>
        <p>沿项目生命周期统计文献覆盖，定位合规投入较薄的环节。</p>
      </div>
      <div ref={chartRef} className={styles.chartContainer}></div>
    </div>
  )
}
