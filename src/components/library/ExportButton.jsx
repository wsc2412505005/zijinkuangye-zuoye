import { useEffect, useMemo, useRef, useState } from 'react'
import docs from '../../data/complianceDocs.json'
import { useNotificationStore } from '../../stores/notification'
import styles from './ExportButton.module.css'

const TRANSITION_DURATION = 300
const SUCCESS_DURATION = 3000

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

function exportCSV(data) {
  const headers = Object.keys(data[0] || {})
  const csvContent = [
    headers.join(','),
    ...data.map((row) => headers.map((h) => `"${row[h] || ''}"`).join(',')),
  ].join('\n')

  const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8' })
  downloadBlob(blob, '合规文档数据.csv')
}

function exportExcel(data) {
  exportCSV(data)
}

function exportPDF(data) {
  const content = data
    .map(
      (row) =>
        `标题: ${row['标题']}\n风险等级: ${row['风险等级']}\n来源: ${row['来源类型']}\n摘要: ${row['摘要']}\n\n`,
    )
    .join('\n')

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  downloadBlob(blob, '合规分析报告.txt')
}

export default function ExportButton() {
  const [showPanel, setShowPanel] = useState(false)
  const [panelAnim, setPanelAnim] = useState('')
  const [exportType, setExportType] = useState('documents')
  const [exportFormat, setExportFormat] = useState('excel')
  const [timeRange, setTimeRange] = useState('all')
  const [riskFilter, setRiskFilter] = useState(['高', '中', '低'])
  const [isExporting, setIsExporting] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const [successAnim, setSuccessAnim] = useState('')

  const panelTimer = useRef(null)
  const exportTimer = useRef(null)
  const successEnterTimer = useRef(null)
  const successHideTimer = useRef(null)

  useEffect(
    () => () => {
      clearTimeout(panelTimer.current)
      clearTimeout(exportTimer.current)
      clearTimeout(successEnterTimer.current)
      clearTimeout(successHideTimer.current)
    },
    [],
  )

  const filteredDocs = useMemo(
    () => docs.filter((doc) => riskFilter.includes(doc.riskLevel)),
    [riskFilter],
  )
  const previewData = useMemo(() => filteredDocs.slice(0, 5), [filteredDocs])
  const previewCount = filteredDocs.length

  const openPanel = () => {
    clearTimeout(panelTimer.current)
    setShowPanel(true)
    setPanelAnim(
      [styles.exportPanelEnterFrom, styles.exportPanelEnterActive].filter(Boolean).join(' '),
    )
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setPanelAnim(styles.exportPanelEnterActive)
        panelTimer.current = setTimeout(() => setPanelAnim(''), TRANSITION_DURATION)
      })
    })
  }

  const closePanel = () => {
    clearTimeout(panelTimer.current)
    setPanelAnim(styles.exportPanelLeaveActive)
    requestAnimationFrame(() => {
      setPanelAnim(
        [styles.exportPanelLeaveActive, styles.exportPanelLeaveTo].filter(Boolean).join(' '),
      )
      panelTimer.current = setTimeout(() => {
        setShowPanel(false)
        setPanelAnim('')
      }, TRANSITION_DURATION)
    })
  }

  const togglePanel = () => {
    if (showPanel) {
      closePanel()
    } else {
      openPanel()
    }
  }

  const showSuccessToast = () => {
    clearTimeout(successEnterTimer.current)
    clearTimeout(successHideTimer.current)
    setShowSuccess(true)
    setSuccessAnim(
      [styles.successToastEnterFrom, styles.successToastEnterActive].filter(Boolean).join(' '),
    )
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setSuccessAnim(styles.successToastEnterActive)
        successEnterTimer.current = setTimeout(() => setSuccessAnim(''), TRANSITION_DURATION)
      })
    })
    successHideTimer.current = setTimeout(hideSuccessToast, SUCCESS_DURATION)
  }

  const hideSuccessToast = () => {
    clearTimeout(successEnterTimer.current)
    setSuccessAnim(styles.successToastLeaveActive)
    requestAnimationFrame(() => {
      setSuccessAnim(
        [styles.successToastLeaveActive, styles.successToastLeaveTo].filter(Boolean).join(' '),
      )
      successEnterTimer.current = setTimeout(() => {
        setShowSuccess(false)
        setSuccessAnim('')
      }, TRANSITION_DURATION)
    })
  }

  const toggleRiskFilter = (level) => {
    setRiskFilter((current) =>
      current.includes(level) ? current.filter((item) => item !== level) : [...current, level],
    )
  }

  const handleExport = () => {
    setIsExporting(true)

    exportTimer.current = setTimeout(() => {
      const dataToExport = filteredDocs.map((doc) => ({
        标题: doc.title,
        风险等级: doc.riskLevel,
        来源类型: doc.sourceType,
        业务阶段: doc.businessStage,
        主题分类: doc.category,
        关键词: doc.keywords?.join(', ') || '',
        发布日期: doc.publishDate,
        摘要: doc.summary,
      }))

      if (exportFormat === 'csv') {
        exportCSV(dataToExport)
      } else if (exportFormat === 'excel') {
        exportExcel(dataToExport)
      } else {
        exportPDF(dataToExport)
      }

      setIsExporting(false)
      showSuccessToast()
      useNotificationStore.getState().success('导出成功！文件已下载')
    }, 1500)
  }

  return (
    <div className={styles.exportWrapper}>
      <button
        type="button"
        className={styles.exportTriggerBtn}
        onClick={togglePanel}
        aria-label="导出数据"
        aria-expanded={showPanel}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
        <span className={styles.exportLabel}>导出数据</span>
      </button>

      {showPanel && (
        <div className={[styles.exportPanel, panelAnim].filter(Boolean).join(' ')}>
          <div className={styles.panelHeader}>
            <h3>数据导出</h3>
            <button className={styles.panelClose} onClick={closePanel} aria-label="关闭">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          <div className={styles.panelContent}>
            <div className={styles.exportSection}>
              <div className={styles.sectionTitle}>导出类型</div>
              <div className={styles.exportOptions}>
                <button
                  className={[styles.exportOption, exportType === 'documents' && styles.active]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => setExportType('documents')}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="16" y1="13" x2="8" y2="13" />
                    <line x1="16" y1="17" x2="8" y2="17" />
                  </svg>
                  <span>合规文档</span>
                </button>
                <button
                  className={[styles.exportOption, exportType === 'analysis' && styles.active]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => setExportType('analysis')}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="20" x2="18" y2="10" />
                    <line x1="12" y1="20" x2="12" y2="4" />
                    <line x1="6" y1="20" x2="6" y2="14" />
                  </svg>
                  <span>分析报告</span>
                </button>
                <button
                  className={[styles.exportOption, exportType === 'keywords' && styles.active]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => setExportType('keywords')}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                  <span>关键词数据</span>
                </button>
              </div>
            </div>

            <div className={styles.exportSection}>
              <div className={styles.sectionTitle}>数据范围</div>
              <div className={styles.filterOptions}>
                <div className={styles.filterRow}>
                  <label className={styles.filterLabel}>风险等级</label>
                  <div className={styles.filterSelects}>
                    <button
                      className={[styles.filterChip, riskFilter.includes('高') && styles.active]
                        .filter(Boolean)
                        .join(' ')}
                      onClick={() => toggleRiskFilter('高')}
                    >
                      高风险
                    </button>
                    <button
                      className={[styles.filterChip, riskFilter.includes('中') && styles.active]
                        .filter(Boolean)
                        .join(' ')}
                      onClick={() => toggleRiskFilter('中')}
                    >
                      中风险
                    </button>
                    <button
                      className={[styles.filterChip, riskFilter.includes('低') && styles.active]
                        .filter(Boolean)
                        .join(' ')}
                      onClick={() => toggleRiskFilter('低')}
                    >
                      低风险
                    </button>
                  </div>
                </div>
                <div className={styles.filterRow}>
                  <label className={styles.filterLabel}>时间范围</label>
                  <select
                    className={styles.timeSelect}
                    value={timeRange}
                    onChange={(event) => setTimeRange(event.target.value)}
                  >
                    <option value="all">全部</option>
                    <option value="month">近一个月</option>
                    <option value="quarter">近三个月</option>
                    <option value="year">近一年</option>
                  </select>
                </div>
              </div>
            </div>

            <div className={styles.exportSection}>
              <div className={styles.sectionTitle}>导出格式</div>
              <div className={styles.formatOptions}>
                <button
                  className={[styles.formatOption, exportFormat === 'excel' && styles.active]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => setExportFormat('excel')}
                >
                  <span className={[styles.formatIcon, styles.excel].join(' ')}>XLS</span>
                  <span>Excel表格</span>
                </button>
                <button
                  className={[styles.formatOption, exportFormat === 'csv' && styles.active]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => setExportFormat('csv')}
                >
                  <span className={[styles.formatIcon, styles.csv].join(' ')}>CSV</span>
                  <span>CSV文件</span>
                </button>
                <button
                  className={[styles.formatOption, exportFormat === 'pdf' && styles.active]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => setExportFormat('pdf')}
                >
                  <span className={[styles.formatIcon, styles.pdf].join(' ')}>PDF</span>
                  <span>PDF报告</span>
                </button>
              </div>
            </div>

            <div className={[styles.exportSection, styles.previewSection].join(' ')}>
              <div className={styles.sectionTitle}>
                数据预览
                <span className={styles.previewCount}>{previewCount} 条记录</span>
              </div>
              <div className={styles.previewTable}>
                <div className={styles.previewHeader}>
                  <span>标题</span>
                  <span>风险等级</span>
                  <span>来源</span>
                </div>
                <div className={styles.previewBody}>
                  {previewData.map((item) => (
                    <div key={item.id} className={styles.previewRow}>
                      <span className={styles.previewTitle}>{item.title.slice(0, 30)}...</span>
                      <span
                        className={[styles.previewRisk, styles[item.riskLevel]]
                          .filter(Boolean)
                          .join(' ')}
                      >
                        {item.riskLevel}
                      </span>
                      <span className={styles.previewSource}>{item.sourceType}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className={styles.panelFooter}>
            <button className={styles.exportBtn} onClick={handleExport} disabled={isExporting}>
              {!isExporting && (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
              )}
              {!isExporting && <span>开始导出</span>}
              {isExporting && <span>导出中...</span>}
            </button>
          </div>

          {showSuccess && (
            <div className={[styles.successToast, successAnim].filter(Boolean).join(' ')}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
              <span>导出成功！文件已下载</span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
