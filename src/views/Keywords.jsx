import { useEffect, useMemo, useRef, useState } from 'react'
import docs from '../data/complianceDocs.json'
import { keywordApi } from '../api/keyword.js'
import KeywordCloud from '../components/keywords/KeywordCloud.jsx'
import KeywordDashboard from '../components/keywords/KeywordDashboard.jsx'
import KeywordRelatedList from '../components/keywords/KeywordRelatedList.jsx'
import LibraryFooter from '../components/library/LibraryFooter.jsx'
import IconGlyph from '../components/library/IconGlyph.jsx'
import { Badge, Button, Card, EmptyState, PageHero, SectionHeading } from '../components/ui/index.js'
import styles from './Keywords.module.css'

const SOURCE_COLORS = {
  法律法规: 'rgba(217, 185, 110, 0.9)',
  政策文件: 'rgba(95, 211, 176, 0.9)',
  行业标准: 'rgba(122, 167, 217, 0.9)',
  学术论文: 'rgba(224, 164, 88, 0.9)',
  新闻资讯: 'rgba(236, 232, 222, 0.45)'
}

const TREND_MONTHS = ['1月', '2月', '3月', '4月', '5月', '6月']

const STAGES = ['投资决策', '勘查阶段', '开采阶段', '加工阶段', '销售阶段']

const CLOUD_LEGEND = [
  { level: 'max', label: '≥5 次' },
  { level: 'high', label: '4 次' },
  { level: 'mid', label: '3 次' },
  { level: 'low', label: '2 次' },
  { level: 'min', label: '1 次' }
]

const REVEAL_SELECTOR = '[data-reveal]'

