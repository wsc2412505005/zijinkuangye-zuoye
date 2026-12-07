import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import docs from '../data/complianceDocs.json'
import IconGlyph from '../components/library/IconGlyph.jsx'
import LibraryCard from '../components/library/LibraryCard.jsx'
import LibraryFooter from '../components/library/LibraryFooter.jsx'
import LibraryPagination from '../components/library/LibraryPagination.jsx'
import LibrarySidebar from '../components/library/LibrarySidebar.jsx'
import LibraryToolbar from '../components/library/LibraryToolbar.jsx'
import ExportButton from '../components/library/ExportButton.jsx'
import { Button, EmptyState, Field, Modal, PageHero } from '../components/ui/index.js'
import { documentApi } from '../api/document.js'
import { dataSource, refreshDocsFromApi } from '../api/bootstrap.js'
import { useNotificationStore } from '../stores/notification.js'
import styles from './Library.module.css'

const PAGE_SIZE = 3

const RISK_LEVELS = ['高', '中', '低']

const SOURCE_TYPES = ['政策文件', '法律法规', '政策解读', '行业新闻', '企业报告', '国际规则']

const REGIONS = ['海南自贸港', '全国', '全球']

const BUSINESS_STAGES = ['总部布局', '投资设立', '跨境结算', '海外贸易', '供应链管理', '战略规划']

const EMPTY_FORM = {
  title: '',
  sourceType: '政策文件',
  riskLevel: '低',
  category: '合规管理',
  region: '海南自贸港',
  businessStage: '总部布局',
  publishDate: '',
  summary: '',
  excerpt: '',
  analysis: '',
  sourceName: '',
  sourceUrl: '',
  keywords: '',
}

const categoryDefinitions = [
  {
    key: 'all',
    label: '全部文献',
    match: () => true,
  },
  {
    key: 'policy',
    label: '政策法规',
    match: (doc) => doc.sourceType.includes('政策') || doc.sourceType === '法律法规',
  },
  {
    key: 'news',
    label: '行业动态',
    match: (doc) => doc.sourceType.includes('新闻'),
  },
  {
    key: 'corporate',
    label: '企业公告',
    match: (doc) => doc.sourceType.includes('企业'),
  },
  {
    key: 'mining',
    label: '矿业合规专题',
    match: (doc) =>
      ['环保', '供应链', '外汇', '关税', '数据'].some(
        (keyword) => doc.category.includes(keyword) || doc.keywords.join('').includes(keyword),
      ),
  },
  {
    key: 'cross-border',
    label: '跨境投资布局',
    match: (doc) => ['总部布局', '投资设立', '跨境结算', '海外贸易'].some((stage) => doc.businessStage.includes(stage)),
  },
  {
    key: 'esg',
    label: 'ESG与绿色贸易',
    match: (doc) =>
      ['ESG', '环保', '碳', 'CBAM', '社区'].some(
        (keyword) => doc.category.includes(keyword) || doc.keywords.join('').includes(keyword),
      ),
  },
]

const displayTypeMap = {
  政策文件: '政策文件',
  政策解读: '政策解读',
  法律法规: '法律法规',
  行业新闻: '行业新闻',
  企业新闻: '企业新闻',
  企业报告: '企业报告',
  国际规则: '国际规则',
}

const riskToneMap = {
  高: 'danger',
  中: 'warn',
  低: 'jade',
}

function resolveTone(doc) {
  const keywordText = `${doc.category}${doc.keywords.join('')}`

  if (keywordText.includes('数据')) return 'data'
  if (['ESG', '环保', '碳', 'CBAM'].some((keyword) => keywordText.includes(keyword))) return 'esg'
  if (doc.sourceType === '国际规则') return 'global'
  if (doc.sourceType.includes('企业')) return 'corporate'
  if (doc.sourceType.includes('新闻')) return 'news'
  return 'policy'
}

