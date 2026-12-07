import IconGlyph from './IconGlyph.jsx'
import { Badge } from '../ui/index.js'
import styles from './LibraryCard.module.css'

const toneClassMap = {
  policy: styles.tonePolicy,
  news: styles.toneNews,
  corporate: styles.toneCorporate,
  global: styles.toneGlobal,
  data: styles.toneData,
  esg: styles.toneEsg,
}

const riskToneMap = {
  高: 'danger',
  中: 'warn',
  低: 'jade',
}

export default function LibraryCard({ doc, expanded = false, onToggleDetail, onDelete, deleting = false }) {
  return (
    <article
      className={[styles.documentCard, toneClassMap[doc.tone], expanded && styles.isExpanded]
        .filter(Boolean)
        .join(' ')}
    >
      <div className={styles.cardMain}>
        <div className={styles.documentMeta}>
          <span className={styles.typeBadge}>{doc.displayType}</span>
          <Badge tone={riskToneMap[doc.riskLevel]} className={styles.riskBadge}>
            {doc.riskLevel}风险
          </Badge>
        </div>

        <h2 className={styles.title}>{doc.title}</h2>

        <p className={styles.summary}>{doc.summary}</p>

        <div className={styles.keywordBlock}>
          <span className={styles.keywordLabel}>核心高频词</span>
          <div className={styles.tagRow}>
            {doc.tags.map((tag) => (
              <span key={tag}>#{tag}</span>
            ))}
          </div>
        </div>

        <footer className={styles.cardFooter}>
          <span className={styles.dateLine}>
            <IconGlyph name="clock" className={styles.iconGlyph} />
            {doc.dateLabel}
          </span>

          <button
            type="button"
            className={styles.detailToggle}
            aria-expanded={expanded}
            aria-controls={`card-detail-${doc.id}`}
            onClick={() => onToggleDetail(doc.id)}
          >
            {expanded ? '收起详情' : '查看详情'}
            <IconGlyph name="chevron-down" className={styles.toggleIcon} />
          </button>
        </footer>
      </div>

      <div
        id={`card-detail-${doc.id}`}
        className={[styles.detailWrap, expanded && styles.detailOpen].filter(Boolean).join(' ')}
        aria-hidden={!expanded}
      >
        <div className={styles.detailInner}>
          <div className={styles.detailPanel}>
            <div className={styles.detailSection}>
              <span>文本节选</span>
              <p>{doc.excerpt}</p>
            </div>
            <div className={styles.detailSection}>
              <span>合规分析</span>
              <p>{doc.analysis}</p>
            </div>
            <a className={styles.sourceLink} href={doc.sourceUrl} target="_blank" rel="noreferrer">
              {doc.sourceName}
              <IconGlyph name="external" />
            </a>

            <button
              type="button"
              className={styles.deleteBtn}
              onClick={() => onDelete?.(doc)}
              disabled={deleting}
            >
              <IconGlyph name="trash" className={styles.iconGlyph} />
              {deleting ? '删除中…' : '从数据库删除'}
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}
