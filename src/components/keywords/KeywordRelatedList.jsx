import { Link } from 'react-router-dom'
import IconGlyph from '../library/IconGlyph.jsx'
import { Badge, EmptyState } from '../ui/index.js'
import styles from './KeywordRelatedList.module.css'

const RISK_TONE = {
  高: 'danger',
  中: 'warn',
  低: 'jade'
}

export default function KeywordRelatedList({ keyword = '', docs = [], className = '' }) {
  return (
    <section className={[styles.list, className].filter(Boolean).join(' ')}>
      {docs.length ? (
        <div className={styles.rows}>
          {docs.map((doc) => {
            const target = `/library?search=${encodeURIComponent(doc.title)}`
            return (
              <article key={doc.id} className={styles.row}>
                <span className={styles.source}>{doc.sourceType}</span>

                <div className={styles.body}>
                  <h4 className={styles.title}>{doc.title}</h4>
                  <p className={styles.summary}>{doc.summary}</p>
                </div>

                <Badge tone={RISK_TONE[doc.riskLevel] || 'neutral'} className={styles.risk}>
                  {doc.riskLevel}风险
                </Badge>

                <span className={styles.date}>{doc.publishDate}</span>

                <a
                  className={styles.ext}
                  href={doc.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`查看原文：${doc.title}`}
                >
                  <IconGlyph name="external" />
                </a>

                <Link
                  to={target}
                  className={styles.overlay}
                  aria-label={`在文本库检索「${keyword || doc.title}」相关文献`}
                />
              </article>
            )
          })}
        </div>
      ) : (
        <div className={styles.emptyWrap}>
          <EmptyState
            icon={<IconGlyph name="search" />}
            title="暂无关联文献"
            description="请选择一个关键词查看关联文献。"
          />
        </div>
      )}
    </section>
  )
}
