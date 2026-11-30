import IconGlyph from '../library/IconGlyph.jsx'
import { Badge, Button, Card, EmptyState } from '../ui/index.js'
import styles from './KeywordDashboard.module.css'

const RISK_LEVELS = [
  { level: '高', className: styles.riskHigh },
  { level: '中', className: styles.riskMedium },
  { level: '低', className: styles.riskLow }
]

export default function KeywordDashboard({
  keyword = '',
  frequency = 0,
  docCount = 0,
  riskLevels = { 高: 0, 中: 0, 低: 0 },
  relatedKeywords = [],
  onSelectKeyword,
  className = ''
}) {
  const getRiskPercent = (level) => {
    if (!docCount) return 0
    return Math.round(((riskLevels[level] || 0) / docCount) * 100)
  }

  return (
    <Card className={[styles.panel, className].filter(Boolean).join(' ')}>
      <header className={styles.panelHead}>
        <div className={styles.headTop}>
          <span className={styles.eyebrow}>FOCUS PANEL</span>
          <Badge tone="gold" dot>
            {keyword ? '实时联动' : '待选择'}
          </Badge>
        </div>
        <h2 className={styles.title}>分析详情</h2>
      </header>

      {keyword ? (
        <>
          <div className={styles.focus}>
            <h3 className={styles.focusWord}>{keyword}</h3>
            <p className={styles.focusMeta}>当前关键词 · 共 {docCount} 篇关联文献</p>
            <div className={styles.focusStats}>
              <div className={styles.focusStat}>
                <span className={styles.focusValue}>
                  {frequency}
                  <em>次</em>
                </span>
                <span className={styles.focusLabel}>出现次数</span>
              </div>
              <div className={styles.focusStat}>
                <span className={styles.focusValue}>
                  {docCount}
                  <em>篇</em>
                </span>
                <span className={styles.focusLabel}>关联文献</span>
              </div>
            </div>
          </div>

          <div className={styles.block}>
            <div className={styles.blockHead}>
              <span>风险构成</span>
              <span className={styles.blockHint}>{docCount} 篇</span>
            </div>
            <div className={styles.riskList}>
              {RISK_LEVELS.map((item) => (
                <div key={item.level} className={[styles.riskRow, item.className].join(' ')}>
                  <span className={styles.riskName}>
                    <i className={styles.riskDot} />
                    {item.level}风险
                  </span>
                  <span className={styles.riskTrack}>
                    <span
                      className={styles.riskFill}
                      style={{ width: `${getRiskPercent(item.level)}%` }}
                    />
                  </span>
                  <span className={styles.riskValue}>
                    {riskLevels[item.level] || 0}
                    <em>{getRiskPercent(item.level)}%</em>
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className={styles.block}>
            <div className={styles.blockHead}>
              <span>关联词</span>
              <span className={styles.blockHint}>TOP {relatedKeywords.length || 0}</span>
            </div>
            {relatedKeywords.length ? (
              <div className={styles.chips}>
                {relatedKeywords.map((kw) => (
                  <button
                    key={kw.name}
                    type="button"
                    className={styles.chip}
                    onClick={() => onSelectKeyword?.(kw.name)}
                  >
                    {kw.name}
                    <span className={styles.chipCount}>{kw.count}</span>
                  </button>
                ))}
              </div>
            ) : (
              <p className={styles.emptyNote}>暂无关联词</p>
            )}
          </div>

          <div className={styles.action}>
            <p className={styles.actionNote}>前往文本库检索该关键词相关的全部合规文本。</p>
            <Button
              to={`/library?search=${encodeURIComponent(keyword)}`}
              variant="outline"
              size="sm"
              full
              icon={<IconGlyph name="arrow-right" />}
            >
              在文本库检索相关文献
            </Button>
          </div>
        </>
      ) : (
        <div className={styles.emptyWrap}>
          <EmptyState
            icon={<IconGlyph name="search" />}
            title="尚未选择关键词"
            description="在左侧关键词云中点击任意关键词，这里将展示风险构成与关联词。"
          />
        </div>
      )}
    </Card>
  )
}
