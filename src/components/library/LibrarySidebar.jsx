import IconGlyph from './IconGlyph.jsx'
import styles from './LibrarySidebar.module.css'

const riskDotClass = {
  高: styles.riskHigh,
  中: styles.riskMedium,
  低: styles.riskLow,
}

function FilterOption({ label, count, active, dotClassName, onSelect }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={[styles.option, active && styles.optionActive].filter(Boolean).join(' ')}
      onClick={onSelect}
    >
      <span className={[styles.optionDot, dotClassName].filter(Boolean).join(' ')} />
      <span className={styles.optionLabel}>{label}</span>
      <span className={styles.optionCount}>{count}</span>
    </button>
  )
}

export default function LibrarySidebar({
  categories,
  sources,
  risks,
  activeCategory = 'all',
  activeSource = 'all',
  activeRisk = 'all',
  insight,
  onSelectCategory,
  onSelectSource,
  onSelectRisk,
  onReset,
}) {
  return (
    <aside className={styles.sidebar}>
      <header className={styles.sidebarHead}>
        <div className={styles.headText}>
          <span className={styles.eyebrow}>FILTER</span>
          <h2 className={styles.title}>合规文献分类</h2>
        </div>
        <div className={styles.totalBadge}>
          <span className={styles.totalLabel}>文献总数</span>
          <span className={styles.totalValue}>{insight.total}</span>
        </div>
      </header>

      <button type="button" className={styles.resetBtn} onClick={onReset}>
        <IconGlyph name="refresh-cw" />
        重置筛选
      </button>

      <section className={styles.group}>
        <h3 className={styles.groupTitle}>来源类型</h3>
        <div className={styles.optionList}>
          {sources.map((source) => (
            <FilterOption
              key={source.key}
              label={source.label}
              count={source.count}
              active={activeSource === source.key}
              onSelect={() => onSelectSource(source.key)}
            />
          ))}
        </div>
      </section>

      <section className={styles.group}>
        <h3 className={styles.groupTitle}>风险等级</h3>
        <div className={styles.optionList}>
          {risks.map((risk) => (
            <FilterOption
              key={risk.key}
              label={risk.label}
              count={risk.count}
              active={activeRisk === risk.key}
              dotClassName={riskDotClass[risk.key]}
              onSelect={() => onSelectRisk(risk.key)}
            />
          ))}
        </div>
      </section>

      <section className={styles.group}>
        <h3 className={styles.groupTitle}>主题分类</h3>
        <div className={styles.optionList}>
          {categories.map((category) => (
            <FilterOption
              key={category.key}
              label={category.label}
              count={category.count}
              active={activeCategory === category.key}
              onSelect={() => onSelectCategory(category.key)}
            />
          ))}
        </div>
      </section>

      <div className={styles.insights}>
        <div className={styles.insightItem}>
          <IconGlyph name="database" className={styles.iconGlyph} />
          <div>
            <span className={styles.insightDesc}>来源维度</span>
            <span className={styles.insightValue}>{insight.sourceTypes} 种</span>
          </div>
        </div>
        <div className={[styles.insightItem, styles.insightWarning].join(' ')}>
          <IconGlyph name="alert-triangle" className={styles.iconGlyph} />
          <div>
            <span className={styles.insightDesc}>高风险警示</span>
            <span className={styles.insightValue}>{insight.highRisk} 篇</span>
          </div>
        </div>
      </div>
    </aside>
  )
}
