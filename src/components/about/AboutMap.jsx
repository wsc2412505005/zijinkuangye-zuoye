import { SectionHeading } from '../ui/index.js'
import styles from './AboutMap.module.css'

const regions = [
  { name: '全国', icon: '🇨🇳', count: '25', desc: '国内矿业基地' },
  { name: '东南亚', icon: '🌏', count: '6', desc: '东盟市场' },
  { name: '欧洲', icon: '🇪🇺', count: '4', desc: '技术合作' },
  { name: '南美', icon: '🇧🇷', count: '3', desc: '资源开发' },
  { name: '非洲', icon: '🇿🇦', count: '5', desc: '矿产勘探' }
]

const sectors = [
  { name: '矿产开发', icon: '⛏️', value: '12' },
  { name: '贸易物流', icon: '🚢', value: '8' },
  { name: '技术合作', icon: '🔬', value: '6' },
  { name: '资源勘探', icon: '🔍', value: '5' },
  { name: '投资运营', icon: '💰', value: '7' }
]

const stats = [
  { icon: '🌍', value: '51', label: '全球项目' },
  { icon: '📍', value: '6', label: '覆盖地区' },
  { icon: '📊', value: '5', label: '业务板块' },
  { icon: '📈', value: '120%', label: '年增长率' }
]

export default function AboutMap() {
  return (
    <div className={styles.aboutMap}>
      <SectionHeading
        eyebrow="GLOBAL FOOTPRINT"
        title="业务版图"
        description="海南紫金矿业在全球的业务布局与战略规划"
      />

      <div className={styles.mapPanel}>
        <div className={styles.coreCard}>
          <span className={styles.coreIcon} aria-hidden="true">
            🏭
          </span>
          <div className={styles.coreInfo}>
            <span className={styles.coreTitle}>海南自贸港</span>
            <span className={styles.coreDesc}>区域总部 · 核心基地</span>
          </div>
          <div className={styles.coreCount}>
            <strong>8</strong>
            <span>重点项目</span>
          </div>
        </div>

        <div className={styles.statGrid}>
          {stats.map((stat) => (
            <div key={stat.label} className={styles.statItem}>
              <span className={styles.statIcon} aria-hidden="true">
                {stat.icon}
              </span>
              <span className={styles.statValue}>{stat.value}</span>
              <span className={styles.statLabel}>{stat.label}</span>
            </div>
          ))}
        </div>

        <ul className={styles.regionList}>
          {regions.map((region) => (
            <li key={region.name} className={styles.regionItem}>
              <span className={styles.regionFlag} aria-hidden="true">
                {region.icon}
              </span>
              <span className={styles.regionName}>{region.name}</span>
              <span className={styles.regionDesc}>{region.desc}</span>
              <span className={styles.regionCount}>{region.count}</span>
            </li>
          ))}
        </ul>

        <div className={styles.sectorBox}>
          <h4>业务板块</h4>
          <div className={styles.sectorList}>
            {sectors.map((sector) => (
              <span key={sector.name} className={styles.sectorItem}>
                <span aria-hidden="true">{sector.icon}</span>
                {sector.name}
                <em>{sector.value}</em>
              </span>
            ))}
          </div>
        </div>

        <div className={styles.legendBox}>
          <h4>图例</h4>
          <div className={styles.legendRow}>
            <span className={[styles.dot, styles.primary].join(' ')} />
            核心区域
          </div>
          <div className={styles.legendRow}>
            <span className={[styles.dot, styles.secondary].join(' ')} />
            海外区域
          </div>
        </div>
      </div>
    </div>
  )
}
