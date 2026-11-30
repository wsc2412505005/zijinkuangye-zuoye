import { useEffect, useMemo, useRef, useState } from 'react'
import { useNotificationStore } from '../stores/notification'
import LibraryFooter from '../components/library/LibraryFooter.jsx'
import IconGlyph from '../components/library/IconGlyph.jsx'
import { Button, Card, PageHero } from '../components/ui/index.js'
import ReportStatsCard from '../components/compliance/ReportStatsCard.jsx'
import ReportList from '../components/compliance/ReportList.jsx'
import GenerateReportModal from '../components/compliance/GenerateReportModal.jsx'
import ViewReportModal from '../components/compliance/ViewReportModal.jsx'
import styles from './ComplianceReport.module.css'

const reportTypes = [
  { label: '全部', value: 'all' },
  { label: '合规检查', value: 'compliance-check' },
  { label: '政策分析', value: 'policy-impact' },
  { label: '风险评估', value: 'risk-assessment' },
  { label: '季度总结', value: 'quarterly-summary' }
]

const generateTypes = [
  { label: '合规检查报告', value: 'compliance-check', icon: 'search', desc: '全面检查企业合规状态，识别潜在风险' },
  { label: '政策影响分析', value: 'policy-impact', icon: 'bar-chart-2', desc: '分析新政策对企业运营的影响' },
  { label: '风险评估报告', value: 'risk-assessment', icon: 'alert-triangle', desc: '评估合规风险等级，提供应对建议' },
  { label: '季度合规总结', value: 'quarterly-summary', icon: 'trending-up', desc: '汇总季度合规工作进展与成果' }
]

const INITIAL_REPORTS = [
  {
    id: 1,
    title: '2026年第二季度合规检查报告',
    summary: '对公司第二季度合规状况进行全面检查，涵盖环保、安全生产、税务等多个领域。',
    type: 'compliance-check',
    status: 'approved',
    date: '2026-06-15',
    author: '合规部',
    pages: 32,
    issues: 3,
    risks: 2,
    recommendations: 8
  },
  {
    id: 2,
    title: '矿产资源法修订影响分析报告',
    summary: '分析矿产资源法修订草案对公司矿业权出让、开采许可等方面的影响。',
    type: 'policy-impact',
    status: 'pending',
    date: '2026-06-14',
    author: '政策研究组',
    pages: 28,
    issues: 0,
    risks: 5,
    recommendations: 12
  },
  {
    id: 3,
    title: 'ESG合规风险评估报告',
    summary: '评估ESG信息披露合规风险，识别潜在披露不足和改进方向。',
    type: 'risk-assessment',
    status: 'approved',
    date: '2026-06-10',
    author: '风险管理部',
    pages: 24,
    issues: 4,
    risks: 3,
    recommendations: 6
  },
  {
    id: 4,
    title: '2026年第一季度合规总结报告',
    summary: '汇总第一季度合规工作进展，包括政策跟踪、风险预警处理、合规培训等。',
    type: 'quarterly-summary',
    status: 'approved',
    date: '2026-04-05',
    author: '合规部',
    pages: 45,
    issues: 2,
    risks: 1,
    recommendations: 5
  },
  {
    id: 5,
    title: '自贸港税收政策合规检查报告',
    summary: '检查公司是否符合海南自贸港税收优惠政策条件，评估合规风险。',
    type: 'compliance-check',
    status: 'pending',
    date: '2026-06-08',
    author: '税务合规组',
    pages: 18,
    issues: 1,
    risks: 2,
    recommendations: 4
  },
  {
    id: 6,
    title: '跨境数据合规风险评估',
    summary: '评估跨境数据流动合规风险，分析数据出境安全评估要求。',
    type: 'risk-assessment',
    status: 'approved',
    date: '2026-06-01',
    author: '数据合规部',
    pages: 22,
    issues: 2,
    risks: 4,
    recommendations: 7
  }
]

const monthlyTrend = [3, 4, 5, 6, 4, 5]

