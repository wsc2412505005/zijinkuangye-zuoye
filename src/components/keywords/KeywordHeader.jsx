import IconGlyph from '../library/IconGlyph.jsx'
import styles from './KeywordHeader.module.css'

export default function KeywordHeader({ totalKeywords, avgKeywords, topKeywords }) {
  return (
    <header className={styles.keywordHeader}>
      <div className={styles.headerStats}>
        <div className={styles.statItem}>
          <div className={styles.statIcon}>
            <IconGlyph name="book-open" />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>特征词总数</span>
            <strong className={styles.statValue}>{totalKeywords}</strong>
          </div>
        </div>

        <div className={styles.statDivider}></div>

        <div className={styles.statItem}>
          <div className={styles.statIcon}>
            <IconGlyph name="bar-chart-2" />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>平均每篇文献关键词</span>
            <strong className={styles.statValue}>{avgKeywords}</strong>
          </div>
        </div>

        <div className={styles.statDivider}></div>

        <div className={styles.statItem}>
          <div className={styles.statIcon}>
            <IconGlyph name="trending-up" />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>最高频词</span>
            <strong className={styles.statValue}>
              {topKeywords.map((kw, index) => (
                <span key={kw.name}>
                  {kw.name}
                  {index < topKeywords.length - 1 && <span>, </span>}
                </span>
              ))}
            </strong>
          </div>
        </div>
      </div>
    </header>
  )
}
