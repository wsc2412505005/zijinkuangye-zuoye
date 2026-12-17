import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import docs from '../data/complianceDocs.json'
import styles from './Preview.module.css'

const RISK_CLASS = {
  高: 'riskHigh',
  中: 'riskMid',
  低: 'riskLow'
}

const RISK_BADGE = {
  高: 'aRiskHigh',
  中: 'aRiskMid',
  低: 'aRiskLow'
}

export function useMetrics() {
  return useMemo(() => {
    const keywordSet = new Set(docs.flatMap((item) => item.keywords || []))
    const sourceSet = new Set(docs.map((item) => item.sourceType))
    const regionSet = new Set(docs.map((item) => item.region))
    const byCategory = Object.entries(
      docs.reduce((acc, item) => {
        acc[item.category] = (acc[item.category] || 0) + 1
        return acc
      }, {})
    )
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
    const byRegion = Object.entries(
      docs.reduce((acc, item) => {
        acc[item.region] = (acc[item.region] || 0) + 1
        return acc
      }, {})
    ).sort((a, b) => b[1] - a[1])
    const high = docs.filter((item) => item.riskLevel === '高').length
    const mid = docs.filter((item) => item.riskLevel === '中').length
    const low = docs.filter((item) => item.riskLevel === '低').length
    const latest = [...docs]
      .sort((a, b) => String(b.publishDate).localeCompare(String(a.publishDate)))
      .slice(0, 10)

    const stages = Object.entries(
      docs.reduce((acc, item) => {
        acc[item.businessStage] = (acc[item.businessStage] || 0) + 1
        return acc
      }, {})
    )
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name]) => name)

    const regions = byRegion.map(([name]) => name)

    const matrix = {}
    docs.forEach((item) => {
      const key = `${item.region}|${item.businessStage}`
      matrix[key] = (matrix[key] || 0) + 1
    })

    const keywordCount = {}
    docs.forEach((item) => {
      ;(item.keywords || []).forEach((word) => {
        keywordCount[word] = (keywordCount[word] || 0) + 1
      })
    })
    const topKeywords = Object.entries(keywordCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12)

    return {
      total: docs.length,
      keywords: keywordSet.size,
      sources: sourceSet.size,
      regions: regionSet.size,
      high,
      mid,
      low,
      byCategory,
      byRegion,
      latest,
      stages,
      regionsList: regions,
      matrix,
      topKeywords
    }
  }, [])
}

function Switcher({ current }) {
  return (
    <div className={styles.switcher}>
      <span>首页方案</span>
      {[1, 2, 3, 4].map((id) => (
        <Link
          key={id}
          to={`/preview?v=${id}`}
          className={current === id ? styles.switchActive : styles.switchItem}
        >
          {id === 1 ? 'A 精修深色' : id === 2 ? 'B 浅色刊物' : id === 3 ? 'C 数据驾驶舱' : 'D 工作台'}
        </Link>
      ))}
    </div>
  )
}

