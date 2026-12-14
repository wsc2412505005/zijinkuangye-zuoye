import { useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import docs from '../data/complianceDocs.json'
import IconGlyph from '../components/library/IconGlyph.jsx'
import LibraryFooter from '../components/library/LibraryFooter.jsx'
import { Badge, Button } from '../components/ui/index.js'
import styles from './Home.module.css'

const CAPABILITIES = [
  {
    icon: 'book-open',
    title: '合规文本库',
    desc: '政策法规、行业动态与企业公告统一归档，支持多维度筛选与全文检索。',
    to: '/library',
    meta: '200 篇 · 4 类来源'
  },
  {
    icon: 'radar',
    title: '关键词洞察',
    desc: '从文本中提取高频主题与关联词，快速定位合规关注点与风险信号。',
    to: '/keywords',
    meta: '417 个关键词'
  },
  {
    icon: 'bar-chart-2',
    title: '数据可视化',
    desc: '主题、风险、地域与业务阶段的多维透视，让合规态势一目了然。',
    to: '/analysis',
    meta: '12 组图表'
  },
  {
    icon: 'bell',
    title: '政策追踪',
    desc: '订阅关注的政策关键词，第一时间获取法规更新与变动提醒。',
    to: '/policy-tracker',
    meta: '实时更新'
  }
]

const WORKFLOW = [
  { index: '01', title: '公开采集', desc: '政府网站、行业媒体与企业公告' },
  { index: '02', title: '清洗结构化', desc: '去重、分类、风险等级与主题标注' },
  { index: '03', title: '智能分析', desc: '关键词网络、趋势与风险关联分析' },
  { index: '04', title: '输出洞察', desc: '合规报告、政策追踪与决策建议' }
]

const REVEAL_SELECTOR = '[data-reveal]'

export default function Home() {
  const metrics = useMemo(() => {
    const sourceTypes = new Set(docs.map((item) => item.sourceType))
    const keywords = new Set(docs.flatMap((item) => item.keywords))
    const high = docs.filter((item) => item.riskLevel === '高').length
    const medium = docs.filter((item) => item.riskLevel === '中').length
    const low = docs.filter((item) => item.riskLevel === '低').length

    return {
      total: docs.length,
      keywords: keywords.size,
      sources: sourceTypes.size,
      high,
      medium,
      low,
      highRatio: Math.round(((high + medium) / docs.length) * 100)
    }
  }, [])

  const latestDocs = useMemo(
    () =>
      [...docs]
        .sort((a, b) => String(b.publishDate).localeCompare(String(a.publishDate)))
        .slice(0, 4),
    []
  )

  useEffect(() => {
    if (typeof window === 'undefined') return undefined

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const elements = Array.from(document.querySelectorAll(REVEAL_SELECTOR))

    if (reduceMotion || !('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('is-visible'))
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

  return (
    <main className={styles.page}>
      {/* ---------------- Hero ---------------- */}
      <section className={styles.hero}>
        <div className={styles.heroBackdrop} aria-hidden="true">
          <span className={styles.glowGold} />
          <span className={styles.glowJade} />
          <span className={styles.dotMatrix} />
          <span className={styles.gridVeil} />
          <svg className={styles.contours} viewBox="0 0 1440 820" preserveAspectRatio="none">
            <path d="M-80 660 C 220 540 380 720 700 620 S 1160 440 1520 540" />
            <path d="M-80 540 C 260 440 440 610 760 500 S 1200 320 1520 420" />
            <path d="M-80 420 C 300 340 500 500 820 380 S 1240 210 1520 300" />
            <path d="M-80 300 C 340 240 560 390 880 270 S 1280 110 1520 190" />
            <path d="M-80 180 C 380 150 620 280 940 160 S 1320 30 1520 90" />
          </svg>
          <span className={styles.orbitLarge} />
          <span className={styles.orbitSmall} />
          <span className={styles.heroSplit} />
        </div>

        <div className={`container ${styles.heroShell}`}>
          <div className={styles.heroGrid}>
            <div className={styles.heroText}>
              <span className={styles.heroEyebrow}>
                <span className={styles.liveDot} />
                三亚 · 跨境矿业合规智能平台
              </span>

              <h1 className={styles.heroTitle}>
                以文本洞察
                <br />
                <span className="text-gradient">矿业合规的确定性</span>
              </h1>

              <p className={styles.heroDesc}>
                汇聚海南自贸港、跨境投资与环保合规文本，用结构化数据与可视化分析，
                把政策不确定性变成可判断的合规依据。
              </p>

              <div className={styles.heroActions} data-reveal>
                <Button
                  to="/library"
                  size="lg"
                  variant="outline"
                  className={styles.ctaPrimary}
                  icon={<IconGlyph name="arrow-right" />}
                >
                  进入合规文本库
                </Button>
                <Button
                  to="/analysis"
                  size="lg"
                  variant="ghost"
                  className={styles.ctaGhost}
                  icon={<IconGlyph name="bar-chart-2" />}
                >
                  查看数据看板
                </Button>
              </div>

              <div className={styles.heroTrust}>
                <span>
                  <strong>{metrics.total}</strong> 篇公开文献
                </span>
                <span className={styles.trustDivider} />
                <span>
                  <strong>{metrics.keywords}</strong> 个核心关键词
                </span>
                <span className={styles.trustDivider} />
                <span>
                  <strong>{metrics.sources}</strong> 类信息来源
                </span>
              </div>
            </div>

            <aside className={styles.pulseCard} data-reveal>
              <header className={styles.pulseHead}>
                <div>
                  <span className={styles.pulseLabel}>PLATFORM PULSE</span>
                  <h2>合规数据总览</h2>
                </div>
                <Badge tone="jade" dot>
                  实时
                </Badge>
              </header>

              <div className={styles.pulseMetrics}>
                <div>
                  <span className={styles.pulseValue}>{metrics.total}</span>
                  <span className={styles.pulseMeta}>收录文献</span>
                </div>
                <div>
                  <span className={styles.pulseValue}>{metrics.keywords}</span>
                  <span className={styles.pulseMeta}>关键词</span>
                </div>
                <div>
                  <span className={styles.pulseValue}>{metrics.highRatio}%</span>
                  <span className={styles.pulseMeta}>中高风险占比</span>
                </div>
              </div>

              <div className={styles.riskBlock}>
                <div className={styles.riskHead}>
                  <span>风险等级分布</span>
                  <span>共 {metrics.total} 篇</span>
                </div>
                <div className={styles.riskBar}>
                  <span
                    className={styles.riskHigh}
                    style={{ flex: metrics.high }}
                    title={`高风险 ${metrics.high} 篇`}
                  />
                  <span
                    className={styles.riskMedium}
                    style={{ flex: metrics.medium }}
                    title={`中风险 ${metrics.medium} 篇`}
                  />
                  <span
                    className={styles.riskLow}
                    style={{ flex: metrics.low }}
                    title={`低风险 ${metrics.low} 篇`}
                  />
                </div>
                <div className={styles.riskLegend}>
                  <span><i className={styles.dotHigh} />高风险 {metrics.high}</span>
                  <span><i className={styles.dotMedium} />中风险 {metrics.medium}</span>
                  <span><i className={styles.dotLow} />低风险 {metrics.low}</span>
                </div>
              </div>

              <div className={styles.miniFeed}>
                <div className={styles.miniFeedHead}>
                  <span>最近更新</span>
                  <Link to="/library">全部</Link>
                </div>
                {latestDocs.slice(0, 2).map((doc) => (
                  <Link
                    key={doc.id}
                    className={styles.miniFeedItem}
                    to={`/library?search=${encodeURIComponent(doc.title)}`}
                  >
                    <span
                      className={styles.miniDot}
                      data-tone={doc.riskLevel === '高' ? 'high' : doc.riskLevel === '中' ? 'medium' : 'low'}
                    />
                    <span className={styles.miniTitle}>{doc.title}</span>
                    <span className={styles.miniDate}>{doc.publishDate.slice(5)}</span>
                  </Link>
                ))}
              </div>

              <Link className={styles.pulseLink} to="/analysis">
                打开完整数据看板
                <IconGlyph name="arrow-right" />
              </Link>
            </aside>
          </div>

          <div className={styles.heroTicker} data-reveal>
            <span className={styles.tickerLive}>
              <i />
              实时监测中
            </span>
            <div className={styles.tickerStream}>
              {['海南自贸港', '跨境投资', '环保', '数据合规', '矿产资源法', 'ESG 披露'].map((item) => (
                <Link key={item} to={`/library?search=${encodeURIComponent(item)}`}>
                  {item}
                </Link>
              ))}
            </div>
            <span className={styles.tickerMeta}>
              更新于 {latestDocs[0]?.publishDate ?? '—'} · 每 24h 同步
            </span>
            <Link className={styles.tickerLink} to="/library">
              浏览全部
              <IconGlyph name="arrow-right" />
            </Link>
          </div>
        </div>
      </section>

      {/* ---------------- Metrics band ---------------- */}
      <section className={styles.metricsBand}>
        <div className={`container ${styles.metricsGrid}`}>
          {[
            { value: metrics.total, suffix: '篇', label: '合规文献收录' },
            { value: metrics.keywords, suffix: '个', label: '核心关键词' },
            { value: metrics.sources, suffix: '类', label: '信息来源类型' },
            { value: metrics.highRatio, suffix: '%', label: '中高风险文献占比' }
          ].map((item) => (
            <div className={styles.metricItem} key={item.label} data-reveal>
              <span className={styles.metricValue}>
                {item.value}
                <em>{item.suffix}</em>
              </span>
              <span className={styles.metricLabel}>{item.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ---------------- Capabilities ---------------- */}
      <section className={`section ${styles.capabilities}`} id="capabilities">
        <div className="container">
          <div className={styles.sectionHead} data-reveal>
            <div>
              <span className="eyebrow">CAPABILITIES</span>
              <h2>从文本采集到决策洞察的完整链路</h2>
            </div>
            <p>
              四个核心模块覆盖合规工作的主要场景，
              每一项能力都建立在同一套结构化文本数据之上。
            </p>
          </div>

          <div className={styles.capabilityGrid}>
            {CAPABILITIES.map((item, index) => (
              <Link
                key={item.title}
                to={item.to}
                className={styles.capabilityCard}
                data-reveal
                style={{ '--reveal-delay': `${index * 70}ms` }}
              >
                <span className={styles.capabilityIndex}>0{index + 1}</span>
                <span className={styles.capabilityIcon}>
                  <IconGlyph name={item.icon} />
                </span>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
                <footer>
                  <span>{item.meta}</span>
                  <IconGlyph name="arrow-right" />
                </footer>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Workflow ---------------- */}
      <section className={styles.workflow}>
        <div className="container">
          <div className={styles.workflowHead} data-reveal>
            <span className="eyebrow">HOW IT WORKS</span>
            <h2>让每一条政策文本都可被追踪、理解与复用</h2>
          </div>

          <ol className={styles.workflowList}>
            {WORKFLOW.map((step, index) => (
              <li key={step.index} data-reveal style={{ '--reveal-delay': `${index * 80}ms` }}>
                <span className={styles.workflowIndex}>{step.index}</span>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------------- Latest docs ---------------- */}
      <section className={`section ${styles.latest}`}>
        <div className="container">
          <div className={styles.sectionHead} data-reveal>
            <div>
              <span className="eyebrow">LATEST INTELLIGENCE</span>
              <h2>最新收录</h2>
            </div>
            <Button to="/library" variant="ghost" size="sm" icon={<IconGlyph name="arrow-right" />}>
              查看全部
            </Button>
          </div>

          <div className={styles.latestList}>
            {latestDocs.map((doc, index) => (
              <Link
                key={doc.id}
                to={`/library?search=${encodeURIComponent(doc.title)}`}
                className={styles.latestItem}
                data-reveal
                style={{ '--reveal-delay': `${index * 60}ms` }}
              >
                <span className={styles.latestSource}>{doc.sourceType}</span>
                <div className={styles.latestBody}>
                  <h3>{doc.title}</h3>
                  <p>{doc.summary}</p>
                  <div className={styles.latestTags}>
                    <span>{doc.category}</span>
                    <span>{doc.region}</span>
                    <span>{doc.publishDate}</span>
                  </div>
                </div>
                <div className={styles.latestSide}>
                  <Badge tone={doc.riskLevel === '高' ? 'danger' : doc.riskLevel === '中' ? 'warn' : 'jade'}>
                    {doc.riskLevel}风险
                  </Badge>
                  <IconGlyph name="arrow-right" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- CTA ---------------- */}
      <section className={`container ${styles.ctaWrap}`}>
        <div className={styles.cta} data-reveal>
          <div className={styles.ctaGlow} aria-hidden="true" />
          <div className={styles.ctaText}>
            <span className="eyebrow">START NOW</span>
            <h2>把政策不确定性，转化为可执行的合规清单。</h2>
            <p>从文本库开始检索，或直接生成一份面向管理层的合规报告。</p>
          </div>
          <div className={styles.ctaActions}>
            <Button to="/library" size="lg">
              开始检索
            </Button>
            <Button to="/compliance-report" size="lg" variant="outline">
              生成合规报告
            </Button>
          </div>
        </div>
      </section>

      <LibraryFooter />
    </main>
  )
}
