import docs from '../../data/complianceDocs.json'
import IconGlyph from '../library/IconGlyph.jsx'
import { SectionHeading } from '../ui/index.js'
import styles from './AboutHero.module.css'

const facts = [
  { label: '核心功能模块', value: '6' },
  { label: '合规文献', value: String(docs.length) },
  { label: '特征关键词', value: String(new Set(docs.flatMap((doc) => doc.keywords)).size) }
]

export default function AboutHero() {
  return (
    <div className={styles.aboutHero}>
      <SectionHeading eyebrow="PROJECT BACKGROUND" title="项目背景" />

      <div className={styles.heroGrid}>
        <div className={styles.narrative}>
          <p className={styles.lead}>
            本项目旨在构建一个基于自然语言处理技术的跨境矿业合规智能分析系统，通过对公开政策文本与企业信息的采集、清洗与分析，为矿业企业提供全方位的合规风险评估服务。
          </p>
          <blockquote className={styles.quote}>
            以公开政策文本与企业信息为基础，构建可持续更新的合规知识底座。
            <cite>平台建设定位</cite>
          </blockquote>
        </div>

        <aside className={styles.facts}>
          <div className={styles.factsHead}>
            <IconGlyph name="globe" className={styles.factsIcon} />
            <span className={styles.factsLabel}>PROJECT FACTS</span>
          </div>

          {facts.map((fact) => (
            <div key={fact.label} className={styles.factRow}>
              <span className={styles.factLabel}>{fact.label}</span>
              <span className={styles.factValue}>{fact.value}</span>
            </div>
          ))}

          <p className={styles.factsFoot}>海南 · 三亚 · 跨境矿业合规</p>
        </aside>
      </div>
    </div>
  )
}
