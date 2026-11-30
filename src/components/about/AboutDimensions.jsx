import IconGlyph from '../library/IconGlyph.jsx'
import { SectionHeading } from '../ui/index.js'
import styles from './AboutDimensions.module.css'

const dimensions = [
  {
    name: '自贸港政策',
    description: '海南自贸港相关政策法规，包括税收优惠、资金流动便利等',
    icon: 'shield',
    tags: ['税收', '资金', '贸易']
  },
  {
    name: '数据合规',
    description: '数据跨境流动、个人信息保护等数据安全合规要求',
    icon: 'database',
    tags: ['数据', '隐私', '安全']
  },
  {
    name: 'ESG合规',
    description: '环境、社会和治理方面的合规要求与披露标准',
    icon: 'activity',
    tags: ['环境', '社会责任', '治理']
  },
  {
    name: '跨境投资',
    description: '海外投资设立、资金结算、总部布局等跨境业务合规',
    icon: 'globe',
    tags: ['投资', '结算', '总部']
  },
  {
    name: '供应链合规',
    description: '供应链管理、进出口贸易、海关合规等要求',
    icon: 'link',
    tags: ['供应链', '海关', '进出口']
  },
  {
    name: '外汇合规',
    description: '跨境资金流动、外汇管理、汇率风险等合规要求',
    icon: 'trending-up',
    tags: ['外汇', '资金', '汇率']
  },
  {
    name: '环保合规',
    description: '环境保护、碳排放、绿色发展等合规要求',
    icon: 'star',
    tags: ['环保', '碳', '绿色']
  },
  {
    name: '税务合规',
    description: '企业所得税、关税、税收优惠等税务合规',
    icon: 'bar-chart-2',
    tags: ['税收', '关税', '优惠']
  }
]

export default function AboutDimensions() {
  return (
    <div className={styles.dimensions}>
      <SectionHeading
        eyebrow="COMPLIANCE TAXONOMY"
        title="合规分类体系"
        description="建立多层次的合规分类体系，覆盖跨境矿业运营的主要合规领域"
      />

      <div className={styles.dimensionsGrid}>
        {dimensions.map((dimension) => (
          <article key={dimension.name} className={styles.dimensionCard}>
            <div className={styles.dimensionHead}>
              <span className={styles.dimensionIcon}>
                <IconGlyph name={dimension.icon} />
              </span>
              <h3>{dimension.name}</h3>
            </div>
            <p className={styles.dimensionDesc}>{dimension.description}</p>
            <div className={styles.dimensionTags}>
              {dimension.tags.map((tag) => (
                <span key={tag} className={styles.tag}>
                  {tag}
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
