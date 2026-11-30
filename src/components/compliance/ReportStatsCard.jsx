import styles from './ReportStatsCard.module.css'

const statCards = [
  { key: 'all', label: '已生成报告', unit: '份', hint: '全部报告' },
  { key: 'pending', label: '待审核', unit: '份', hint: '等待合规审核' },
  { key: 'approved', label: '已通过', unit: '份', hint: '已完成审核' },
  { key: 'issues', label: '发现问题', unit: '个', hint: '累计合规问题' }
]

export default function ReportStatsCard({
  total = 0,
  pending = 0,
  approved = 0,
  issues = 0,
  selectedFilter = 'all',
  onSelect
}) {
  const values = { all: total, pending, approved, issues }

  return (
    <div className={styles.reportStatsGrid}>
      {statCards.map((card) => (
        <button
          key={card.key}
          type="button"
          aria-pressed={selectedFilter === card.key}
          className={[styles.statCard, selectedFilter === card.key && styles.active]
            .filter(Boolean)
            .join(' ')}
          onClick={() => onSelect && onSelect(card.key)}
        >
          <span className={styles.statLabel}>{card.label}</span>
          <span className={styles.statValue}>
            {values[card.key]}
            <em>{card.unit}</em>
          </span>
          <span className={styles.statHint}>{card.hint}</span>
        </button>
      ))}
    </div>
  )
}
