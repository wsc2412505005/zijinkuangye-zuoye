import styles from './AnalysisStageRisk.module.css'

const getPercent = (value, total) => {
  if (!total) return 0
  return Math.round((value / total) * 100)
}

export default function AnalysisStageRisk({ data }) {
  return (
    <div className={[styles.chartCard, 'stage-risk-card'].join(' ')}>
      <div className={styles.chartCardHeader}>
        <h3 className={styles.chartCardTitle}>阶段风险分布</h3>
        <p className={styles.chartCardDesc}>九个业务阶段的文献量与风险构成，高/中/低风险分列对比。</p>
      </div>
      <div className={styles.chartContent}>
        <div className={styles.stageRiskList}>
          {data.map((item) => (
            <div key={item.stage} className={styles.stageRiskItem}>
              <div className={styles.stageRiskHeader}>
                <span className={styles.stageName}>{item.stage}</span>
                <span className={styles.stageTotal}>{item.total}篇</span>
              </div>
              <div className={styles.stageRiskBars}>
                <div className={styles.stageBarRow}>
                  <span className={styles.barLabel}>高</span>
                  <div className={styles.barTrack}>
                    <div
                      className={[styles.barFill, styles.high].join(' ')}
                      style={{ width: `${getPercent(item.high, item.total)}%` }}
                    ></div>
                  </div>
                  <span className={styles.barValue}>{item.high}</span>
                </div>
                <div className={styles.stageBarRow}>
                  <span className={styles.barLabel}>中</span>
                  <div className={styles.barTrack}>
                    <div
                      className={[styles.barFill, styles.medium].join(' ')}
                      style={{ width: `${getPercent(item.medium, item.total)}%` }}
                    ></div>
                  </div>
                  <span className={styles.barValue}>{item.medium}</span>
                </div>
                <div className={styles.stageBarRow}>
                  <span className={styles.barLabel}>低</span>
                  <div className={styles.barTrack}>
                    <div
                      className={[styles.barFill, styles.low].join(' ')}
                      style={{ width: `${getPercent(item.low, item.total)}%` }}
                    ></div>
                  </div>
                  <span className={styles.barValue}>{item.low}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