export default function Keywords() {
  const pageRef = useRef(null)
  const [activeKeyword, setActiveKeyword] = useState('')
  const [keywordQuery, setKeywordQuery] = useState('')
  const [remoteKeywords, setRemoteKeywords] = useState(null)

  // 关键词排行优先采用后端 doc_keywords 聚合结果，接口异常时退回本地快照统计
  useEffect(() => {
    let alive = true
    keywordApi
      .getTopKeywords({ limit: 1000 })
      .then((list) => {
        if (alive && list.length) setRemoteKeywords(list)
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [])

  const keywordsList = useMemo(() => {
    if (remoteKeywords) return remoteKeywords

    const map = {}
    docs.forEach((doc) => {
      if (doc.keywords && Array.isArray(doc.keywords)) {
        doc.keywords.forEach((kw) => {
          map[kw] = (map[kw] || 0) + 1
        })
      }
    })
    return Object.entries(map).map(([name, count]) => ({ name, count }))
  }, [remoteKeywords])

  const totalKeywords = keywordsList.length

  const themeCount = useMemo(() => {
    return new Set(docs.map((doc) => doc.category).filter(Boolean)).size
  }, [])

  const topKeywords = useMemo(() => {
    return [...keywordsList].sort((a, b) => b.count - a.count).slice(0, 3)
  }, [keywordsList])

  const avgKeywords = useMemo(() => {
    if (!docs.length) return '0.0'
    const total = docs.reduce((sum, doc) => sum + (doc.keywords ? doc.keywords.length : 0), 0)
    return (total / docs.length).toFixed(1)
  }, [])

  const relatedDocs = useMemo(() => {
    if (!activeKeyword) return []
    return docs.filter((doc) => doc.keywords && doc.keywords.includes(activeKeyword))
  }, [activeKeyword])

  const dashboardData = useMemo(() => {
    if (!activeKeyword || !relatedDocs.length) {
      return {
        docCount: 0,
        riskLevels: { 高: 0, 中: 0, 低: 0 },
        businessStages: [],
        categories: []
      }
    }

    const riskLevels = { 高: 0, 中: 0, 低: 0 }
    const stagesMap = {}
    const catsMap = {}

    relatedDocs.forEach((doc) => {
      if (doc.riskLevel in riskLevels) {
        riskLevels[doc.riskLevel]++
      } else {
        riskLevels[doc.riskLevel] = 1
      }

      if (doc.businessStage) {
        stagesMap[doc.businessStage] = (stagesMap[doc.businessStage] || 0) + 1
      }

      if (doc.category) {
        catsMap[doc.category] = (catsMap[doc.category] || 0) + 1
      }
    })

    const businessStages = Object.entries(stagesMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)

    const categories = Object.entries(catsMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)

    return {
      docCount: relatedDocs.length,
      riskLevels,
      businessStages,
      categories
    }
  }, [activeKeyword, relatedDocs])

  const relatedKeywords = useMemo(() => {
    if (!activeKeyword || !relatedDocs.length) {
      return []
    }

    const kwMap = {}
    relatedDocs.forEach((doc) => {
      if (doc.keywords && Array.isArray(doc.keywords)) {
        doc.keywords.forEach((kw) => {
          if (kw !== activeKeyword) {
            kwMap[kw] = (kwMap[kw] || 0) + 1
          }
        })
      }
    })

    return Object.entries(kwMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6)
  }, [activeKeyword, relatedDocs])

  const keywordTrend = useMemo(() => {
    if (!activeKeyword) {
      return TREND_MONTHS.map((m) => ({ month: m, count: 0 }))
    }

    const monthMap = {}
    TREND_MONTHS.forEach((m) => (monthMap[m] = 0))

    relatedDocs.forEach((doc) => {
      // 匹配 JSON 真实字段 publishDate
      let dateStr = doc.publishDate ?? null

      if (!dateStr) {
        return
      }
      // 兼容 2026-04-15 / 2026-04-15 12:00:00 两种格式
      if (dateStr.includes(' ')) {
        dateStr = dateStr.split(' ')[0]
      }
      if (!dateStr.includes('-')) {
        return
      }

      // 截取月份
      const monthStr = dateStr.substring(5, 7)
      const numMonth = parseInt(monthStr, 10)

      // 只统计 1~6 月
      if (numMonth >= 1 && numMonth <= 6) {
        const monthName = `${numMonth}月`
        monthMap[monthName]++
      }
    })

    return TREND_MONTHS.map((m) => ({ month: m, count: monthMap[m] || 0 }))
  }, [activeKeyword, relatedDocs])

  const maxTrendCount = useMemo(() => {
    return Math.max(...keywordTrend.map((t) => t.count), 1)
  }, [keywordTrend])

  const sourceDistribution = useMemo(() => {
    if (!activeKeyword || !relatedDocs.length) {
      return []
    }

    const sourceMap = {}
    relatedDocs.forEach((doc) => {
      if (doc.sourceType) {
        sourceMap[doc.sourceType] = (sourceMap[doc.sourceType] || 0) + 1
      }
    })

    return Object.entries(sourceMap)
      .map(([name, count]) => ({
        name,
        count,
        color: SOURCE_COLORS[name] || 'rgba(217, 185, 110, 0.9)'
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5)
  }, [activeKeyword, relatedDocs])

  const stageCoverage = useMemo(() => {
    if (!activeKeyword || !relatedDocs.length) {
      return []
    }

    const stageMap = {}
    STAGES.forEach((s) => (stageMap[s] = 0))

    relatedDocs.forEach((doc) => {
      if (doc.businessStage && stageMap[doc.businessStage] !== undefined) {
        stageMap[doc.businessStage]++
      }
    })

    return STAGES.map((name) => ({
      name,
      count: stageMap[name] || 0,
      percentage: Math.round((stageMap[name] / relatedDocs.length) * 100) || 0
    })).filter((s) => s.count > 0)
  }, [activeKeyword, relatedDocs])

  const keywordRanking = useMemo(() => {
    return [...keywordsList].sort((a, b) => b.count - a.count).slice(0, 8)
  }, [keywordsList])

  const maxKeywordCount = useMemo(() => {
    return Math.max(...keywordsList.map((k) => k.count), 1)
  }, [keywordsList])

  const categoryDistribution = useMemo(() => {
    if (!activeKeyword || !relatedDocs.length) {
      return []
    }

    const catMap = {}
    relatedDocs.forEach((doc) => {
      if (doc.category) {
        catMap[doc.category] = (catMap[doc.category] || 0) + 1
      }
    })

    return Object.entries(catMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6)
  }, [activeKeyword, relatedDocs])

  const maxCategoryCount = useMemo(() => {
    return Math.max(...categoryDistribution.map((c) => c.count), 1)
  }, [categoryDistribution])

  const regionDistribution = useMemo(() => {
    if (!activeKeyword || !relatedDocs.length) {
      return []
    }

    const regionMap = {}
    relatedDocs.forEach((doc) => {
      if (doc.region) {
        regionMap[doc.region] = (regionMap[doc.region] || 0) + 1
      }
    })

    return Object.entries(regionMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5)
  }, [activeKeyword, relatedDocs])

  const maxRegionCount = useMemo(() => {
    return Math.max(...regionDistribution.map((r) => r.count), 1)
  }, [regionDistribution])

  const filteredKeywords = useMemo(() => {
    const query = keywordQuery.trim().toLowerCase()
    if (!query) return keywordsList
    return keywordsList.filter((kw) => kw.name.toLowerCase().includes(query))
  }, [keywordsList, keywordQuery])

  const frequency = keywordsList.find((kw) => kw.name === activeKeyword)?.count || 0

  const handleKeywordSelect = (kw) => {
    setActiveKeyword(kw)
  }

  useEffect(() => {
    if (topKeywords.length > 0) {
      setActiveKeyword(topKeywords[0].name)
    }
  }, [topKeywords])

  useEffect(() => {
    const root = pageRef.current
    if (!root || typeof window === 'undefined') return undefined

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const elements = Array.from(root.querySelectorAll(REVEAL_SELECTOR))

    if (reduceMotion || !('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('is-visible'))
      return undefined
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.08, rootMargin: '80px 0px 80px 0px' }
    )

    elements.forEach((el) => {
      el.classList.add('motion-reveal')
      observer.observe(el)
    })

    return () => observer.disconnect()
  }, [])

  return (
    <main ref={pageRef} className={styles.page}>
      <PageHero
        eyebrow="KEYWORD INTELLIGENCE"
        title="关键词分析"
        description="基于文本挖掘技术，自动提取并分析合规文本中的核心关键词，构建智能关联网络。点击任意关键词，即可联动查看风险构成、关联词与相关文献。"
        meta={[
          { label: '关键词总数', value: totalKeywords },
          { label: '收录文献', value: docs.length },
          { label: '主题分类', value: themeCount }
        ]}
      />

      <section className={styles.workspace}>
        <div className="container">
          <div className={styles.workspaceGrid}>
            <div className={styles.cloudCol} data-reveal>
              <Card className={styles.cloudCard}>
                <div className={styles.panelHead}>
                  <div>
                    <span className={styles.panelEyebrow}>KEYWORD CLOUD</span>
                    <h2 className={styles.panelTitle}>关键词云</h2>
                    <p className={styles.panelDesc}>字号与颜色对应出现频次，点击关键词即可联动分析详情。</p>
                  </div>
                  <span className={styles.resultCount}>
                    {filteredKeywords.length} / {totalKeywords}
                  </span>
                </div>

                <div className={styles.toolbar}>
                  <div className={styles.searchBox}>
                    <IconGlyph name="search" className={styles.searchIcon} />
                    <input
                      type="search"
                      className={styles.searchInput}
                      value={keywordQuery}
                      onChange={(event) => setKeywordQuery(event.target.value)}
                      placeholder="搜索关键词，如：自贸港、ESG、数据合规"
                      aria-label="搜索关键词"
                    />
                    {keywordQuery && (
                      <button
                        type="button"
                        className={styles.clearBtn}
                        onClick={() => setKeywordQuery('')}
                        aria-label="清除搜索"
                      >
                        <IconGlyph name="x" />
                      </button>
                    )}
                  </div>

                  <div className={styles.legend}>
                    <span className={styles.legendHint}>频次</span>
                    {CLOUD_LEGEND.map((item) => (
                      <span key={item.level} className={styles.legendItem}>
                        <i className={styles.legendDot} data-level={item.level} />
                        {item.label}
                      </span>
                    ))}
                  </div>
                </div>

                <div className={styles.cloudScroll}>
                  {filteredKeywords.length ? (
                    <KeywordCloud
                      keywords={filteredKeywords}
                      activeKeyword={activeKeyword}
                      onSelectKeyword={handleKeywordSelect}
                    />
                  ) : (
                    <div className={styles.emptyWrap}>
                      <EmptyState
                        icon={<IconGlyph name="search" />}
                        title="未找到匹配关键词"
                        description="尝试更换检索词，或清空搜索查看全部关键词。"
                        action={
                          <Button variant="subtle" size="sm" onClick={() => setKeywordQuery('')}>
                            清空搜索
                          </Button>
                        }
                      />
                    </div>
                  )}
                </div>

                <div className={styles.cloudFoot}>
                  <div className={styles.footItem}>
                    <span className={styles.footValue}>{topKeywords.length}</span>
                    <span className={styles.footLabel}>热门关键词</span>
                  </div>
                  <div className={styles.footItem}>
                    <span className={styles.footValue}>{totalKeywords}</span>
                    <span className={styles.footLabel}>总关键词数</span>
                  </div>
                  <div className={styles.footItem}>
                    <span className={styles.footValue}>{avgKeywords}</span>
                    <span className={styles.footLabel}>平均关键词/文献</span>
                  </div>
                  <div className={styles.footItem}>
                    <span className={styles.footValue}>{docs.length}</span>
                    <span className={styles.footLabel}>关联文献</span>
                  </div>
                </div>
              </Card>
            </div>

            <div className={styles.detailCol}>
              <div data-reveal style={{ '--reveal-delay': '90ms' }}>
                <KeywordDashboard
                  className={styles.detailPanel}
                  keyword={activeKeyword}
                  frequency={frequency}
                  docCount={dashboardData.docCount}
                  riskLevels={dashboardData.riskLevels}
                  relatedKeywords={relatedKeywords}
                  onSelectKeyword={handleKeywordSelect}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.perspectives}>
        <div className="container">
          <SectionHeading
            eyebrow="PERSPECTIVES"
            title="多维度透视"
            description="围绕当前关键词，展开热度、趋势、来源与业务阶段的多角度观察。"
            actions={<Badge tone="gold" dot>当前：{activeKeyword || '未选择'}</Badge>}
          />

          <div className={styles.perspectiveGrid}>
            <Card
              className={styles.panelCard}
              title="关键词热度排行"
              desc="全库出现频次 TOP 8"
              data-reveal
              style={{ '--reveal-delay': '40ms' }}
            >
              <div className={styles.rankList}>
                {keywordRanking.map((kw, index) => (
                  <button
                    key={kw.name}
                    type="button"
                    className={[styles.rankItem, activeKeyword === kw.name && styles.rankActive]
                      .filter(Boolean)
                      .join(' ')}
                    onClick={() => handleKeywordSelect(kw.name)}
                  >
                    <span
                      className={[styles.rankNo, styles[`rankNo${index + 1}`]].filter(Boolean).join(' ')}
                    >
                      {index + 1}
                    </span>
                    <span className={styles.rankBody}>
                      <span className={styles.rankName}>{kw.name}</span>
                      <span className={styles.rankTrack}>
                        <span
                          className={styles.rankFill}
                          style={{ width: `${(kw.count / maxKeywordCount) * 100}%` }}
                        />
                      </span>
                    </span>
                    <span className={styles.rankCount}>{kw.count}</span>
                  </button>
                ))}
              </div>
            </Card>

            <Card
              className={styles.panelCard}
              title="关键词趋势"
              desc="按发布月份统计（1–6 月）"
              data-reveal
              style={{ '--reveal-delay': '90ms' }}
            >
              <div className={styles.trendChart}>
                {keywordTrend.map((item) => (
                  <div key={item.month} className={styles.trendItem}>
                    <span className={styles.trendValue}>{item.count}</span>
                    <div className={styles.trendTrack}>
                      <div
                        className={styles.trendBar}
                        style={{ height: `${Math.max((item.count / maxTrendCount) * 100, 2)}%` }}
                      />
                    </div>
                    <span className={styles.trendLabel}>{item.month}</span>
                  </div>
                ))}
              </div>
            </Card>

            <Card
              className={styles.panelCard}
              title="来源类型分布"
              desc="关联文献的来源构成"
              data-reveal
              style={{ '--reveal-delay': '140ms' }}
            >
              {sourceDistribution.length ? (
                <div className={styles.sourceList}>
                  {sourceDistribution.map((source) => (
                    <div key={source.name} className={styles.sourceItem}>
                      <span className={styles.sourceDot} style={{ background: source.color }} />
                      <span className={styles.sourceName}>{source.name}</span>
                      <span className={styles.sourceCount}>{source.count}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className={styles.emptyNote}>暂无来源数据</p>
              )}
            </Card>

            <Card
              className={styles.panelCard}
              title="业务阶段覆盖"
              desc="关联文献在各阶段的比例"
              data-reveal
              style={{ '--reveal-delay': '190ms' }}
            >
              {stageCoverage.length ? (
                <div className={styles.stageList}>
                  {stageCoverage.map((stage) => (
                    <div key={stage.name} className={styles.stageRow}>
                      <span className={styles.stageName}>{stage.name}</span>
                      <span className={styles.stageTrack}>
                        <span
                          className={styles.stageFill}
                          style={{ width: `${stage.percentage}%` }}
                        />
                      </span>
                      <span className={styles.stagePercent}>{stage.percentage}%</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className={styles.emptyNote}>暂无阶段数据</p>
              )}
            </Card>

            <Card
              className={styles.panelCard}
              title="合规分类分布"
              desc="关联文献的主题归类"
              data-reveal
              style={{ '--reveal-delay': '240ms' }}
            >
              {categoryDistribution.length ? (
                <div className={styles.catList}>
                  {categoryDistribution.map((cat) => (
                    <div key={cat.name} className={styles.catRow}>
                      <span className={styles.catName}>{cat.name}</span>
                      <span className={styles.catTrack}>
                        <span
                          className={styles.catFill}
                          style={{ width: `${(cat.count / maxCategoryCount) * 100}%` }}
                        />
                      </span>
                      <span className={styles.catCount}>{cat.count}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className={styles.emptyNote}>暂无分类数据</p>
              )}
            </Card>

            <Card
              className={styles.panelCard}
              title="区域分布"
              desc="关联文献的地域来源"
              data-reveal
              style={{ '--reveal-delay': '290ms' }}
            >
              {regionDistribution.length ? (
                <div className={styles.regionList}>
                  {regionDistribution.map((region) => (
                    <div key={region.name} className={styles.regionRow}>
                      <span className={styles.regionName}>{region.name}</span>
                      <span className={styles.regionCount}>{region.count}</span>
                      <span className={styles.regionTrack}>
                        <span
                          className={styles.regionFill}
                          style={{ width: `${(region.count / maxRegionCount) * 100}%` }}
                        />
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className={styles.emptyNote}>暂无区域数据</p>
              )}
            </Card>
          </div>
        </div>
      </section>

      <section className={styles.relatedSection}>
        <div className="container">
          <SectionHeading
            eyebrow="RELATED DOCUMENTS"
            title="关联文献"
            description={
              activeKeyword
                ? `与「${activeKeyword}」相关的合规文本，点击任意一行可在文本库中检索。`
                : '选择一个关键词后，这里会展示对应的合规文本。'
            }
            actions={<Badge tone="jade">{relatedDocs.length} 篇</Badge>}
          />

          <div data-reveal>
            <KeywordRelatedList keyword={activeKeyword} docs={relatedDocs} />
          </div>
        </div>
      </section>

      <LibraryFooter />
    </main>
  )
}
