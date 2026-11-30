import docs from '../../data/complianceDocs.json'
import IconGlyph from '../library/IconGlyph.jsx'
import { SectionHeading } from '../ui/index.js'
import styles from './AboutStack.module.css'

const layers = [
  { label: '展示层', items: ['React 19', 'CSS Modules', 'ECharts'] },
  { label: '应用层', items: ['React Router', 'Zustand', 'Vite'] },
  { label: '数据层', items: ['文档数据库', '全文检索', '知识图谱'] },
  { label: '服务层', items: ['NLP分析', '实体识别', '风险评估'] }
]

const groups = [
  {
    key: 'frontend',
    title: '前端',
    subtitle: '展示层 · 交互体验',
    icon: 'gauge',
    items: [
      { name: 'Vue 3', description: '渐进式JavaScript框架', icon: 'activity' },
      { name: 'Vue Router', description: '官方路由管理器', icon: 'link' },
      { name: 'Pinia', description: '状态管理库', icon: 'database' },
      { name: 'Vite', description: '下一代前端构建工具', icon: 'trending-up' },
      { name: 'Element Plus', description: '桌面端UI组件', icon: 'gauge' },
      { name: 'Vant', description: '移动端UI组件', icon: 'circle' },
      { name: 'Swiper', description: '轮播组件', icon: 'circle-dot' }
    ]
  },
  {
    key: 'data',
    title: '数据',
    subtitle: '服务端 · 存储与安全',
    icon: 'database',
    items: [
      { name: 'Node.js', description: '服务端运行时', icon: 'globe' },
      { name: 'Express', description: 'Web应用框架', icon: 'link' },
      { name: 'Socket.io', description: '实时通信', icon: 'activity' },
      { name: 'PostgreSQL', description: '关系型数据库', icon: 'database' },
      { name: 'MongoDB', description: '文档数据库', icon: 'file' },
      { name: 'Redis', description: '缓存数据库', icon: 'clock' },
      { name: 'JWT', description: '身份认证', icon: 'shield' },
      { name: 'RBAC', description: '权限管理', icon: 'users' },
      { name: 'HTTPS', description: '安全传输', icon: 'check' }
    ]
  },
  {
    key: 'analysis',
    title: '分析',
    subtitle: 'NLP · 可视化',
    icon: 'radar',
    items: [
      { name: 'ECharts', description: '数据可视化图表库', icon: 'bar-chart-2' },
      { name: '文本分析', description: '合规文本主题识别', icon: 'file-text' },
      { name: '实体识别', description: '机构、法规与主体抽取', icon: 'user' },
      { name: '风险评估', description: '风险等级自动判定', icon: 'alert-triangle' },
      { name: '智能搜索', description: '全文检索与语义匹配', icon: 'search' },
      { name: '合规检测', description: '条款匹配与缺口检查', icon: 'check' },
      { name: '知识图谱', description: '政策与企业关联网络', icon: 'radar' }
    ]
  }
]

const metrics = [
  { value: String(docs.length), label: '合规文献' },
  { value: String(new Set(docs.flatMap((doc) => doc.keywords)).size), label: '核心关键词' },
  { value: '4', label: '来源维度' },
  { value: '99%', label: '政策覆盖率' }
]

export default function AboutStack() {
  return (
    <div className={styles.aboutStack}>
      <SectionHeading
        eyebrow="TECHNOLOGY"
        title="技术架构"
        description="采用现代前端技术栈，构建高性能、可扩展的合规分析平台"
      />

      <div className={styles.layerStrip}>
        {layers.map((layer, index) => (
          <div key={layer.label} className={styles.layer}>
            <span className={styles.layerIndex}>0{index + 1}</span>
            <h4>{layer.label}</h4>
            <div className={styles.layerItems}>
              {layer.items.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className={styles.groups}>
        {groups.map((group) => (
          <article key={group.key} className={styles.groupCard}>
            <header className={styles.groupHead}>
              <span className={styles.groupIcon}>
                <IconGlyph name={group.icon} />
              </span>
              <div>
                <h3>{group.title}</h3>
                <span className={styles.groupSub}>{group.subtitle}</span>
              </div>
              <span className={styles.groupCount}>{group.items.length} 项</span>
            </header>

            <ul className={styles.itemList}>
              {group.items.map((item) => (
                <li key={item.name} className={styles.item}>
                  <IconGlyph name={item.icon} className={styles.itemIcon} />
                  <div>
                    <span className={styles.itemName}>{item.name}</span>
                    <span className={styles.itemDesc}>{item.description}</span>
                  </div>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      <div className={styles.metrics}>
        {metrics.map((metric) => (
          <div key={metric.label} className={styles.metric}>
            <span className={styles.metricValue}>{metric.value}</span>
            <span className={styles.metricLabel}>{metric.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