export function VariantA({ metrics, showBar = true }) {
  return (
    <div className={showBar ? styles.vA : `${styles.vA} ${styles.vAOffset}`}>
      {showBar && (
        <header className={styles.aBar}>
          <strong>三亚紫金矿业</strong>
          <nav>
            <Link to="/library">文本库</Link>
            <Link to="/analysis">数据可视化</Link>
            <Link to="/policy-tracker">政策追踪</Link>
          </nav>
        </header>
      )}

      <section className={styles.aHero}>
        <div className={styles.aCopy}>
          <p className={styles.aKicker}>跨境矿业合规 · 文本情报</p>
          <h1>
            把 {metrics.total} 篇政策
            <br />
            读成一张<em>风险地图</em>
          </h1>
          <p className={styles.aSub}>
            政策、法规与企业公告统一结构化，标注区域、业务阶段与风险等级，
            每条判断都保留发布机构、文号与原文链接。
          </p>
          <div className={styles.aBtns}>
            <Link to="/library" className={styles.aPrimary}>
              进入文本库
            </Link>
            <Link to="/analysis" className={styles.aGhost}>
              查看分析
            </Link>
          </div>
        </div>

        <aside className={styles.aPanel}>
          <div className={styles.aPanelHead}>
            <div>
              <p className={styles.aPanelTitle}>最新入库</p>
              <span className={styles.aPanelTag}>LATEST</span>
            </div>
            <Link to="/library" className={styles.aPanelMore}>
              查看全部 →
            </Link>
          </div>
          {metrics.latest.slice(0, 4).map((item) => (
            <Link key={item.id} to={`/library?doc=${item.id}`} className={styles.aItem}>
              <span className={styles.aItemTitle}>{item.title}</span>
              <span className={styles.aItemMeta}>
                <span>
                  {item.sourceName} · {item.publishDate}
                </span>
                <em className={[styles.aRiskBadge, styles[RISK_BADGE[item.riskLevel]]].join(' ')}>
                  {item.riskLevel}风险
                </em>
              </span>
            </Link>
          ))}
        </aside>
      </section>

      <section className={styles.aStats}>
        <div>
          <strong>
            {metrics.total}
            <em>篇</em>
          </strong>
          <span>合规文本</span>
        </div>
        <div>
          <strong>
            {metrics.keywords}
            <em>个</em>
          </strong>
          <span>关键词</span>
        </div>
        <div>
          <strong>
            {metrics.high}
            <em>篇</em>
          </strong>
          <span>高风险</span>
        </div>
        <div>
          <strong>
            {metrics.sources}
            <em>类</em>
          </strong>
          <span>来源类型</span>
        </div>
      </section>

      <section className={styles.aSplit}>
        <div className={styles.aBlock}>
          <h2 className={styles.aH2}>
            <i>01</i>分类分布
          </h2>
          {metrics.byCategory.map(([name, count]) => (
            <div key={name} className={styles.aBarRow}>
              <span>{name}</span>
              <i>
                <b style={{ width: `${(count / metrics.byCategory[0][1]) * 100}%` }} />
              </i>
              <em>{count}</em>
            </div>
          ))}
        </div>
        <div className={styles.aBlock}>
          <h2 className={styles.aH2}>
            <i>02</i>区域分布
          </h2>
          {metrics.byRegion.map(([name, count]) => (
            <div key={name} className={styles.aBarRow}>
              <span>{name}</span>
              <i>
                <b style={{ width: `${(count / metrics.byRegion[0][1]) * 100}%` }} />
              </i>
              <em>{count}</em>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.aSection}>
        <h2 className={styles.aH2}>
          <i>03</i>区域 × 业务阶段
        </h2>
        <div className={styles.matrixScroll}>
          <div className={`${styles.matrix} ${styles.matrixSum}`}>
            <div className={styles.matrixHead}>
              <span className={styles.mAxis}>区域 / 阶段</span>
              {metrics.stages.map((stage) => (
                <span key={stage}>{stage}</span>
              ))}
              <span className={styles.mAxisEnd}>合计</span>
            </div>
            {metrics.regionsList.map((region) => {
              const rowCounts = metrics.stages.map((stage) => metrics.matrix[`${region}|${stage}`] || 0)
              const rowTotal = rowCounts.reduce((sum, count) => sum + count, 0)
              return (
                <div key={region} className={styles.matrixRow}>
                  <span>{region}</span>
                  {rowCounts.map((count, index) => {
                    const tone = count >= 8 ? 'mHigh' : count >= 4 ? 'mMid' : count > 0 ? 'mLow' : 'mNone'
                    return (
                      <i key={metrics.stages[index]} className={styles[tone]}>
                        {count || '·'}
                      </i>
                    )
                  })}
                  <i className={styles.mSum}>{rowTotal}</i>
                </div>
              )
            })}
          </div>
        </div>
        <div className={styles.mLegend}>
          <span>
            <i className={styles.mLow} />低密度
          </span>
          <span>
            <i className={styles.mMid} />中密度
          </span>
          <span>
            <i className={styles.mHigh} />高密度
          </span>
          <em>按区域与业务阶段统计文本数量</em>
        </div>
      </section>

      <section className={styles.aSection}>
        <h2 className={styles.aH2}>
          <i>04</i>政策时间轴
        </h2>
        <ol className={styles.timeline}>
          {metrics.latest.slice(0, 6).map((item) => (
            <li key={item.id}>
              <time>{item.publishDate}</time>
              <div>
                <b>{item.title}</b>
                <p>{item.summary.slice(0, 56)}…</p>
                <span>
                  {item.sourceName} · {item.category}
                </span>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className={styles.aSection}>
        <h2 className={styles.aH2}>
          <i>05</i>关键条文摘录
        </h2>
        <div className={styles.quotes}>
          {metrics.latest.slice(0, 3).map((item) => (
            <article key={item.id}>
              <p>“{item.excerpt.slice(0, 84)}…”</p>
              <footer>
                <span>
                  {item.sourceName} · {item.publishDate}
                </span>
                <em className={styles[RISK_CLASS[item.riskLevel]]}>{item.riskLevel}风险</em>
              </footer>
            </article>
          ))}
        </div>
      </section>

      <footer className={styles.aFoot}>
        数据口径：公开政策文本与官方公告，共 {metrics.total} 篇，更新至 {metrics.latest[0].publishDate}。
        所有条目保留发布机构、文号与原文链接，可在文本库核对。
      </footer>
    </div>
  )
}

function VariantB({ metrics }) {
  return (
    <div className={styles.vB}>
      <header className={styles.bMasthead}>
        <div>
          <p className={styles.bIssue}>2026 · 第 12 期</p>
          <h1>紫金合规观察</h1>
        </div>
        <p className={styles.bOrg}>三亚紫金矿业 · 跨境合规研究组</p>
      </header>

      <div className={styles.bGrid}>
        <main className={styles.bMain}>
          <p className={styles.bLabel}>本期要目</p>
          <h2 className={styles.bHeadline}>
            跨境矿业的合规确定性，
            <br />
            来自可核验的文本
          </h2>
          <p className={styles.bLede}>
            {metrics.total} 篇公开政策文本，拆解到 {metrics.regions} 个区域、
            6 个业务阶段与三档风险，全部保留发布机构与原文链接。
          </p>

          <ul className={styles.bList}>
            {metrics.latest.slice(0, 6).map((item, index) => (
              <li key={item.id}>
                <span className={styles.bIndex}>{String(index + 1).padStart(2, '0')}</span>
                <Link to={`/library?doc=${item.id}`} className={styles.bTitle}>
                  {item.title}
                </Link>
                <span className={styles.bMeta}>
                  {item.sourceName}
                  <em>{item.publishDate}</em>
                  <b className={styles[RISK_CLASS[item.riskLevel]]}>{item.riskLevel}</b>
                </span>
              </li>
            ))}
          </ul>

          <Link to="/library" className={styles.bMore}>
            查看全部 {metrics.total} 篇 →
          </Link>
        </main>

        <aside className={styles.bAside}>
          <dl>
            <div>
              <dt>文本总量</dt>
              <dd>{metrics.total}</dd>
            </div>
            <div>
              <dt>关键词</dt>
              <dd>{metrics.keywords}</dd>
            </div>
            <div>
              <dt>高风险</dt>
              <dd>{metrics.high}</dd>
            </div>
            <div>
              <dt>中风险</dt>
              <dd>{metrics.mid}</dd>
            </div>
          </dl>
          <nav className={styles.bNav}>
            <Link to="/library">文本库</Link>
            <Link to="/analysis">数据可视化</Link>
            <Link to="/keywords">关键词洞察</Link>
            <Link to="/compliance-report">合规报告</Link>
          </nav>
        </aside>
      </div>
    </div>
  )
}

function VariantC({ metrics }) {
  const highPct = Math.round((metrics.high / metrics.total) * 100)
  const midPct = Math.round((metrics.mid / metrics.total) * 100)
  const lowPct = 100 - highPct - midPct

  return (
    <div className={styles.vC}>
      <header className={styles.cBar}>
        <span>COMPLIANCE CONSOLE</span>
        <nav>
          <Link to="/library">文本库</Link>
          <Link to="/analysis">分析</Link>
          <Link to="/policy-tracker">追踪</Link>
        </nav>
      </header>

      <div className={styles.cKpis}>
        <div>
          <span>文本总量</span>
          <strong>{metrics.total}</strong>
          <em>DOCS</em>
        </div>
        <div>
          <span>关键词</span>
          <strong>{metrics.keywords}</strong>
          <em>TERMS</em>
        </div>
        <div>
          <span>高风险</span>
          <strong className={styles.cDanger}>{metrics.high}</strong>
          <em>{highPct}% OF TOTAL</em>
        </div>
        <div>
          <span>来源类型</span>
          <strong>{metrics.sources}</strong>
          <em>CHANNELS</em>
        </div>
      </div>

      <div className={styles.cCols}>
        <section className={styles.cPanel}>
          <h2>分类分布</h2>
          {metrics.byCategory.map(([name, count]) => (
            <div key={name} className={styles.cBarRow}>
              <span>{name}</span>
              <i>
                <b style={{ width: `${(count / metrics.byCategory[0][1]) * 100}%` }} />
              </i>
              <em>{count}</em>
            </div>
          ))}
        </section>

        <section className={styles.cPanel}>
          <h2>风险构成</h2>
          <div className={styles.cStack}>
            <b className={styles.cHigh} style={{ width: `${highPct}%` }} />
            <b className={styles.cMid} style={{ width: `${midPct}%` }} />
            <b className={styles.cLow} style={{ width: `${lowPct}%` }} />
          </div>
          <ul className={styles.cLegend}>
            <li>
              <i className={styles.cHigh} /> 高风险 {metrics.high}
            </li>
            <li>
              <i className={styles.cMid} /> 中风险 {metrics.mid}
            </li>
            <li>
              <i className={styles.cLow} /> 低风险 {metrics.low}
            </li>
          </ul>
          <div className={styles.cNote}>按风险等级标注，来源：公开政策文本</div>
        </section>
      </div>

      <div className={styles.cCols2}>
        <section className={styles.cPanel}>
          <h2>区域 × 业务阶段</h2>
          <div className={styles.matrixScroll}>
            <div className={styles.matrix}>
              <div className={styles.matrixHead}>
                <span />
                {metrics.stages.map((stage) => (
                  <span key={stage}>{stage}</span>
                ))}
              </div>
              {metrics.regionsList.map((region) => (
                <div key={region} className={styles.matrixRow}>
                  <span>{region}</span>
                  {metrics.stages.map((stage) => {
                    const count = metrics.matrix[`${region}|${stage}`] || 0
                    const tone = count >= 8 ? 'mHigh' : count >= 4 ? 'mMid' : count > 0 ? 'mLow' : 'mNone'
                    return (
                      <i key={stage} className={styles[tone]}>
                        {count || '·'}
                      </i>
                    )
                  })}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.cPanel}>
          <h2>高频关键词</h2>
          <div className={styles.chips}>
            {metrics.topKeywords.map(([word, count]) => (
              <span key={word} className={styles.chip}>
                {word}
                <em>{count}</em>
              </span>
            ))}
          </div>
        </section>
      </div>

      <section className={styles.cPanel}>
        <h2>最新入库</h2>
        <table className={styles.cTable}>
          <thead>
            <tr>
              <th>标题</th>
              <th>来源</th>
              <th>分类</th>
              <th>风险</th>
              <th>日期</th>
            </tr>
          </thead>
          <tbody>
            {metrics.latest.map((item) => (
              <tr key={item.id}>
                <td>
                  <Link to={`/library?doc=${item.id}`}>{item.title}</Link>
                </td>
                <td>{item.sourceName}</td>
                <td>{item.category}</td>
                <td>
                  <b className={styles[RISK_CLASS[item.riskLevel]]}>{item.riskLevel}</b>
                </td>
                <td>{item.publishDate}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  )
}

function VariantD({ metrics }) {
  return (
    <div className={styles.vD}>
      <aside className={styles.dSide}>
        <strong className={styles.dBrand}>紫金合规</strong>
        <nav>
          <span className={styles.dNavActive}>工作台</span>
          <Link to="/library">文本库</Link>
          <Link to="/analysis">数据可视化</Link>
          <Link to="/keywords">关键词</Link>
          <Link to="/compliance-report">报告中心</Link>
        </nav>
        <p className={styles.dSideNote}>数据截至 2026-05-17</p>
      </aside>

      <main className={styles.dMain}>
        <header className={styles.dHead}>
          <div>
            <h1>合规工作台</h1>
            <p>公开政策文本的结构化视图，按区域、阶段与风险汇总。</p>
          </div>
          <Link to="/library" className={styles.dAction}>
            新建检索
          </Link>
        </header>

        <section className={styles.dStats}>
          <div>
            <span>文本总量</span>
            <strong>{metrics.total}</strong>
          </div>
          <div>
            <span>关键词</span>
            <strong>{metrics.keywords}</strong>
          </div>
          <div>
            <span>高风险</span>
            <strong>{metrics.high}</strong>
          </div>
          <div>
            <span>覆盖区域</span>
            <strong>{metrics.regions}</strong>
          </div>
        </section>

        <section className={styles.dPanel}>
          <h2>分类分布</h2>
          {metrics.byCategory.map(([name, count]) => (
            <div key={name} className={styles.dBarRow}>
              <span>{name}</span>
              <i>
                <b style={{ width: `${(count / metrics.byCategory[0][1]) * 100}%` }} />
              </i>
              <em>{count}</em>
            </div>
          ))}
        </section>

        <section className={styles.dPanel}>
          <h2>最新入库</h2>
          <table className={styles.dTable}>
            <thead>
              <tr>
                <th>标题</th>
                <th>来源</th>
                <th>风险</th>
                <th>日期</th>
              </tr>
            </thead>
            <tbody>
              {metrics.latest.slice(0, 6).map((item) => (
                <tr key={item.id}>
                  <td>
                    <Link to={`/library?doc=${item.id}`}>{item.title}</Link>
                  </td>
                  <td>{item.sourceName}</td>
                  <td>
                    <b className={styles[RISK_CLASS[item.riskLevel]]}>{item.riskLevel}</b>
                  </td>
                  <td>{item.publishDate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </main>
    </div>
  )
}

export default function Preview() {
  const [params] = useSearchParams()
  const variant = Number(params.get('v') || 1)
  const metrics = useMetrics()

  return (
    <>
      {variant === 1 && <VariantA metrics={metrics} />}
      {variant === 2 && <VariantB metrics={metrics} />}
      {variant === 3 && <VariantC metrics={metrics} />}
      {variant === 4 && <VariantD metrics={metrics} />}
      <Switcher current={variant} />
    </>
  )
}
