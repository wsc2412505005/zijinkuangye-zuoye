import IconGlyph from './IconGlyph.jsx'
import styles from './LibraryToolbar.module.css'

export default function LibraryToolbar({
  total,
  filteredTotal,
  activeLabel,
  sortOrder,
  dataSource = 'bundled',
  onReset,
  onToggleSort,
  onCreate,
}) {
  return (
    <div className={styles.toolbar}>
      <span className={styles.resultCount}>
        <strong>{filteredTotal}</strong>
        <span>/ {total} 篇</span>
      </span>

      <span
        className={[styles.sourceBadge, dataSource === 'api' ? styles.sourceApi : styles.sourceBundled]
          .filter(Boolean)
          .join(' ')}
        title={dataSource === 'api' ? '列表数据来自 Node.js 后端接口' : '后端接口不可用，当前展示内置快照'}
      >
        {dataSource === 'api' ? 'API 数据' : '内置快照'}
      </span>

      <span className={styles.activeFilter}>{activeLabel}</span>

      <button type="button" className={styles.createBtn} onClick={onCreate}>
        <IconGlyph name="plus" className={styles.iconGlyph} />
        <span>新增文献</span>
      </button>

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
