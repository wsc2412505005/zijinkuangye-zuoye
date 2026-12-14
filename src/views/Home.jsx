import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import docs from '../data/complianceDocs.json'
import heroImg from '../assets/guofeng/hero-ink.jpg'
import IconGlyph from '../components/library/IconGlyph.jsx'
import InkRipple from '../components/guofeng/InkRipple.jsx'
import { Badge } from '../components/ui/index.js'
import styles from './Home.module.css'

const REGIONS = ['海南自贸港', '全国', '全球']
const STAGES = ['战略规划', '投资设立', '总部布局', '跨境结算', '海外贸易', '供应链管理']
const RISK_TONE = { 高: 'danger', 中: 'warn', 低: 'jade' }

const SECTIONS = [
  { id: 'overview', index: '01', label: '概览' },
  { id: 'points', index: '02', label: '要点' },
  { id: 'matrix', index: '03', label: '研判' },
  { id: 'archive', index: '04', label: '归档' }
]

function cellLevel(count) {
  if (!count) return 'c0'
  if (count <= 6) return 'c1'
  if (count <= 12) return 'c2'
  return 'c3'
}

const DUST = [
  { x: '58%', y: '46%', s: 3, dx: '10px', dy: '-64px', delay: '0s', dur: '9s' },
  { x: '63%', y: '54%', s: 2, dx: '-8px', dy: '-48px', delay: '1.4s', dur: '11s' },
  { x: '67%', y: '42%', s: 4, dx: '6px', dy: '-72px', delay: '2.6s', dur: '10s' },
  { x: '72%', y: '60%', s: 2, dx: '-12px', dy: '-40px', delay: '0.8s', dur: '12s' },
  { x: '76%', y: '50%', s: 3, dx: '8px', dy: '-56px', delay: '3.4s', dur: '9.5s' },
  { x: '81%', y: '44%', s: 2, dx: '-6px', dy: '-50px', delay: '2s', dur: '13s' },
  { x: '85%', y: '62%', s: 3, dx: '10px', dy: '-38px', delay: '4.2s', dur: '11s' },
  { x: '55%', y: '64%', s: 2, dx: '12px', dy: '-44px', delay: '5.1s', dur: '10.5s' },
  { x: '70%', y: '70%', s: 2, dx: '-9px', dy: '-36px', delay: '3.8s', dur: '12.5s' },
  { x: '88%', y: '52%', s: 4, dx: '-14px', dy: '-60px', delay: '6s', dur: '9s' },
  { x: '60%', y: '38%', s: 2, dx: '7px', dy: '-52px', delay: '4.6s', dur: '10s' },
  { x: '74%', y: '34%', s: 2, dx: '-5px', dy: '-46px', delay: '1.8s', dur: '11.5s' },
  { x: '79%', y: '74%', s: 3, dx: '11px', dy: '-34px', delay: '6.8s', dur: '9.8s' },
  { x: '66%', y: '78%', s: 2, dx: '-10px', dy: '-30px', delay: '2.9s', dur: '12s' },
  { x: '90%', y: '66%', s: 2, dx: '6px', dy: '-42px', delay: '5.6s', dur: '10.8s' },
  { x: '52%', y: '30%', s: 2, dx: '-8px', dy: '-56px', delay: '7.2s', dur: '11.2s' }
]

