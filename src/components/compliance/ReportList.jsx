import { Badge, Button, EmptyState } from '../ui/index.js'
import IconGlyph from '../library/IconGlyph.jsx'
import styles from './ReportList.module.css'

const TYPE_LABELS = {
  'compliance-check': '合规检查',
  'policy-impact': '政策分析',
  'risk-assessment': '风险评估',
  'quarterly-summary': '季度总结'
}

const STATUS_LABELS = {
  pending: '待审核',
  approved: '已通过',
  rejected: '已驳回'
}

const STATUS_TONE = {
  pending: 'warn',
  approved: 'jade',
  rejected: 'danger'
}

const TYPE_CLASS_MAP = {
  'compliance-check': styles.typeCompliance,
  'policy-impact': styles.typePolicy,
  'risk-assessment': styles.typeRisk,
  'quarterly-summary': styles.typeQuarterly
}

const getTypeLabel = (type) => TYPE_LABELS[type] || type
const getStatusLabel = (status) => STATUS_LABELS[status] || status

export default function ReportList({
  reports = [],
  sortBy = 'date',
  onSortByChange,
  onView,
  onDownload,
  onShare
}) {
  return (
    <section className={styles.reportListSection}>
      <div className={styles.sectionHeader}>
        <div className={styles.sectionTitle}>
          <h2>报告列表</h2>
          <span className={styles.count}>共 {reports.length} 份</span>
        </div>
        <label className={styles.sortWrap}>
          <span className="sr-only">排序方式</span>
          <select
            value={sortBy}
            onChange={(event) => onSortByChange && onSortByChange(event.target.value)}
            className={styles.sortSelect}
          >
            <option value="date">按时间排序</option>
            <option value="status">按状态排序</option>
            <option value="type">按类型排序</option>
          </select>
          <IconGlyph name="chevron-down" className={styles.sortIcon} />
        </label>
      </div>

      {reports.length > 0 ? (
        <div className={styles.reportList}>
          {reports.map((report) => (
            <article
              key={report.id}
              className={[styles.reportCard, styles[report.status]].filter(Boolean).join(' ')}
            >
              <div className={styles.reportBody}>
                <div className={styles.topLine}>
                  <span
                    className={[styles.reportTypeBadge, TYPE_CLASS_MAP[report.type]]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    <span className={styles.typeBar} />
                    {getTypeLabel(report.type)}
                  </span>
                  <Badge tone={STATUS_TONE[report.status] || 'neutral'} dot>
                    {getStatusLabel(report.status)}
                  </Badge>
                  <span className={styles.reportDate}>{report.date}</span>
                </div>

                <h3 className={styles.reportTitle}>{report.title}</h3>
                <p className={styles.reportSummary}>{report.summary}</p>

                <div className={styles.reportMeta}>
                  <span className={styles.metaItem}>
                    <IconGlyph name="user" className={styles.metaIcon} />
                    {report.author}
                  </span>
                  <span className={styles.metaItem}>
                    <IconGlyph name="file-text" className={styles.metaIcon} />
                    {report.pages} 页
                  </span>
                </div>

                <div className={styles.reportFindings}>
                  {report.issues > 0 && (
                    <span className={styles.findingItem}>
                      <span className={[styles.findingDot, styles.issue].join(' ')} />
                      {report.issues} 个合规问题
                    </span>
                  )}
                  {report.risks > 0 && (
                    <span className={styles.findingItem}>
                      <span className={[styles.findingDot, styles.risk].join(' ')} />
                      {report.risks} 个风险项
                    </span>
                  )}
                  {report.recommendations > 0 && (
                    <span className={styles.findingItem}>
                      <span className={[styles.findingDot, styles.recommendation].join(' ')} />
                      {report.recommendations} 条建议
                    </span>
                  )}
                </div>
              </div>

              <div className={styles.reportActions}>
                <Button
                  size="sm"
                  className={styles.actionBtn}
                  onClick={() => onView && onView(report)}
                >
                  查看详情
                </Button>
                <Button
                  size="sm"
                  variant="subtle"
                  className={styles.actionBtn}
                  onClick={() => onDownload && onDownload(report)}
                >
                  下载PDF
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className={styles.actionBtn}
                  onClick={() => onShare && onShare(report)}
                >
                  分享
                </Button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className={styles.emptyState}>
          <EmptyState
            icon="◇"
            title="暂无报告数据"
            description="当前筛选条件下没有匹配的报告，试试切换类型或重新生成。"
          />
        </div>
      )}
    </section>
  )
}
