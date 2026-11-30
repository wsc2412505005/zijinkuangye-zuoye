import { useEffect, useMemo, useRef, useState } from 'react'
import docs from '@/data/complianceDocs.json'
import LibraryFooter from '../components/library/LibraryFooter.jsx'
import { PageHero, SectionHeading, Stat } from '../components/ui/index.js'
import AnalysisCategoryPie from '../components/analysis/AnalysisCategoryPie.jsx'
import AnalysisStageBar from '../components/analysis/AnalysisStageBar.jsx'
import AnalysisRiskRadar from '../components/analysis/AnalysisRiskRadar.jsx'
import AnalysisGauge from '../components/analysis/AnalysisGauge.jsx'
import AnalysisRiskDonut from '../components/analysis/AnalysisRiskDonut.jsx'
import AnalysisRiskTrend from '../components/analysis/AnalysisRiskTrend.jsx'
import AnalysisStageRisk from '../components/analysis/AnalysisStageRisk.jsx'
import AnalysisCategoryNetwork from '../components/analysis/AnalysisCategoryNetwork.jsx'
import AnalysisRegionBar from '../components/analysis/AnalysisRegionBar.jsx'
import styles from './Analysis.module.css'

const STAGES = [
  '战略规划',
  '投资设立',
  '总部布局',
  '资源开发',
  '运营管理',
  '供应链管理',
  '进出口贸易',
  '跨境结算',
  '海外贸易'
]

const NETWORK_CATEGORIES = [
  '自贸港政策',
  '税收政策',
  '数据合规',
  'ESG',
  '市场分析',
  '环保',
  '外汇合规',
  '跨境投资',
  '海关合规',
  '安全合规',
  '合规管理',
  '供应链合规',
  '金融政策',
  '资源政策',
  '人才政策',
  '产业政策'
]

const NETWORK_LINKS = [
  { source: '0', target: '1' },
  { source: '0', target: '14' },
  { source: '1', target: '15' },
  { source: '2', target: '6' },
  { source: '3', target: '5' },
  { source: '4', target: '11' },
  { source: '5', target: '13' },
  { source: '6', target: '8' },
  { source: '7', target: '12' },
  { source: '9', target: '10' },
  { source: '10', target: '11' },
  { source: '12', target: '6' }
]

const totalDocs = docs.length

const totalStages = new Set(docs.map((d) => d.businessStage)).size

const totalCategories = new Set(docs.map((d) => d.category)).size

const highMediumRatio = docs.length
  ? Math.round((docs.filter((d) => ['高', '中'].includes(d.riskLevel)).length / docs.length) * 100)
  : 0

const latestCollectDate = docs.reduce((latest, doc) => {
  const value = String(doc.collectDate || '')
  return value > latest ? value : latest
}, '')

const riskDonutData = [
  { name: '高风险', value: docs.filter((d) => d.riskLevel === '高').length },
  { name: '中风险', value: docs.filter((d) => d.riskLevel === '中').length },
  { name: '低风险', value: docs.filter((d) => d.riskLevel === '低').length }
]

const categoryPieData = (() => {
  const map = {}
  docs.forEach((doc) => {
    if (doc.category) {
      map[doc.category] = (map[doc.category] || 0) + 1
    }
  })
  return Object.entries(map).map(([name, value]) => ({ name, value }))
})()

const stageBarData = (() => {
  const map = {}
  STAGES.forEach((s) => (map[s] = 0))
  docs.forEach((doc) => {
    if (doc.businessStage && map[doc.businessStage] !== undefined) {
      map[doc.businessStage]++
    }
  })
  return STAGES.map((name) => ({ name, value: map[name] }))
})()

const stageRiskData = STAGES.map((stage) => {
  const stageDocs = docs.filter((d) => d.businessStage === stage)
  const high = stageDocs.filter((d) => d.riskLevel === '高').length
  const medium = stageDocs.filter((d) => d.riskLevel === '中').length
  const low = stageDocs.filter((d) => d.riskLevel === '低').length
  return { stage, high, medium, low, total: stageDocs.length }
})

const categoryNetworkData = {
  nodes: NETWORK_CATEGORIES.map((name, index) => ({
    id: index.toString(),
    name,
    x: (index % 4) * 120 + 60,
    y: Math.floor(index / 4) * 100 + 50,
    value: docs.filter((d) => d.category === name).length * 10
  })),
  links: NETWORK_LINKS
}

