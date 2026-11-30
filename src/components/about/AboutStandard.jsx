import IconGlyph from '../library/IconGlyph.jsx'
import { SectionHeading } from '../ui/index.js'
import styles from './AboutStandard.module.css'

const steps = [
  {
    title: '数据来源采集',
    description: '从政府官网、行业报告、企业公告等多渠道采集公开合规文本资料',
    icon: 'download'
  },
  {
    title: '文本预处理',
    description: '对采集到的文本进行去噪、分词、实体识别等预处理操作',
    icon: 'file-text'
  },
  {
    title: '合规要素提取',
    description: '自动提取文本中的政策主题、关键词、风险等级等合规要素',
    icon: 'search'
  },
  {
    title: '数据标准化',
    description: '建立统一的数据格式和分类标准，确保数据的一致性',
    icon: 'database'
  }
]

export default function AboutStandard() {
  return (
    <div className={styles.aboutStandard}>
      <SectionHeading
        eyebrow="DATA PIPELINE"
        title="数据采集清洗标准"
        description="建立完善的数据采集与清洗流程，确保合规文献数据的准确性和可靠性"
      />

      <ol className={styles.standardTimeline}>
        {steps.map((step, index) => (
          <li key={step.title} className={styles.timelineItem}>
            <div className={styles.timelineTop}>
              <span className={styles.timelineIcon}>
                <IconGlyph name={step.icon} />
              </span>
              <span className={styles.stepNumber}>0{index + 1}</span>
            </div>
            <h3>{step.title}</h3>
            <p>{step.description}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}
