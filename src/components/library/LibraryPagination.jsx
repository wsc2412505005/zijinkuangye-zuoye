import { useMemo } from 'react'
import IconGlyph from './IconGlyph.jsx'
import styles from './LibraryPagination.module.css'

export default function LibraryPagination({ currentPage, totalPages, onChange, className = '' }) {
  const visiblePages = useMemo(() => {
    const pages = []

    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i += 1) {
        pages.push(i)
      }
    } else if (currentPage <= 4) {
      pages.push(1, 2, 3, 4, 5, '...', totalPages)
    } else if (currentPage >= totalPages - 3) {
      pages.push(1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages)
    } else {
      pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages)
    }

    return pages
  }, [currentPage, totalPages])

  return (
    <div className={[styles.libraryPagination, className].filter(Boolean).join(' ')}>
      <span className={styles.pageInfo}>
        第 <strong>{currentPage}</strong> / {totalPages} 页
      </span>

      <div className={styles.controls}>
        <button
          type="button"
          className={[styles.paginationBtn, 'pagination-prev'].join(' ')}
          disabled={currentPage <= 1}
          aria-label="上一页"
          onClick={() => onChange(currentPage - 1)}
        >
          <IconGlyph name="chevron-left" />
        </button>

        <div className={styles.paginationNumbers}>
          {visiblePages.map((page, index) => (
            <button
              key={`${page}-${index}`}
              type="button"
              className={[
                styles.pageBtn,
                page === currentPage && styles.active,
                page === '...' && styles.ellipsis,
              ]
                .filter(Boolean)
                .join(' ')}
              aria-current={page === currentPage ? 'page' : undefined}
              onClick={() => {
                if (page !== '...') onChange(page)
              }}
            >
              {page}
            </button>
          ))}
        </div>

        <button
          type="button"
          className={[styles.paginationBtn, 'pagination-next'].join(' ')}
          disabled={currentPage >= totalPages}
          aria-label="下一页"
          onClick={() => onChange(currentPage + 1)}
        >
          <IconGlyph name="chevron-right" />
        </button>
      </div>
    </div>
  )
}