const REGIONS = ['海南自贸港', '全国', '全球']

const riskRadarData = REGIONS.map((region) => {
  const regionDocs = docs.filter((d) => d.region === region)
  return {
    region,
    high: regionDocs.filter((d) => d.riskLevel === '高').length,
    medium: regionDocs.filter((d) => d.riskLevel === '中').length,
    low: regionDocs.filter((d) => d.riskLevel === '低').length,
    total: regionDocs.length
  }
})

const regionBarData = REGIONS.map((region) => ({
  name: region,
  value: docs.filter((d) => d.region === region).length
}))

const lowRiskPercent = docs.length
  ? Math.round((docs.filter((d) => d.riskLevel === '低').length / docs.length) * 100)
  : 0

const policyCoverage = Math.round(
  (STAGES.filter((s) => docs.some((d) => d.businessStage === s)).length / STAGES.length) * 100
)

const complianceScore = Math.min(
  Math.round(lowRiskPercent * 0.4 + policyCoverage * 0.3 + (totalCategories / 16) * 100 * 0.3),
  100
)

const KPIS = [
  { value: totalDocs, suffix: '篇', label: '合规文献总量' },
  { value: totalCategories, suffix: '类', label: '政策主题分类' },
  { value: totalStages, suffix: '个', label: '业务阶段覆盖' },
  { value: highMediumRatio, suffix: '%', label: '中高风险占比' }
]