export default function Home() {
  const [activeSection, setActiveSection] = useState('overview')
  const heroRef = useRef(null)

  const metrics = useMemo(() => {
    const keywords = new Set(docs.flatMap((item) => item.keywords))
    const high = docs.filter((item) => item.riskLevel === '高').length
    const medium = docs.filter((item) => item.riskLevel === '中').length
    const low = docs.filter((item) => item.riskLevel === '低').length
    return {
      total: docs.length,
      keywords: keywords.size,
      sources: new Set(docs.map((item) => item.sourceType)).size,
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
        .slice(0, 5),
    []
  )

  const matrix = useMemo(() => {
    const counts = {}
    REGIONS.forEach((region) => {
      counts[region] = {}
      STAGES.forEach((stage) => {
        counts[region][stage] = 0
      })
    })
    docs.forEach((item) => {
      if (counts[item.region] && counts[item.region][item.businessStage] !== undefined) {
        counts[item.region][item.businessStage] += 1
      }
    })
    return counts
  }, [])

  useEffect(() => {
    document.body.classList.add('ink-body')
    return () => document.body.classList.remove('ink-body')
  }, [])

  useEffect(() => {
    const hero = heroRef.current
    if (!hero || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    let frame = 0
    const onMove = (event) => {
      const rect = hero.getBoundingClientRect()
      const x = (event.clientX - rect.left) / rect.width - 0.5
      const y = (event.clientY - rect.top) / rect.height - 0.5
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        hero.style.setProperty('--mx', x.toFixed(3))
        hero.style.setProperty('--my', y.toFixed(3))
      })
    }

    hero.addEventListener('pointermove', onMove)
    return () => {
      hero.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(frame)
    }
  }, [])

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return undefined
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id)
        })
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: 0 }
    )
    SECTIONS.forEach(({ id }) => {
      const element = document.getElementById(id)
      if (element) observer.observe(element)
    })
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add(styles.in))
      return undefined
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add(styles.in)
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
    )
    document.querySelectorAll('[data-reveal]').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  const jumpTo = (id) => (event) => {
    event.preventDefault()
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <main className={`ink ${styles.page}`}>
      <InkRipple />

      {/* ================= 卷首 ================= */}
      <section className={styles.hero} id="overview" ref={heroRef}>
        <div className={styles.heroMedia} aria-hidden="true">
          <img src={heroImg} alt="" />
        </div>
        <div className={styles.heroVeil} aria-hidden="true" />

        <div className={styles.heroFx} aria-hidden="true">
          <span className={styles.rayA} />
          <span className={styles.rayB} />
          <span className={styles.mistA} />
          <span className={styles.mistB} />
          <div className={styles.dust}>
            {DUST.map((particle, index) => (
              <i
                key={index}
                style={{
                  left: particle.x,
                  top: particle.y,
                  width: particle.s,
                  height: particle.s,
                  animationDelay: particle.delay,
                  animationDuration: particle.dur,
                  '--dx': particle.dx,
                  '--dy': particle.dy
                }}
              />
            ))}
          </div>
        </div>

        <div className={styles.heroInner}>
          <div className={styles.heroText}>
            <span className={styles.eyebrow}>三亚紫金 · 跨境矿业合规</span>
            <div className={styles.titleWrap}>
              <h1 className={styles.title}>
                <em>全球矿业</em>
                <br />
                合规智能平台
              </h1>
              <span className={styles.titleSeal} aria-hidden="true">
                <b>紫</b>
                <b>金</b>
                <b>合</b>
                <b>规</b>
              </span>
            </div>
            <span className={styles.brushLine} aria-hidden="true" />
            <p className={styles.lede}>
              跨境矿场合规风控 · 实时情报分析。200 篇公开政策文本拆解到区域、业务阶段与风险等级，
              每条判断都保留发布机构、文号与原文链接。
            </p>
            <div className={styles.actions}>
              <Link to="/library" className={`${styles.cta} ${styles.ctaPrimary}`} data-ink data-burst>
                <span className={styles.bloom} aria-hidden="true" />
                <span className={styles.ctaText}>立即检索</span>
                <IconGlyph name="arrow-right" />
              </Link>
              <Link to="/analysis" className={`${styles.cta} ${styles.ctaGhost}`} data-ink data-burst>
                <span className={styles.ctaText}>查看数据看板</span>
                <em aria-hidden="true">DATA</em>
              </Link>
            </div>
            <div className={styles.heroMeta}>
              数据截至 {latestDocs[0]?.publishDate ?? '—'} · 覆盖 {metrics.sources} 类来源 · {metrics.highRatio}% 中高风险
            </div>
          </div>

          <nav className={styles.index} aria-label="页面章节">
            {SECTIONS.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                onClick={jumpTo(section.id)}
                data-ink
                className={activeSection === section.id ? styles.indexActive : ''}
              >
                <em>{section.label}</em>
                <span>{section.index}</span>
              </a>
            ))}
          </nav>
        </div>

        <div className={styles.strip}>
          <div className={styles.stripInner}>
            {[
              { value: metrics.total, suffix: '篇', label: '合规文献' },
              { value: metrics.keywords, suffix: '个', label: '核心关键词' },
              { value: metrics.high, suffix: '篇', label: '高风险条文' },
              { value: metrics.sources, suffix: '类', label: '信息来源' }
            ].map((item) => (
              <div className={styles.stat} key={item.label} data-ink>
                <span className={styles.statValue}>
                  {item.value}
                  <i>{item.suffix}</i>
                </span>
                <span className={styles.statLabel}>{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= 02 今日要点 ================= */}
      <section className={styles.section} id="points">
        <div className={styles.sectionInner}>
          <header className={styles.sectionHead} data-reveal>
            <div>
              <span className={styles.secIndex}>02 / KEY POINTS</span>
              <h2>今日要点</h2>
            </div>
            <Link to="/library" className={styles.more} data-ink>
              查看全部
              <IconGlyph name="arrow-right" />
            </Link>
          </header>

          <div className={styles.points}>
            {latestDocs.slice(0, 3).map((doc, index) => (
              <Link
                key={doc.id}
                to={`/library?search=${encodeURIComponent(doc.title)}`}
                className={styles.point}
                data-ink
                data-reveal
                style={{ transitionDelay: `${index * 60}ms` }}
              >
                <span className={styles.pointIndex}>0{index + 1}</span>
                <span className={styles.pointBody}>
                  <strong>{doc.title}</strong>
                  <span>
                    {doc.sourceName} · {doc.publishDate} · {doc.category}
                  </span>
                </span>
                <Badge tone={RISK_TONE[doc.riskLevel]}>{doc.riskLevel}风险</Badge>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ================= 03 区域 × 阶段 ================= */}
      <section className={styles.section} id="matrix">
        <div className={styles.sectionInner}>
          <header className={styles.sectionHead} data-reveal>
            <div>
              <span className={styles.secIndex}>03 / RISK MATRIX</span>
              <h2>区域 × 业务阶段</h2>
            </div>
            <span className={styles.headHint}>格内为文献数</span>
          </header>

          <div className={styles.matrix} data-reveal>
            <span />
            {STAGES.map((stage) => (
              <span key={stage} className={styles.mHead}>
                {stage}
              </span>
            ))}
            {REGIONS.map((region) => (
              <div key={region} className={styles.mRow}>
                <span className={styles.mLabel}>{region}</span>
                {STAGES.map((stage) => {
                  const count = matrix[region][stage]
                  return (
                    <Link
                      key={stage}
                      to={`/library?region=${encodeURIComponent(region)}&stage=${encodeURIComponent(stage)}`}
                      className={`${styles.cell} ${styles[cellLevel(count)]}`}
                      title={`${region} · ${stage}：${count} 篇`}
                      data-ink
                    >
                      {count || '—'}
                    </Link>
                  )
                })}
              </div>
            ))}
          </div>
          <p className={styles.matrixNote} data-reveal>
            色深与墨点密度表示文献密度；高风险聚集区域以朱砂标注，点击格内数字进入对应列表。
          </p>
        </div>
      </section>

      {/* ================= 04 最新归档 ================= */}
      <section className={styles.section} id="archive">
        <div className={styles.sectionInner}>
          <header className={styles.sectionHead} data-reveal>
            <div>
              <span className={styles.secIndex}>04 / ARCHIVE</span>
              <h2>最新归档</h2>
            </div>
            <Link to="/library" className={styles.more} data-ink>
              进入文献库
              <IconGlyph name="arrow-right" />
            </Link>
          </header>

          <div className={styles.rows}>
            {latestDocs.map((doc, index) => (
              <Link
                key={doc.id}
                to={`/library?search=${encodeURIComponent(doc.title)}`}
                className={styles.row}
                data-ink
                data-reveal
                style={{ transitionDelay: `${index * 40}ms` }}
              >
                <span className={styles.rowDate}>{doc.publishDate}</span>
                <span className={styles.rowBody}>
                  <strong>{doc.title}</strong>
                  <span>
                    {doc.sourceType} · {doc.region} · {doc.businessStage}
                  </span>
                </span>
                <span className={styles.rowSource}>{doc.sourceName}</span>
                <Badge tone={RISK_TONE[doc.riskLevel]}>{doc.riskLevel}</Badge>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <footer className={styles.foot}>
        <div className={styles.footInner}>
          <div className={styles.footBrand}>
            <span>三亚紫金矿业</span>
            <em>SANYA ZIJIN · COMPLIANCE INTELLIGENCE</em>
          </div>
          <div className={styles.footNote}>
            <span>数据来源：公开政策文本，共 {metrics.total} 条</span>
            <span>判定口径见「方法说明」</span>
          </div>
          <span className={styles.footSeal} aria-hidden="true">
            紫金
            <br />
            合规
          </span>
        </div>
      </footer>
    </main>
  )
}