export default function Library() {
  const [searchParams] = useSearchParams()
  const searchParam = searchParams.get('search') || ''

  const [search, setSearch] = useState(searchParam)
  const [activeCategory, setActiveCategory] = useState('all')
  const [activeSource, setActiveSource] = useState('all')
  const [activeRisk, setActiveRisk] = useState('all')
  const [sortOrder, setSortOrder] = useState('desc')
  const [currentPage, setCurrentPage] = useState(1)
  const [expandedId, setExpandedId] = useState(null)
  const [version, setVersion] = useState(0)
  const [formOpen, setFormOpen] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const pageRef = useRef(null)
  const observedMotionElements = useRef(new WeakSet())
  const libraryRevealObserver = useRef(null)

  useEffect(() => {
    setSearch(searchParam)
  }, [searchParam])

  const normalizedDocs = useMemo(
    () =>
      docs.map((doc) => ({
        ...doc,
        displayType: displayTypeMap[doc.sourceType] || doc.sourceType,
        tone: resolveTone(doc),
        tags: doc.keywords.slice(0, 3),
        keywordPreview: doc.keywords.slice(0, 4).join(', '),
        dateLabel: doc.publishDate,
        searchableText: [
          doc.title,
          doc.sourceType,
          doc.region,
          doc.country,
          doc.businessStage,
          doc.category,
          doc.riskLevel,
          doc.summary,
          doc.excerpt,
          doc.analysis,
          doc.sourceName,
          ...doc.keywords,
        ]
          .join(' ')
          .toLowerCase(),
      })),
    // docs 为接口返回后原地替换的共享数组，version 变化时重新计算
    [version],
  )

  const query = search.trim().toLowerCase()

  const searchScopedDocs = useMemo(
    () => normalizedDocs.filter((doc) => !query || doc.searchableText.includes(query)),
    [normalizedDocs, query],
  )

  const activeCategoryConfig = useMemo(
    () => categoryDefinitions.find((category) => category.key === activeCategory) || categoryDefinitions[0],
    [activeCategory],
  )

  const categoryOptions = useMemo(() => {
    const pool = searchScopedDocs.filter(
      (doc) =>
        (activeRisk === 'all' || doc.riskLevel === activeRisk) &&
        (activeSource === 'all' || doc.sourceType === activeSource),
    )

    return categoryDefinitions.map((category) => ({
      key: category.key,
      label: category.label,
      count: pool.filter(category.match).length,
    }))
  }, [searchScopedDocs, activeRisk, activeSource])

  const sourceOptions = useMemo(() => {
    const pool = searchScopedDocs.filter(
      (doc) =>
        activeCategoryConfig.match(doc) && (activeRisk === 'all' || doc.riskLevel === activeRisk),
    )

    const counts = new Map()
    pool.forEach((doc) => {
      counts.set(doc.sourceType, (counts.get(doc.sourceType) || 0) + 1)
    })

    return [
      { key: 'all', label: '全部来源', count: pool.length },
      ...[...counts.entries()].map(([label, count]) => ({ key: label, label, count })),
    ]
  }, [searchScopedDocs, activeCategoryConfig, activeRisk])

  const riskOptions = useMemo(() => {
    const pool = searchScopedDocs.filter(
      (doc) =>
        activeCategoryConfig.match(doc) &&
        (activeSource === 'all' || doc.sourceType === activeSource),
    )

    return [
      { key: 'all', label: '全部等级', count: pool.length },
      ...RISK_LEVELS.map((level) => ({
        key: level,
        label: `${level}风险`,
        count: pool.filter((doc) => doc.riskLevel === level).length,
      })),
    ]
  }, [searchScopedDocs, activeCategoryConfig, activeSource])

  const filteredDocs = useMemo(
    () =>
      normalizedDocs
        .filter((doc) => activeCategoryConfig.match(doc))
        .filter((doc) => activeRisk === 'all' || doc.riskLevel === activeRisk)
        .filter((doc) => activeSource === 'all' || doc.sourceType === activeSource)
        .filter((doc) => !query || doc.searchableText.includes(query))
        .sort((left, right) => {
          const leftTime = new Date(left.publishDate).getTime()
          const rightTime = new Date(right.publishDate).getTime()
          return sortOrder === 'desc' ? rightTime - leftTime : leftTime - rightTime
        }),
    [normalizedDocs, activeCategoryConfig, activeRisk, activeSource, query, sortOrder],
  )

  const totalPages = Math.max(1, Math.ceil(filteredDocs.length / PAGE_SIZE))

  const pagedDocs = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE
    return filteredDocs.slice(start, start + PAGE_SIZE)
  }, [filteredDocs, currentPage])

  const listMotionKey = [activeCategory, activeSource, activeRisk, sortOrder, currentPage, search.trim()].join('|')

  const insight = useMemo(
    () => ({
      total: normalizedDocs.length,
      sourceTypes: new Set(normalizedDocs.map((doc) => doc.sourceType)).size,
      highRisk: normalizedDocs.filter((doc) => doc.riskLevel === '高').length,
    }),
    [normalizedDocs],
  )

  const activeFilterLabel = [
    activeCategoryConfig.label,
    activeRisk === 'all' ? null : `${activeRisk}风险`,
    activeSource === 'all' ? null : activeSource,
  ]
    .filter(Boolean)
    .join(' · ')

  useEffect(() => {
    setCurrentPage(1)
    setExpandedId(null)
  }, [search, activeCategory, activeSource, activeRisk, sortOrder])

  useEffect(() => {
    setCurrentPage((page) => (page > totalPages ? totalPages : page))
  }, [totalPages])

  useEffect(() => {
    setupLibraryMotion()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listMotionKey])

  useEffect(
    () => () => {
      libraryRevealObserver.current?.disconnect()
    },
    [],
  )

  function setupLibraryMotion() {
    if (typeof window === 'undefined') return

    const root = pageRef.current
    if (!root) return

    const targets = root.querySelectorAll(`.${styles.libraryMotion}`)
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const canObserve = 'IntersectionObserver' in window

    if (reduceMotion || !canObserve) {
      targets.forEach((element) => element.classList.add(styles.isVisible))
      return
    }

    if (!libraryRevealObserver.current) {
      libraryRevealObserver.current = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return
            entry.target.classList.add(styles.isVisible)
            libraryRevealObserver.current?.unobserve(entry.target)
          })
        },
        {
          threshold: 0.12,
          rootMargin: '80px 0px 80px 0px',
        },
      )
    }

    targets.forEach((element) => {
      if (!(element instanceof HTMLElement) || observedMotionElements.current.has(element)) return
      observedMotionElements.current.add(element)
      libraryRevealObserver.current.observe(element)
    })
  }

  function selectCategory(categoryKey) {
    setActiveCategory(categoryKey)
    setCurrentPage(1)
    setExpandedId(null)
  }

  function selectSource(sourceKey) {
    setActiveSource(sourceKey)
    setCurrentPage(1)
    setExpandedId(null)
  }

  function selectRisk(riskKey) {
    setActiveRisk(riskKey)
    setCurrentPage(1)
    setExpandedId(null)
  }

  function toggleSort() {
    setSortOrder((order) => (order === 'desc' ? 'asc' : 'desc'))
    setCurrentPage(1)
    setExpandedId(null)
  }

  function resetFilters() {
    setActiveCategory('all')
    setActiveSource('all')
    setActiveRisk('all')
    setSearch('')
    setCurrentPage(1)
    setExpandedId(null)
  }

  function setPage(page) {
    setCurrentPage(Math.min(Math.max(page, 1), totalPages))
    setExpandedId(null)
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  function toggleDetail(id) {
    setExpandedId((current) => (current === id ? null : id))
  }

  function openForm() {
    setForm(EMPTY_FORM)
    setFormOpen(true)
  }

  function updateField(field) {
    return (event) => setForm((current) => ({ ...current, [field]: event.target.value }))
  }

  async function handleCreate(event) {
    event.preventDefault()

    if (!form.title.trim()) {
      useNotificationStore.getState().warning('请填写文献标题')
      return
    }

    setSaving(true)
    try {
      const created = await documentApi.create({
        ...form,
        keywords: form.keywords
          .split(/[,，;；\s]+/)
          .map((keyword) => keyword.trim())
          .filter(Boolean),
      })
      await refreshDocsFromApi()
      setVersion((value) => value + 1)
      setFormOpen(false)
      setForm(EMPTY_FORM)
      setCurrentPage(1)
      useNotificationStore.getState().success(`已写入数据库：${created.title}`)
    } catch (error) {
      useNotificationStore.getState().error(error.response?.data?.message || '新增失败，请稍后重试')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(doc) {
    if (!window.confirm(`确定从数据库删除《${doc.title}》？`)) return

    setDeletingId(doc.id)
    try {
      await documentApi.remove(doc.id)
      await refreshDocsFromApi()
      setVersion((value) => value + 1)
      setExpandedId(null)
      useNotificationStore.getState().success('已从数据库删除该文献')
    } catch (error) {
      useNotificationStore.getState().error(error.response?.data?.message || '删除失败，请稍后重试')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <main className={styles.page} ref={pageRef}>
      <PageHero
        className={styles.hero}
        eyebrow="COMPLIANCE LIBRARY"
        title="合规文本库"
        description="汇聚跨境矿业相关政策法规、行业动态与企业公告，构建全面的合规知识体系。"
        actions={<ExportButton />}
        meta={[
          { label: '收录文献', value: `${insight.total} 篇` },
          { label: '来源类型', value: `${insight.sourceTypes} 种` },
          { label: '高风险数量', value: `${insight.highRisk} 篇` },
        ]}
      />

      <section className={styles.body} aria-label="合规文本检索">
        <div className={`container ${styles.layout}`}>
          <LibrarySidebar
            categories={categoryOptions}
            sources={sourceOptions}
            risks={riskOptions}
            activeCategory={activeCategory}
            activeSource={activeSource}
            activeRisk={activeRisk}
            insight={insight}
            onSelectCategory={selectCategory}
            onSelectSource={selectSource}
            onSelectRisk={selectRisk}
            onReset={resetFilters}
          />

          <div className={styles.results}>
            <div className={styles.resultsBar}>
              <div className={styles.searchField}>
                <IconGlyph name="search" className={styles.searchIcon} />
                <input
                  type="search"
                  aria-label="搜索合规文本"
                  placeholder="搜索标题、关键词、地区或风险..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
                {search && (
                  <button
                    type="button"
                    className={styles.clearSearch}
                    aria-label="清除搜索"
                    onClick={() => setSearch('')}
                  >
                    <IconGlyph name="x" />
                  </button>
                )}
              </div>

              <LibraryToolbar
                total={normalizedDocs.length}
                filteredTotal={filteredDocs.length}
                activeLabel={activeFilterLabel}
                sortOrder={sortOrder}
                dataSource={dataSource.mode}
                onReset={resetFilters}
                onToggleSort={toggleSort}
                onCreate={openForm}
              />
            </div>

            <div className={styles.mobileFilters}>
              <div className={styles.chipGroup}>
                <span className={styles.chipLabel}>来源类型</span>
                <div className={styles.chipRow}>
                  {sourceOptions.map((source) => (
                    <button
                      key={source.key}
                      type="button"
                      aria-pressed={activeSource === source.key}
                      className={[styles.chip, activeSource === source.key && styles.chipActive]
                        .filter(Boolean)
                        .join(' ')}
                      onClick={() => selectSource(source.key)}
                    >
                      {source.label}
                      <span className={styles.chipCount}>{source.count}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.chipGroup}>
                <span className={styles.chipLabel}>风险等级</span>
                <div className={styles.chipRow}>
                  {riskOptions.map((risk) => (
                    <button
                      key={risk.key}
                      type="button"
                      aria-pressed={activeRisk === risk.key}
                      className={[styles.chip, activeRisk === risk.key && styles.chipActive]
                        .filter(Boolean)
                        .join(' ')}
                      onClick={() => selectRisk(risk.key)}
                    >
                      {risk.label}
                      <span className={styles.chipCount}>{risk.count}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.chipGroup}>
                <span className={styles.chipLabel}>主题分类</span>
                <div className={styles.chipRow}>
                  {categoryOptions.map((category) => (
                    <button
                      key={category.key}
                      type="button"
                      aria-pressed={activeCategory === category.key}
                      className={[styles.chip, activeCategory === category.key && styles.chipActive]
                        .filter(Boolean)
                        .join(' ')}
                      onClick={() => selectCategory(category.key)}
                    >
                      {category.label}
                      <span className={styles.chipCount}>{category.count}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {pagedDocs.length > 0 ? (
              <div key={`list-${listMotionKey}`} className={styles.documentList}>
                {pagedDocs.map((doc, index) => (
                  <div
                    key={doc.id}
                    className={[styles.documentMotionItem, styles.libraryMotion, styles.revealDocument]
                      .filter(Boolean)
                      .join(' ')}
                    style={{ '--library-delay': `${Math.min(index * 92, 260)}ms` }}
                  >
                    <LibraryCard
                      doc={doc}
                      expanded={expandedId === doc.id}
                      onToggleDetail={toggleDetail}
                      onDelete={handleDelete}
                      deleting={deletingId === doc.id}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <section key={`empty-${listMotionKey}`} className={styles.emptyState}>
                <EmptyState
                  icon={<IconGlyph name="book-open" />}
                  title="没有找到匹配文本"
                  description="可以换一个关键词，或者点击 Filter 回到全部资料。"
                  action={
                    <Button variant="outline" size="sm" onClick={resetFilters}>
                      查看全部资料
                    </Button>
                  }
                />
              </section>
            )}

            <LibraryPagination
              className={[styles.libraryMotion, styles.revealPagination].filter(Boolean).join(' ')}
              currentPage={currentPage}
              totalPages={totalPages}
              onChange={setPage}
            />
          </div>
        </div>
      </section>

      <span id="classification" className={styles.anchorTarget}></span>
      <span id="keyword-analysis" className={styles.anchorTarget}></span>
      <LibraryFooter />

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title="新增合规文献"
        subtitle="提交后经 Node.js 接口写入 SQLite 数据库，列表会重新从后端加载"
        size="lg"
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setFormOpen(false)}>
              取消
            </Button>
            <Button type="submit" form="create-doc-form" size="sm" disabled={saving}>
              {saving ? '写入中…' : '写入数据库'}
            </Button>
          </>
        }
      >
        <form id="create-doc-form" className={styles.createForm} onSubmit={handleCreate}>
          <Field label="文献标题" required htmlFor="doc-title" className={styles.formSpan}>
            <input
              id="doc-title"
              type="text"
              maxLength={120}
              value={form.title}
              onChange={updateField('title')}
              placeholder="例如：海南自贸港跨境数据流动合规指引"
            />
          </Field>

          <Field label="信息来源类型" htmlFor="doc-source">
            <select id="doc-source" value={form.sourceType} onChange={updateField('sourceType')}>
              {SOURCE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </Field>

          <Field label="风险等级" htmlFor="doc-risk">
            <select id="doc-risk" value={form.riskLevel} onChange={updateField('riskLevel')}>
              {RISK_LEVELS.map((level) => (
                <option key={level} value={level}>
                  {level}风险
                </option>
              ))}
            </select>
          </Field>

          <Field label="合规分类" htmlFor="doc-category">
            <input
              id="doc-category"
              type="text"
              value={form.category}
              onChange={updateField('category')}
              placeholder="如：数据合规"
            />
          </Field>

          <Field label="适用区域" htmlFor="doc-region">
            <select id="doc-region" value={form.region} onChange={updateField('region')}>
              {REGIONS.map((region) => (
                <option key={region} value={region}>
                  {region}
                </option>
              ))}
            </select>
          </Field>

          <Field label="业务阶段" htmlFor="doc-stage">
            <select id="doc-stage" value={form.businessStage} onChange={updateField('businessStage')}>
              {BUSINESS_STAGES.map((stage) => (
                <option key={stage} value={stage}>
                  {stage}
                </option>
              ))}
            </select>
          </Field>

          <Field label="发布日期" htmlFor="doc-date">
            <input id="doc-date" type="date" value={form.publishDate} onChange={updateField('publishDate')} />
          </Field>

          <Field label="关键词" hint="多个关键词用逗号分隔" htmlFor="doc-keywords">
            <input
              id="doc-keywords"
              type="text"
              value={form.keywords}
              onChange={updateField('keywords')}
              placeholder="海南自贸港, 数据合规"
            />
          </Field>

          <Field label="发布机构" htmlFor="doc-source-name">
            <input
              id="doc-source-name"
              type="text"
              value={form.sourceName}
              onChange={updateField('sourceName')}
              placeholder="如：海南省人民政府"
            />
          </Field>

          <Field label="原文链接" htmlFor="doc-source-url">
            <input
              id="doc-source-url"
              type="url"
              value={form.sourceUrl}
              onChange={updateField('sourceUrl')}
              placeholder="https://"
            />
          </Field>

          <Field label="内容摘要" className={styles.formSpan} htmlFor="doc-summary">
            <textarea id="doc-summary" rows={3} value={form.summary} onChange={updateField('summary')} />
          </Field>

          <Field label="原文要点" className={styles.formSpan} htmlFor="doc-excerpt">
            <textarea id="doc-excerpt" rows={2} value={form.excerpt} onChange={updateField('excerpt')} />
          </Field>

          <Field label="合规影响分析" className={styles.formSpan} htmlFor="doc-analysis">
            <textarea id="doc-analysis" rows={3} value={form.analysis} onChange={updateField('analysis')} />
          </Field>
        </form>
      </Modal>
    </main>
  )
}