export default function Analysis() {
  const pageRef = useRef(null)
  const [timeRange, setTimeRange] = useState(6)
  const [activeRegionFilter, setActiveRegionFilter] = useState('')

  // 仪表盘前期对比值（模拟较上期变化）
  const [previousLowRiskPercent, setPreviousLowRiskPercent] = useState(0)
  const [previousPolicyCoverage, setPreviousPolicyCoverage] = useState(0)
  const [previousComplianceScore, setPreviousComplianceScore] = useState(0)

  const handleRegionSelect = (region) => {
    setActiveRegionFilter(region)
  }

  const handleRegionClear = () => {
    setActiveRegionFilter('')
  }

  const handleGaugeClick = (info) => {
    console.log('仪表盘点击:', info)
  }

  const riskTrendData = useMemo(() => {
    const count = timeRange
    const months = []
    for (let i = count - 1; i >= 0; i--) {
      const date = new Date()
      date.setMonth(date.getMonth() - i)
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      months.push(`${year}-${month}`)
    }
    return months.map((month) => ({
      month,
      high: Math.floor(Math.random() * 8) + 2,
      medium: Math.floor(Math.random() * 12) + 5,
      low: Math.floor(Math.random() * 10) + 8
    }))
  }, [timeRange])

  const setupAnalysisMotion = () => {
    const page = pageRef.current
    if (!page) return undefined

    const targets = page.querySelectorAll(`.${styles.analysisMotion}`)
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const canObserve = 'IntersectionObserver' in window

    if (reduceMotion || !canObserve) {
      targets.forEach((el) => el.classList.add(styles.isVisible))
      return undefined
    }

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add(styles.isVisible)
            revealObserver.unobserve(entry.target)
          }
        })
      },
      {
        threshold: 0.08,
        rootMargin: '100px 0px 100px 0px'
      }
    )

    targets.forEach((el) => revealObserver.observe(el))

    return () => revealObserver.disconnect()
  }

  useEffect(() => {
    const cleanupMotion = setupAnalysisMotion()

    // 仪表盘较上期对比值初始化
    const timer = setTimeout(() => {
      setPreviousLowRiskPercent(Math.max(0, lowRiskPercent - 3))
      setPreviousPolicyCoverage(Math.max(0, policyCoverage - 5))
      setPreviousComplianceScore(Math.max(0, complianceScore - 2))
    }, 500)

    return () => {
      if (cleanupMotion) cleanupMotion()
      clearTimeout(timer)
    }
  }, [])

  return (
    <main ref={pageRef} className={styles.analysisPage}>
      <PageHero
        eyebrow="DATA INTELLIGENCE"
        title="合规数据可视化"
        description="从政策主题、风险等级、地域分布到业务生命周期，用 12 组图表解构合规文本的结构与关联，为跨境矿业决策提供可读、可筛选、可联动的数据视角。"
        meta={[
          { label: '可视化图表', value: '12 组' },
          { label: '文献总量', value: `${totalDocs} 篇` },
          { label: '数据更新时间', value: latestCollectDate || '—' }
        ]}
      />

      <div className={`container ${styles.content}`}>
        {/* ---------------- KPI ---------------- */}
        <section
          className={[styles.kpiBand, styles.analysisMotion].join(' ')}
          aria-label="核心指标"
        >
          {KPIS.map((item) => (
            <div key={item.label} className={styles.kpiItem}>
              <Stat value={item.value} suffix={item.suffix} label={item.label} />
            </div>
          ))}
        </section>

        {/* ---------------- 主题与分类 ---------------- */}
        <section
          id="section-category"
          className={[styles.chartGroup, styles.analysisMotion].join(' ')}
        >
          <SectionHeading
            className={styles.groupHead}
            eyebrow="01 · THEME"
            title="主题与分类"
            description="按政策主题拆分文献，并观察主题之间的关联强度与聚集结构。"
          />
          <div className={styles.chartGrid}>
            <div className={styles.chartSlot}>
              <AnalysisCategoryPie data={categoryPieData} />
            </div>
            <div className={styles.chartSlot}>
              <AnalysisCategoryNetwork data={categoryNetworkData} />
            </div>
          </div>
        </section>

        {/* ---------------- 风险态势 ---------------- */}
        <section
          id="section-risk"
          className={[styles.chartGroup, styles.analysisMotion].join(' ')}
        >
          <SectionHeading
            className={styles.groupHead}
            eyebrow="02 · RISK"
            title="风险态势"
            description="从风险等级构成、区域对比与月度走势三个角度，追踪中高风险文献的变化。"
          />
          <div className={styles.chartGrid}>
            <div className={styles.chartSlot}>
              <AnalysisRiskDonut data={riskDonutData} />
            </div>
            <div className={styles.chartSlot}>
              <AnalysisRiskRadar data={riskRadarData} />
            </div>
            <div className={[styles.chartSlot, styles.chartSpan].join(' ')}>
              <AnalysisRiskTrend data={riskTrendData} onUpdateRange={setTimeRange} />
            </div>
          </div>
        </section>

        {/* ---------------- 地域与阶段 ---------------- */}
        <section
          id="section-stage"
          className={[styles.chartGroup, styles.analysisMotion].join(' ')}
        >
          <SectionHeading
            className={styles.groupHead}
            eyebrow="03 · DISTRIBUTION"
            title="地域与阶段"
            description="对比不同地域的文献密度，并把风险拆解到项目全生命周期的每个业务阶段。"
          />
          <div className={styles.chartGrid}>
            <div className={styles.chartSlot}>
              <AnalysisRegionBar
                data={regionBarData}
                activeFilter={activeRegionFilter}
                onSelectRegion={handleRegionSelect}
                onClearFilter={handleRegionClear}
              />
            </div>
            <div className={styles.chartSlot}>
              <AnalysisStageBar data={stageBarData} />
            </div>
            <div className={[styles.chartSlot, styles.chartSpan].join(' ')}>
              <AnalysisStageRisk data={stageRiskData} />
            </div>
          </div>
        </section>

        {/* ---------------- 综合指标 ---------------- */}
        <section
          id="section-health"
          className={[styles.chartGroup, styles.analysisMotion].join(' ')}
        >
          <SectionHeading
            className={styles.groupHead}
            eyebrow="04 · HEALTH"
            title="综合指标"
            description="以低风险比例、政策覆盖率与合规评分合成健康度指标，并与上期对比。"
          />
          <div className={styles.gaugeGrid}>
            <div className={styles.chartSlot}>
              <AnalysisGauge
                value={lowRiskPercent}
                previousValue={previousLowRiskPercent}
                title="低风险比例"
                onValueClick={handleGaugeClick}
              />
            </div>
            <div className={styles.chartSlot}>
              <AnalysisGauge
                value={policyCoverage}
                previousValue={previousPolicyCoverage}
                title="政策覆盖率"
                onValueClick={handleGaugeClick}
              />
            </div>
            <div className={styles.chartSlot}>
              <AnalysisGauge
                value={complianceScore}
                previousValue={previousComplianceScore}
                title="合规评分"
                onValueClick={handleGaugeClick}
              />
            </div>
          </div>
        </section>
      </div>

      <LibraryFooter />
    </main>
  )
}
