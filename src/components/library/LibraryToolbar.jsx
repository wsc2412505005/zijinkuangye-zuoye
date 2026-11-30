import IconGlyph from './IconGlyph.jsx'
import styles from './LibraryToolbar.module.css'

export default function LibraryToolbar({ total, filteredTotal, activeLabel, sortOrder, onReset, onToggleSort }) {
  return (
    <div className={styles.toolbar}>
      <span className={styles.resultCount}>
        <strong>{filteredTotal}</strong>
        <span>/ {total} 篇</span>
      </span>

      <span className={styles.activeFilter}>{activeLabel}</span>

      <div className={styles.sortWrap}>
        <IconGlyph
          name={sortOrder === 'desc' ? 'arrow-down' : 'arrow-up'}
          className={styles.sortIcon}
        />
        <select className={styles.sortSelect} value={sortOrder} onChange={onToggleSort} aria-label="排序方式">
          <option value="desc">最新优先</option>
          <option value="asc">最早优先</option>
        </select>
        <IconGlyph name="chevron-down" className={styles.sortCaret} />
      </div>

      <button type="button" className={styles.resetBtn} onClick={onReset}>
        <IconGlyph name="refresh-cw" className={styles.iconGlyph} />
        <span>重置筛选</span>
      </button>
    </div>
  )
}
