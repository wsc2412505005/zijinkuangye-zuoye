import { useEffect, useRef, useState } from 'react'
import docs from '../data/complianceDocs.json'
import LibraryFooter from '../components/library/LibraryFooter.jsx'
import IconGlyph from '../components/library/IconGlyph.jsx'
import { Button, PageHero, SectionHeading } from '../components/ui/index.js'
import AboutHero from '../components/about/AboutHero.jsx'
import AboutDimensions from '../components/about/AboutDimensions.jsx'
import AboutStandard from '../components/about/AboutStandard.jsx'
import AboutStack from '../components/about/AboutStack.jsx'
import AboutMap from '../components/about/AboutMap.jsx'
import styles from './About.module.css'

const navItems = [
  { id: 'about-hero', label: '项目概述' },
  { id: 'about-dimensions', label: '分析维度' },
  { id: 'about-standard', label: '合规标准' },
  { id: 'about-stack', label: '技术栈' },
  { id: 'about-team', label: '团队与分工' },
  { id: 'about-map', label: '业务版图' }
]

const TEAM = [
  {
    role: '合规研究',
    count: '2 人',
    icon: 'shield',
    desc: '梳理自贸港政策、跨境投资与环保法规，定义合规分类体系与风险口径。'
  },
  {
    role: '数据工程',
    count: '2 人',
    icon: 'database',
    desc: '负责公开文本采集、清洗与结构化入库，维护合规文献库的数据质量。'
  },
  {
    role: '前端体验',
    count: '1 人',
    icon: 'gauge',
    desc: '构建检索、可视化与报告中心界面，保证信息层级与交互一致性。'
  },
  {
    role: '算法分析',
    count: '1 人',
    icon: 'activity',
    desc: '实现关键词抽取、实体识别与风险分级，为合规洞察提供模型支撑。'
  },
  {
    role: '可视化设计',
    count: '1 人',
    icon: 'bar-chart-2',
    desc: '设计主题、风险与地域的图表表达，让合规态势可读、可解释。'
  },
  {
    role: '项目管理',
    count: '1 人',
    icon: 'users',
    desc: '统筹迭代节奏、验收标准与文档沉淀，连接合规研究与工程实现。'
  }
]

export default function About() {
  const pageRef = useRef(null)
  const [activeSection, setActiveSection] = useState('about-hero')

  const scrollToSection = (id) => {
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  useEffect(() => {
    const page = pageRef.current
    if (!page) return undefined

    let revealObserver
    let navObserver

    const targets = Array.from(page.querySelectorAll('[data-reveal]'))
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const canObserve = 'IntersectionObserver' in window

    if (reduceMotion || !canObserve) {
      targets.forEach((el) => el.classList.add('is-visible'))
    } else {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible')
              revealObserver?.unobserve(entry.target)
            }
          })
        },
        {
          threshold: 0.08,
          rootMargin: '0px 0px -8% 0px'
        }
      )

      targets.forEach((el) => {
        el.classList.add('motion-reveal')
        revealObserver.observe(el)
      })
    }

    if (canObserve) {
      navObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveSection(entry.target.id)
            }
          })
        },
        {
          threshold: 0,
          rootMargin: '-42% 0px -50% 0px'
        }
      )

      page.querySelectorAll('[data-about-section]').forEach((el) => navObserver.observe(el))
    }

    return () => {
      revealObserver?.disconnect()
      navObserver?.disconnect()
    }
  }, [])

  return (
    <main ref={pageRef} className={styles.page}>
      <PageHero
        eyebrow="ABOUT THE PLATFORM"
        title="项目介绍"
        description="深入了解三亚紫金矿业文本分析平台的核心能力与技术架构"
        meta={[
          { label: '建设周期', value: '2025 — 2026' },
          { label: '数据规模', value: `${docs.length} 篇 · ${new Set(docs.flatMap((doc) => doc.keywords)).size} 关键词` },
          { label: '参与成员', value: '8 人' }
        ]}
      />

      <nav className={styles.chapterNav} aria-label="页面章节">
        <div className={`container ${styles.chapterInner}`}>
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={[styles.chapterBtn, activeSection === item.id && styles.active]
                .filter(Boolean)
                .join(' ')}
              onClick={() => scrollToSection(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </nav>

      <section id="about-hero" data-about-section data-reveal className={styles.section}>
        <div className="container">
          <AboutHero />
        </div>
      </section>

      <section id="about-dimensions" data-about-section data-reveal className={styles.section}>
        <div className="container">
          <AboutDimensions />
        </div>
      </section>

      <section id="about-standard" data-about-section data-reveal className={styles.section}>
        <div className="container">
          <AboutStandard />
        </div>
      </section>

      <section id="about-stack" data-about-section data-reveal className={styles.section}>
        <div className="container">
          <AboutStack />
        </div>
      </section>

      <section id="about-team" data-about-section data-reveal className={styles.section}>
        <div className="container">
          <SectionHeading
            eyebrow="TEAM & ROLES"
            title="团队与分工"
            description="六个职能角色协作，完成从公开文本采集到合规洞察输出的完整链路。"
          />

          <div className={styles.teamGrid}>
            {TEAM.map((member, index) => (
              <article key={member.role} className={styles.teamCard}>
                <div className={styles.teamHead}>
                  <span className={styles.teamIcon}>
                    <IconGlyph name={member.icon} />
                  </span>
                  <span className={styles.teamIndex}>0{index + 1}</span>
                </div>
                <h3>{member.role}</h3>
                <span className={styles.teamCount}>{member.count}</span>
                <p>{member.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="about-map" data-about-section data-reveal className={styles.section}>
        <div className="container">
          <AboutMap />
        </div>
      </section>

      <section className={styles.ctaSection} data-reveal>
        <div className="container">
          <div className={styles.cta}>
            <div className={styles.ctaGlow} aria-hidden="true" />
            <div className={styles.ctaText}>
              <span className="eyebrow">START EXPLORING</span>
              <h2>从一篇政策文本开始，理解合规的全貌。</h2>
              <p>合规文本库收录平台全部结构化文献，支持按来源、风险等级与主题筛选。</p>
            </div>
            <div className={styles.ctaActions}>
              <Button to="/library" size="lg" icon={<IconGlyph name="book-open" />}>
                进入合规文本库
              </Button>
              <Button to="/compliance-report" size="lg" variant="outline">
                查看合规报告
              </Button>
            </div>
          </div>
        </div>
      </section>

      <LibraryFooter />
    </main>
  )
}
