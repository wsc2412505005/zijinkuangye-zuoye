import { Badge, Button, Modal } from '../ui/index.js'
import styles from './ViewReportModal.module.css'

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

const TYPE_TONE = {
  'compliance-check': 'gold',
  'policy-impact': 'neutral',
  'risk-assessment': 'warn',
  'quarterly-summary': 'jade'
}

const STATUS_TONE = {
  pending: 'warn',
  approved: 'jade',
  rejected: 'danger'
}

const getTypeLabel = (type) => TYPE_LABELS[type] || type
const getStatusLabel = (status) => STATUS_LABELS[status] || status

export default function ViewReportModal({ show = false, report = null, onClose }) {
  const stats = [
    { value: report?.pages, label: '页' },
    { value: report?.issues, label: '问题' },
    { value: report?.risks, label: '风险' },
    { value: report?.recommendations, label: '建议' }
  ]

  return (
    <Modal
      open={show}
      onClose={onClose}
      title={report?.title}
      subtitle="合规报告详情"
      footer={
        <Button variant="subtle" onClick={() => onClose && onClose()}>
          关闭
        </Button>
      }
    >
      <div className={styles.modalBody}>
        <div className={styles.reportDetailMeta}>
          <Badge tone={TYPE_TONE[report?.type] || 'neutral'}>{getTypeLabel(report?.type)}</Badge>
          <Badge tone={STATUS_TONE[report?.status] || 'neutral'} dot>
            {getStatusLabel(report?.status)}
          </Badge>
        </div>

        <p className={styles.reportDetailSummary}>{report?.summary}</p>

        <div className={styles.reportDetailStats}>
          {stats.map((item) => (
            <div key={item.label} className={styles.detailStat}>
              <strong>{item.value}</strong>
              <span>{item.label}</span>
            </div>
          ))}
        </div>

        <div className={styles.reportDetailMetaRow}>
          <div className={styles.metaRowItem}>
            <span className={styles.metaRowLabel}>📅 日期</span>
            <span className={styles.metaRowValue}>{report?.date}</span>
          </div>
          <div className={styles.metaRowItem}>
            <span className={styles.metaRowLabel}>👤 作者</span>
            <span className={styles.metaRowValue}>{report?.author}</span>
          </div>
        </div>
      </div>
    </Modal>
  )
}