const TYPE_DISTRIBUTION = [
  { key: 'compliance', label: '合规检查 40%', width: '40%' },
  { key: 'policy', label: '政策分析 30%', width: '30%' },
  { key: 'risk', label: '风险评估 20%', width: '20%' },
  { key: 'quarterly', label: '季度总结 10%', width: '10%' }
]

const REVEAL_SELECTOR = '[data-reveal]'

export default function ComplianceReport() {
  const [selectedType, setSelectedType] = useState('all')
  const [sortBy, setSortBy] = useState('date')
  const [selectedFilter, setSelectedFilter] = useState('all')

  const [showGenerateModal, setShowGenerateModal] = useState(false)
  const [generateStep, setGenerateStep] = useState('select')
  const [selectedGenerateType, setSelectedGenerateType] = useState('')
  const [generateProgress, setGenerateProgress] = useState(0)
  const [generatingText, setGeneratingText] = useState('正在准备数据...')
  const [generatedReportTitle, setGeneratedReportTitle] = useState('')

  const [showViewModal, setShowViewModal] = useState(false)
  const [viewingReport, setViewingReport] = useState(null)

  const [reports, setReports] = useState(INITIAL_REPORTS)

  const pageRef = useRef(null)
  const intervalRef = useRef(null)
  const timeoutRef = useRef(null)
  const resetTimerRef = useRef(null)

  useEffect(() => {
    return () => {
      clearInterval(intervalRef.current)
      clearTimeout(timeoutRef.current)
      clearTimeout(resetTimerRef.current)
    }
  }, [])

  useEffect(() => {
    const page = pageRef.current
    if (!page || typeof window === 'undefined') return undefined

    const elements = Array.from(page.querySelectorAll(REVEAL_SELECTOR))
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reduceMotion || !('IntersectionObserver' in window)) {
      elements.forEach((element) => element.classList.add('is-visible'))
      return undefined
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
    )

    elements.forEach((element) => {
      element.classList.add('motion-reveal')
      observer.observe(element)
    })

    return () => observer.disconnect()
  }, [])

  const filteredReports = useMemo(() => {
    let result = reports
    if (selectedType !== 'all') {
      result = result.filter((r) => r.type === selectedType)
    }
    if (selectedFilter === 'pending') {
      result = result.filter((r) => r.status === 'pending')
    } else if (selectedFilter === 'approved') {
      result = result.filter((r) => r.status === 'approved')
    } else if (selectedFilter === 'issues') {
      result = result.filter((r) => r.issues > 0)
    }
    if (sortBy === 'status') {
      const order = { pending: 0, approved: 1, rejected: 2 }
      result = [...result].sort((a, b) => order[a.status] - order[b.status])
    } else if (sortBy === 'type') {
      result = [...result].sort((a, b) => a.type.localeCompare(b.type))
    } else {
      result = [...result].sort((a, b) => new Date(b.date) - new Date(a.date))
    }
    return result
  }, [reports, selectedType, selectedFilter, sortBy])

  const pendingCount = useMemo(() => reports.filter((r) => r.status === 'pending').length, [reports])
  const approvedCount = useMemo(() => reports.filter((r) => r.status === 'approved').length, [reports])
  const issuesCount = useMemo(() => reports.reduce((sum, r) => sum + r.issues, 0), [reports])

  const openGenerateModal = () => {
    setShowGenerateModal(true)
    setGenerateStep('select')
    setSelectedGenerateType('')
    setGenerateProgress(0)
  }

  const closeGenerateModal = () => {
    setShowGenerateModal(false)
    resetTimerRef.current = setTimeout(() => {
      setGenerateStep('select')
      setSelectedGenerateType('')
      setGenerateProgress(0)
    }, 300)
  }

  const confirmGenerate = () => {
    if (!selectedGenerateType) return
    setGenerateStep('generating')
    setGenerateProgress(0)
    setGeneratingText('正在准备数据...')

    const typeLabel = generateTypes.find((t) => t.value === selectedGenerateType)?.label || '合规报告'
    const today = new Date().toISOString().split('T')[0]
    const reportTitle = `${today} ${typeLabel}`
    setGeneratedReportTitle(reportTitle)

    const texts = ['正在分析合规数据...', '正在生成报告内容...', '正在整理建议方案...', '正在完成最终校验...']
    let step = 0
    let progressValue = 0

    const interval = setInterval(() => {
      progressValue += Math.floor(Math.random() * 15) + 5
      if (progressValue >= 100) {
        progressValue = 100
        setGenerateProgress(100)
        clearInterval(interval)
        intervalRef.current = null
        timeoutRef.current = setTimeout(() => {
          setGenerateStep('done')
          const newReport = {
            id: Date.now(),
            title: reportTitle,
            summary: `自动生成的${typeLabel}，涵盖最新合规数据与分析结果。`,
            type: selectedGenerateType,
            status: 'pending',
            date: today,
            author: '系统自动',
            pages: Math.floor(Math.random() * 20) + 15,
            issues: Math.floor(Math.random() * 5),
            risks: Math.floor(Math.random() * 4),
            recommendations: Math.floor(Math.random() * 8) + 2
          }
          setReports((prev) => [newReport, ...prev])
        }, 500)
      } else {
        setGenerateProgress(progressValue)
        if (progressValue > (step + 1) * 25 && step < texts.length - 1) {
          step++
          setGeneratingText(texts[step])
        }
      }
    }, 400)

    intervalRef.current = interval
  }

  const viewReport = (report) => {
    setViewingReport(report)
    setShowViewModal(true)
  }

  const downloadReport = (report) => {
    useNotificationStore.getState().success(`《${report.title}》PDF 下载已开始`)
  }

  const shareReport = (report) => {
    const notification = useNotificationStore.getState()
    if (navigator.clipboard) {
      navigator.clipboard
        .writeText(`[合规报告] ${report.title} - ${window.location.origin}/reports/${report.id}`)
        .then(() => notification.success('报告链接已复制到剪贴板'))
        .catch(() => notification.error('分享链接生成失败'))
    } else {
      notification.success(`已生成分享链接：${report.title}`)
    }
  }

  const useTemplate = (template) => {
    setShowGenerateModal(true)
    setGenerateStep('select')
    setSelectedGenerateType(template)
  }

  return (
    <main className={styles.page} ref={pageRef}>
      <PageHero
        eyebrow="REPORT CENTER"
        title="合规报告中心"
        description="自动生成合规分析报告，追踪政策变化，提供合规建议与风险评估"
        actions={
          <Button onClick={openGenerateModal} icon={<IconGlyph name="plus" />}>
            生成新报告
          </Button>
        }
        meta={[
          { label: '报告总数', value: `${reports.length} 份` },
          { label: '待审核', value: pendingCount },
          { label: '发现问题', value: issuesCount }
        ]}
      />

      <section className={styles.overview}>
        <div className={`container ${styles.overviewInner}`} data-reveal>
          <ReportStatsCard
            total={reports.length}
            pending={pendingCount}
            approved={approvedCount}
            issues={issuesCount}
            selectedFilter={selectedFilter}
            onSelect={setSelectedFilter}
          />
        </div>
      </section>

      <section className={`container ${styles.workspace}`}>
        <div className={styles.listColumn}>
          <div className={styles.filterBar} data-reveal>
            {reportTypes.map((type) => (
              <button
                key={type.value}
                type="button"
                aria-pressed={selectedType === type.value}
                className={[styles.filterBtn, selectedType === type.value && styles.filterBtnActive]
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => setSelectedType(type.value)}
              >
                {type.label}
              </button>
            ))}
            <span className={styles.filterCount}>
              当前 {filteredReports.length} / {reports.length} 份
            </span>
          </div>

          <div data-reveal>
            <ReportList
              reports={filteredReports}
              sortBy={sortBy}
              onSortByChange={setSortBy}
              onView={viewReport}
              onDownload={downloadReport}
              onShare={shareReport}
            />
          </div>
        </div>

        <aside className={styles.sideColumn}>
          <Card title="报告模板" desc="选择模板，一键生成合规报告" data-reveal>
            <ul className={styles.templateList}>
              {generateTypes.map((type) => (
                <li key={type.value}>
                  <button
                    type="button"
                    className={styles.templateItem}
                    onClick={() => useTemplate(type.value)}
                  >
                    <span className={styles.templateIcon} aria-hidden="true">
                      <IconGlyph name={type.icon} />
                    </span>
                    <span className={styles.templateBody}>
                      <strong>{type.label}</strong>
                      <span>{type.desc}</span>
                    </span>
                    <IconGlyph name="arrow-right" className={styles.templateArrow} />
                  </button>
                </li>
              ))}
            </ul>
          </Card>

          <Card title="报告分析统计" desc="基于当前报告库自动汇总" data-reveal>
            <div className={styles.block}>
              <div className={styles.blockHead}>
                <h4 className={styles.blockTitle}>报告类型分布</h4>
                <span className={styles.blockMeta}>{reports.length} 份</span>
              </div>
              <div className={styles.distributionBar}>
                {TYPE_DISTRIBUTION.map((item) => (
                  <span
                    key={item.key}
                    className={[styles.barSegment, styles[item.key]].join(' ')}
                    style={{ width: item.width }}
                  />
                ))}
              </div>
              <div className={styles.legend}>
                {TYPE_DISTRIBUTION.map((item) => (
                  <span key={item.key} className={styles.legendItem}>
                    <span className={[styles.legendDot, styles[item.key]].join(' ')} />
                    {item.label}
                  </span>
                ))}
              </div>
            </div>

            <div className={styles.block}>
              <div className={styles.blockHead}>
                <h4 className={styles.blockTitle}>月度报告生成趋势</h4>
                <span className={styles.blockMeta}>1—6 月</span>
              </div>
              <div className={styles.trendChart}>
                {monthlyTrend.map((val, idx) => (
                  <div key={idx} className={styles.trendColumn}>
                    <span className={styles.columnBar} style={{ height: `${val * 10}%` }} />
                    <span className={styles.columnLabel}>{idx + 1}月</span>
                  </div>
                ))}
              </div>
            </div>

            <div className={styles.block}>
              <div className={styles.blockHead}>
                <h4 className={styles.blockTitle}>质量指标</h4>
                <span className={styles.blockMeta}>近 6 个月</span>
              </div>
              <div className={styles.rates}>
                <div className={styles.rateCard}>
                  <div className={styles.rateRing}>
                    <svg viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" />
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        fill="none"
                        stroke="var(--color-primary)"
                        strokeWidth="8"
                        strokeDasharray="251"
                        strokeDashoffset="188"
                        strokeLinecap="round"
                      />
                    </svg>
                    <span className={styles.rateValue}>25%</span>
                  </div>
                  <span className={styles.rateTitle}>问题发现率</span>
                  <p className={styles.rateDesc}>平均每份报告发现 2.5 个合规问题</p>
                </div>

                <div className={styles.rateCard}>
                  <div className={styles.rateRing}>
                    <svg viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" />
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        fill="none"
                        stroke="var(--color-secondary)"
                        strokeWidth="8"
                        strokeDasharray="251"
                        strokeDashoffset="50"
                        strokeLinecap="round"
                      />
                    </svg>
                    <span className={[styles.rateValue, styles.rateValueJade].join(' ')}>80%</span>
                  </div>
                  <span className={styles.rateTitle}>审核通过率</span>
                  <p className={styles.rateDesc}>大部分报告审核一次性通过</p>
                </div>
              </div>
            </div>
          </Card>
        </aside>
      </section>

      <LibraryFooter />

      <GenerateReportModal
        show={showGenerateModal}
        step={generateStep}
        selectedType={selectedGenerateType}
        progress={generateProgress}
        generatingText={generatingText}
        reportTitle={generatedReportTitle}
        types={generateTypes}
        onClose={closeGenerateModal}
        onSelectedTypeChange={setSelectedGenerateType}
        onConfirm={confirmGenerate}
      />

      <ViewReportModal
        show={showViewModal}
        report={viewingReport}
        onClose={() => setShowViewModal(false)}
      />
    </main>
  )
}
