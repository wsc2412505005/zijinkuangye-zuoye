﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿import { useEffect, useMemo, useRef, useState } from 'react'
import IconGlyph from '../components/library/IconGlyph.jsx'
import LibraryFooter from '../components/library/LibraryFooter.jsx'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Field,
  Modal,
  PageHero,
  SectionHeading,
  Stat
} from '../components/ui/index.js'
import { useNotificationStore } from '../stores/notification'
import styles from './PolicyTracker.module.css'

// 关键词建议
const KEYWORD_SUGGESTIONS = [
  '环保法规', '矿业权', '安全生产', '税收优惠', '自贸港政策',
  'ESG披露', '数据合规', '跨境结算', '土地政策', '能源管理',
  '碳排放', '水资源保护', '矿山复垦', '尾矿处理', '安全评估'
]

const NOTIFICATION_OPTIONS = [
  { label: '系统通知', value: 'system' },
  { label: '邮件通知', value: 'email' },
  { label: '短信通知', value: 'sms' }
]

const NOTIFICATION_ICONS = {
  system: 'bell',
  email: 'mail',
  sms: 'phone'
}

const FREQUENCY_OPTIONS = [
  { label: '实时', value: 'realtime' },
  { label: '每日', value: 'daily' },
  { label: '每周', value: 'weekly' }
]

const TIME_PERIODS = [
  { label: '今天', value: 'today' },
  { label: '本周', value: 'week' },
  { label: '本月', value: 'month' },
  { label: '全部', value: 'all' }
]

const RECOMMENDATIONS = [
  { keyword: '环保法规', description: '最新环境保护法律法规动态', icon: 'globe', subscriberCount: 128 },
  { keyword: '矿业权改革', description: '矿业权出让、转让政策变化', icon: 'database', subscriberCount: 95 },
  { keyword: '安全生产', description: '矿山安全生产标准更新', icon: 'shield', subscriberCount: 156 },
  { keyword: '税收优惠', description: '海南自贸港税收优惠政策', icon: 'trending-up', subscriberCount: 203 },
  { keyword: 'ESG披露', description: '环境、社会和治理信息披露', icon: 'pie-chart', subscriberCount: 87 },
  { keyword: '数据跨境', description: '数据出境安全评估要求', icon: 'link', subscriberCount: 64 }
]

const PERIOD_HOURS = {
  today: 24,
  week: 24 * 7,
  month: 24 * 30
}

const timeAgoToHours = (timeAgo) => {
  const match = String(timeAgo).match(/(\d+)\s*(小时|天|周|月)/)
  if (!match) return Number.POSITIVE_INFINITY
  const unitHours = { 小时: 1, 天: 24, 周: 24 * 7, 月: 24 * 30 }
  return Number(match[1]) * unitHours[match[2]]
}

const getUpdateToneClass = (update) => {
  const tags = update.keywords.join(' ')
  if (['安全生产', '安全评估', '尾矿处理'].some((keyword) => tags.includes(keyword))) return 'dotDanger'
  if (['环保法规', '矿山复垦', '碳排放', '水资源保护', 'ESG披露'].some((keyword) => tags.includes(keyword))) return 'dotJade'
  return 'dotGold'
}

const POLICY_UPDATES = [
  {
    id: 1,
    title: '《矿产资源法实施条例》修订草案发布',
    summary: '自然资源部发布矿产资源法实施条例修订草案，涉及矿业权出让方式、开采许可程序等重大调整。',
    source: '自然资源部',
    timeAgo: '2小时前',
    keywords: ['矿业权', '矿产资源法'],
  },
  {
    id: 2,
    title: '海南省发布2026年生态环境保护工作要点',
    summary: '海南省生态环境厅发布年度环保工作要点，明确矿山生态修复、废水排放等具体要求。',
    source: '海南省生态环境厅',
    timeAgo: '5小时前',
    keywords: ['环保法规', '自贸港政策'],
  },
  {
    id: 3,
    title: '矿山安全生产标准化管理办法修订',
    summary: '应急管理部修订矿山安全生产标准化评审标准，新增双重预防机制考核指标。',
    source: '应急管理部',
    timeAgo: '1天前',
    keywords: ['安全生产'],
  },
  {
    id: 4,
    title: '海南自贸港企业所得税优惠目录扩展',
    summary: '财政部扩展海南自贸港企业所得税优惠目录，矿业勘探服务纳入15%优惠范围。',
    source: '财政部',
    timeAgo: '2天前',
    keywords: ['税收优惠', '自贸港政策'],
  },
  {
    id: 5,
    title: '上市公司可持续发展信息披露指引发布',
    summary: '证监会发布可持续发展信息披露指引，要求上市公司加强ESG信息强制性披露。',
    source: '中国证监会',
    timeAgo: '3天前',
    keywords: ['ESG披露'],
  },
  {
    id: 6,
    title: '矿山生态修复基金管理办法征求意见',
    summary: '生态环境部就矿山生态修复基金管理办法公开征求意见，明确基金计提和使用标准。',
    source: '生态环境部',
    timeAgo: '4天前',
    keywords: ['矿山复垦', '环保法规'],
  },
  {
    id: 7,
    title: '矿产资源储量评审备案管理办法更新',
    summary: '自然资源部更新储量评审备案管理要求，简化中小型矿山评审程序。',
    source: '自然资源部',
    timeAgo: '5天前',
    keywords: ['矿业权', '矿产资源法'],
  },
  {
    id: 8,
    title: '尾矿库安全监督管理规定修订',
    summary: '应急管理部修订尾矿库安全监管规定，强化在线监测和汛期安全防范要求。',
    source: '应急管理部',
    timeAgo: '6天前',
    keywords: ['尾矿处理', '安全生产'],
  },
  {
    id: 9,
    title: '海南自贸港数据跨境流动试点扩围',
    summary: '海南省扩展数据跨境流动试点范围，新增矿业数据传输便利化政策。',
    source: '海南省发改委',
    timeAgo: '1周前',
    keywords: ['数据跨境', '自贸港政策'],
  },
  {
    id: 10,
    title: '矿山建设项目安全设施设计审查规范',
    summary: '应急管理部发布安全设施设计审查规范，明确地下矿山和露天矿山差异化要求。',
    source: '应急管理部',
    timeAgo: '1周前',
    keywords: ['安全生产', '安全评估'],
  },
  {
    id: 11,
    title: '矿产资源节约与综合利用鼓励政策',
    summary: '工信部发布矿产资源综合利用激励政策，对低品位矿利用给予税收优惠。',
    source: '工信部',
    timeAgo: '1周前',
    keywords: ['税收优惠', '矿业权'],
  },
  {
    id: 12,
    title: '海洋矿产资源勘探开发管理规定发布',
    summary: '自然资源部发布深海采矿管理规定，明确海洋矿产资源勘查开发许可程序。',
    source: '自然资源部',
    timeAgo: '2周前',
    keywords: ['矿业权', '水资源保护'],
  },
  {
    id: 13,
    title: '矿山地质环境保护与土地复垦方案编制规范',
    summary: '自然资源部更新复垦方案编制技术要求，强化生态修复验收标准。',
    source: '自然资源部',
    timeAgo: '2周前',
    keywords: ['矿山复垦', '环保法规'],
  },
  {
    id: 14,
    title: '矿业权出让收益征收管理暂行办法',
    summary: '财政部完善矿业权出让收益征收机制，调整砂石土类矿种征收标准。',
    source: '财政部',
    timeAgo: '2周前',
    keywords: ['矿业权', '土地政策'],
  },
  {
    id: 15,
    title: '高危行业安全生产责任保险实施办法',
    summary: '应急管理部推行安全生产责任保险，矿山企业强制投保范围扩大。',
    source: '应急管理部',
    timeAgo: '2周前',
    keywords: ['安全生产', '安全评估'],
  },
  {
    id: 16,
    title: '矿产资源规划编制技术规程修订',
    summary: '自然资源部修订规划编制规程，优化矿产资源开发布局和总量调控。',
    source: '自然资源部',
    timeAgo: '3周前',
    keywords: ['矿业权', '矿产资源法'],
  },
  {
    id: 17,
    title: '碳排放权交易管理暂行条例发布',
    summary: '国务院发布碳排放权交易条例，涉矿企业碳排放核算要求更加严格。',
    source: '国务院',
    timeAgo: '3周前',
    keywords: ['碳排放', '环保法规'],
  },
  {
    id: 18,
    title: '水资源论证管理办法修订',
    summary: '水利部修订水资源论证管理办法，矿山取水许可审批程序简化。',
    source: '水利部',
    timeAgo: '3周前',
    keywords: ['水资源保护', '能源管理'],
  },
  {
    id: 19,
    title: '矿业权信息公示公开管理办法',
    summary: '自然资源部完善矿业权信息公开制度，强化社会监督和信用管理。',
    source: '自然资源部',
    timeAgo: '1月前',
    keywords: ['矿业权', '数据合规'],
  },
  {
    id: 20,
    title: '危险化学品安全生产许可证管理办法',
    summary: '应急管理部更新危化品许可证管理，矿区危化品仓储安全标准提高。',
    source: '应急管理部',
    timeAgo: '1月前',
    keywords: ['安全生产', '安全评估'],
  },
  {
    id: 21,
    title: '土地使用权出让收入征收使用管理办法',
    summary: '财政部规范土地使用权出让收入管理，采矿用地出让收益分配调整。',
    source: '财政部',
    timeAgo: '1月前',
    keywords: ['土地政策', '税收优惠'],
  },
  {
    id: 22,
    title: '绿色矿山建设规范发布实施',
    summary: '自然资源部发布绿色矿山建设国家标准，明确矿区生态修复考核指标。',
    source: '自然资源部',
    timeAgo: '1月前',
    keywords: ['矿山复垦', '环保法规', 'ESG披露'],
  },
  {
    id: 23,
    title: '矿业权评估机构监督管理规定',
    summary: '自然资源部加强评估机构监管，建立评估质量抽查和惩戒机制。',
    source: '自然资源部',
    timeAgo: '1月前',
    keywords: ['矿业权', '数据合规'],
  },
  {
    id: 24,
    title: '矿山特种作业人员安全技术培训考核办法',
    summary: '应急管理部规范特种作业培训，矿山爆破和通风作业要求提高。',
    source: '应急管理部',
    timeAgo: '1月前',
    keywords: ['安全生产', '安全评估'],
  },
  {
    id: 25,
    title: '环境保护税征收管理办法',
    summary: '税务总局完善环境保护税征管，矿山废水和固体废物排放税负调整。',
    source: '税务总局',
    timeAgo: '1月前',
    keywords: ['税收优惠', '环保法规', '水资源保护'],
  },
  {
    id: 26,
    title: '能源消费总量控制实施方案',
    summary: '发改委下达能源消费双控目标，矿业企业能耗考核指标更加严格。',
    source: '发改委',
    timeAgo: '1月前',
    keywords: ['能源管理', '碳排放'],
  },
  {
    id: 27,
    title: '矿产资源开发利用水平评估办法',
    summary: '自然资源部建立开发利用水平评估制度，推广先进适用技术。',
    source: '自然资源部',
    timeAgo: '2月前',
    keywords: ['矿业权', '能源管理'],
  },
  {
    id: 28,
    title: '尾矿综合利用产品增值税即征即退政策',
    summary: '财政部延续尾矿综合利用税收优惠，废石和废渣利用产品享受退税。',
    source: '财政部',
    timeAgo: '2月前',
    keywords: ['税收优惠', '尾矿处理'],
  },
  {
    id: 29,
    title: '矿山粉尘危害防治工作规范',
    summary: '国家卫健委发布粉尘防治规范，矿山职业健康监护要求更加细化。',
    source: '国家卫健委',
    timeAgo: '2月前',
    keywords: ['安全生产', '安全评估'],
  },
  {
    id: 30,
    title: '矿业权出让网上交易规则',
    summary: '自然资源部推行矿业权网上出让，竞买人资格审核流程优化。',
    source: '自然资源部',
    timeAgo: '2月前',
    keywords: ['矿业权', '数据跨境'],
  },
  {
    id: 31,
    title: '矿山环境恢复治理基金计提使用办法',
    summary: '财政部完善矿山环境治理基金制度，明确基金计提比例和使用范围。',
    source: '财政部',
    timeAgo: '2月前',
    keywords: ['矿山复垦', '环保法规'],
  },
  {
    id: 32,
    title: '上市公司环境信息披露格式准则',
    summary: '证监会修订环境信息披露准则，矿业上市公司需披露污染物排放数据。',
    source: '中国证监会',
    timeAgo: '2月前',
    keywords: ['ESG披露', '环保法规'],
  },
  {
    id: 33,
    title: '矿产资源储量统计管理办法',
    summary: '自然资源部规范储量统计工作，建立储量动态监测和信息共享机制。',
    source: '自然资源部',
    timeAgo: '2月前',
    keywords: ['矿业权', '数据合规'],
  },
  {
    id: 34,
    title: '生产安全事故应急救援条例',
    summary: '国务院完善应急救援制度，矿山事故应急救援预案要求更加具体。',
    source: '国务院',
    timeAgo: '2月前',
    keywords: ['安全生产', '安全评估'],
  },
  {
    id: 35,
    title: '土地复垦质量控制标准修订',
    summary: '自然资源部更新复垦质量标准，土壤重构和植被恢复要求更加严格。',
    source: '自然资源部',
    timeAgo: '3月前',
    keywords: ['矿山复垦', '土地政策'],
  },
  {
    id: 36,
    title: '矿业权抵押备案登记管理办法',
    summary: '自然资源部完善矿业权抵押制度，明确抵押登记程序和注销条件。',
    source: '自然资源部',
    timeAgo: '3月前',
    keywords: ['矿业权', '数据合规'],
  },
  {
    id: 37,
    title: '用能权交易试点方案扩展',
    summary: '发改委扩展用能权交易试点，高耗能矿山企业纳入交易范围。',
    source: '发改委',
    timeAgo: '3月前',
    keywords: ['能源管理', '碳排放'],
  },
  {
    id: 38,
    title: '矿山隐蔽致灾因素普查规范',
    summary: '应急管理部发布致灾因素普查规范，水害和火灾隐患排查要求提高。',
    source: '应急管理部',
    timeAgo: '3月前',
    keywords: ['安全生产', '安全评估'],
  },
  {
    id: 39,
    title: '矿产资源节约与综合利用专项管理办法',
    summary: '自然资源部设立综合利用专项资金，支持低品位矿和共伴生矿利用项目。',
    source: '自然资源部',
    timeAgo: '3月前',
    keywords: ['矿业权', '能源管理'],
  },
  {
    id: 40,
    title: '企业环境信用评价管理办法',
    summary: '生态环境部完善信用评价制度，矿山企业环保信用等级直接影响融资。',
    source: '生态环境部',
    timeAgo: '3月前',
    keywords: ['ESG披露', '环保法规'],
  },
  {
    id: 41,
    title: '矿业权市场主体信用监管办法',
    summary: '自然资源部建立信用监管机制，严重失信企业限制参与矿业权出让。',
    source: '自然资源部',
    timeAgo: '3月前',
    keywords: ['矿业权', '数据合规'],
  },
  {
    id: 42,
    title: '矿山在用设备检测检验管理办法',
    summary: '应急管理部规范设备检测制度，提升运输和通风设备检验频次。',
    source: '应急管理部',
    timeAgo: '3月前',
    keywords: ['安全生产', '安全评估'],
  },
  {
    id: 43,
    title: '海域使用权出让管理办法',
    summary: '自然资源部完善海域使用管理，海底采矿用地出让程序更加规范。',
    source: '自然资源部',
    timeAgo: '4月前',
    keywords: ['土地政策', '水资源保护'],
  },
  {
    id: 44,
    title: '一般工业固体废物贮存处置场管理规范',
    summary: '生态环境部发布固废处置场规范，尾矿库纳入一般固废管理范畴。',
    source: '生态环境部',
    timeAgo: '4月前',
    keywords: ['尾矿处理', '环保法规'],
  },
  {
    id: 45,
    title: '矿业权竞争出让程序规定',
    summary: '自然资源部规范竞争出让程序，招标拍卖挂牌方式和评审标准明确。',
    source: '自然资源部',
    timeAgo: '4月前',
    keywords: ['矿业权', '数据合规'],
  },
  {
    id: 46,
    title: '矿山救护队资质认定管理办法',
    summary: '应急管理部规范救护队资质，中型和小型矿山救护力量配置要求明确。',
    source: '应急管理部',
    timeAgo: '4月前',
    keywords: ['安全生产', '安全评估'],
  },
  {
    id: 47,
    title: '矿业权人勘查开采信息公示办法',
    summary: '自然资源部完善信息公示制度，矿产资源和环境恢复信息需按期公开。',
    source: '自然资源部',
    timeAgo: '4月前',
    keywords: ['矿业权', 'ESG披露'],
  },
  {
    id: 48,
    title: '矿产资源权益金制度改革实施方案',
    summary: '国务院推进权益金改革，出让收益和占用费征收比例调整。',
    source: '国务院',
    timeAgo: '4月前',
    keywords: ['矿业权', '税收优惠'],
  },
  {
    id: 49,
    title: '矿业秩序专项整顿行动方案',
    summary: '自然资源部开展秩序整顿，打击无证开采和越界开采违法行为。',
    source: '自然资源部',
    timeAgo: '5月前',
    keywords: ['矿业权', '安全评估'],
  },
  {
    id: 50,
    title: '矿产资源开发利用统计调查制度',
    summary: '自然资源部完善统计制度，矿山产量和产值报送要求更加规范。',
    source: '自然资源部',
    timeAgo: '5月前',
    keywords: ['矿业权', '数据合规'],
  }
]

const PAGE_SIZE = 3

const getFrequencyLabel = (freq) => {
  const labels = { realtime: '实时', daily: '每日', weekly: '每周' }
  return labels[freq] || '实时'
}

const getNotificationLabel = (type) => {
  const labels = { system: '系统通知', email: '邮件通知', sms: '短信通知' }
  return labels[type] || '系统通知'
}

const formatDate = (dateStr) => {
  const date = new Date(dateStr)
  return `${date.getMonth() + 1}/${date.getDate()}`
}

const formatDateTime = (dateStr) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hour = String(date.getHours()).padStart(2, '0')
  const minute = String(date.getMinutes()).padStart(2, '0')
  return `${year}-${month}-${day} ${hour}:${minute}`
}

export default function PolicyTracker() {
  const [subscriptions, setSubscriptions] = useState([])

  const [newKeyword, setNewKeyword] = useState('')
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [notificationType, setNotificationType] = useState('system')
  const [frequency, setFrequency] = useState('realtime')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedIds, setSelectedIds] = useState([])

  const [showEditModal, setShowEditModal] = useState(false)
  const [editingSubId, setEditingSubId] = useState(null)
  const [editKeyword, setEditKeyword] = useState('')
  const [editNotificationType, setEditNotificationType] = useState('system')
  const [editFrequency, setEditFrequency] = useState('realtime')

  const [showDetailModal, setShowDetailModal] = useState(false)
  const [detailSubId, setDetailSubId] = useState(null)

  const [selectedPeriod, setSelectedPeriod] = useState('week')
  const [currentPage, setCurrentPage] = useState(1)

  const inputRef = useRef(null)
  const suggestionWrapRef = useRef(null)
  const scrollBoxRef = useRef(null)
  const listWrapRef = useRef(null)
  const scrollTimerRef = useRef(null)
  const draggingRef = useRef(false)
  const dragStartYRef = useRef(0)
  const dragStartTopRef = useRef(0)
  const skipPeriodEffectRef = useRef(true)
  const skipPageEffectRef = useRef(true)
  const totalPageRef = useRef(1)

  const filteredUpdates = useMemo(() => {
    if (selectedPeriod === 'all') return POLICY_UPDATES
    const limit = PERIOD_HOURS[selectedPeriod]
    return POLICY_UPDATES.filter((update) => timeAgoToHours(update.timeAgo) <= limit)
  }, [selectedPeriod])

  const totalPage = Math.max(1, Math.ceil(filteredUpdates.length / PAGE_SIZE))
  totalPageRef.current = totalPage

  const detailSub = useMemo(
    () => (detailSubId === null ? null : subscriptions.find((s) => s.id === detailSubId) || null),
    [subscriptions, detailSubId]
  )

  const filteredSuggestions = useMemo(() => {
    if (!newKeyword) return []
    return KEYWORD_SUGGESTIONS.filter(
      (k) => k.includes(newKeyword) && !subscriptions.some((s) => s.keyword === k)
    ).slice(0, 5)
  }, [newKeyword, subscriptions])

  const filteredSubscriptions = useMemo(() => {
    if (!searchQuery) return subscriptions
    const query = searchQuery.toLowerCase()
    return subscriptions.filter((s) => s.keyword.toLowerCase().includes(query))
  }, [searchQuery, subscriptions])

  const allSelectedActive = useMemo(
    () =>
      selectedIds.every((id) => {
        const sub = subscriptions.find((s) => s.id === id)
        return sub?.active
      }),
    [selectedIds, subscriptions]
  )

  const activeSubscriptions = useMemo(() => subscriptions.filter((s) => s.active).length, [subscriptions])

  const totalUpdates = useMemo(
    () => subscriptions.reduce((sum, s) => sum + s.updateCount, 0),
    [subscriptions]
  )

  const totalDocuments = useMemo(
    () => subscriptions.reduce((sum, s) => sum + s.documentCount, 0),
    [subscriptions]
  )

  const totalAlerts = useMemo(
    () => subscriptions.reduce((sum, s) => sum + s.alertCount, 0),
    [subscriptions]
  )

  const weeklyUpdates = useMemo(
    () => POLICY_UPDATES.filter((update) => timeAgoToHours(update.timeAgo) <= PERIOD_HOURS.week).length,
    []
  )

  const saveSubscriptions = (list) => {
    localStorage.setItem('policySubscriptions', JSON.stringify(list))
  }

  const showToastMessage = (message, type = 'success') => {
    const notification = useNotificationStore.getState()
    if (type === 'error') notification.error(message)
    else notification.success(message)
  }

  const clearSuggestions = () => {
    setNewKeyword('')
    setShowSuggestions(false)
  }

  const addSubscription = (keywordArg) => {
    const keyword = typeof keywordArg === 'string' ? keywordArg : newKeyword
    if (!keyword.trim()) return

    const isDuplicate = subscriptions.some((s) => s.keyword === keyword)
    if (isDuplicate) {
      showToastMessage('该关键词已订阅', 'error')
      return
    }

    const newSub = {
      id: Date.now(),
      keyword,
      notificationType,
      frequency,
      active: true,
      createdAt: new Date().toISOString(),
      updateCount: Math.floor(Math.random() * 50),
      documentCount: Math.floor(Math.random() * 100),
      alertCount: Math.floor(Math.random() * 10)
    }

    const next = [newSub, ...subscriptions]
    setSubscriptions(next)
    saveSubscriptions(next)
    clearSuggestions()
    showToastMessage('订阅添加成功')
  }

  const selectSuggestion = (suggestion) => {
    setNewKeyword(suggestion)
    setShowSuggestions(false)
    addSubscription(suggestion)
  }

  const removeSubscription = (id) => {
    const next = subscriptions.filter((s) => s.id !== id)
    setSubscriptions(next)
    saveSubscriptions(next)
    setSelectedIds((prev) => prev.filter((i) => i !== id))
    showToastMessage('订阅已删除', 'error')
  }

  const toggleSubscription = (sub) => {
    if (!sub) return
    const nextActive = !sub.active
    const next = subscriptions.map((s) => (s.id === sub.id ? { ...s, active: nextActive } : s))
    setSubscriptions(next)
    saveSubscriptions(next)
    showToastMessage(nextActive ? '订阅已启用' : '订阅已暂停')
  }

  const toggleSelect = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]))
  }

  const batchToggle = () => {
    const next = subscriptions.map((sub) =>
      selectedIds.includes(sub.id) ? { ...sub, active: !allSelectedActive } : sub
    )
    setSubscriptions(next)
    saveSubscriptions(next)

    const nextAllSelectedActive = selectedIds.every((id) => {
      const sub = next.find((s) => s.id === id)
      return sub?.active
    })
    showToastMessage(nextAllSelectedActive ? '已暂停选中订阅' : '已启用选中订阅')
  }

  const batchDelete = () => {
    if (window.confirm(`确定要删除 ${selectedIds.length} 个订阅吗？`)) {
      const next = subscriptions.filter((sub) => !selectedIds.includes(sub.id))
      setSubscriptions(next)
      saveSubscriptions(next)
      setSelectedIds([])
      showToastMessage('选中订阅已删除', 'error')
    }
  }

  const openEditModal = (sub) => {
    if (!sub) return
    setEditingSubId(sub.id)
    setEditKeyword(sub.keyword)
    setEditNotificationType(sub.notificationType)
    setEditFrequency(sub.frequency)
    setShowEditModal(true)
  }

  const closeEditModal = () => {
    setShowEditModal(false)
    setEditingSubId(null)
    setEditKeyword('')
  }

  const saveEdit = () => {
    if (!editKeyword.trim()) return

    if (editingSubId !== null) {
      const next = subscriptions.map((s) =>
        s.id === editingSubId
          ? { ...s, notificationType: editNotificationType, frequency: editFrequency }
          : s
      )
      setSubscriptions(next)
      saveSubscriptions(next)
      showToastMessage('订阅设置已更新')
    } else {
      addSubscription()
    }

    closeEditModal()
  }

  const viewUpdates = (sub) => {
    if (!sub) return
    setDetailSubId(sub.id)
    setShowDetailModal(true)
  }

  const closeDetailModal = () => {
    setShowDetailModal(false)
    setDetailSubId(null)
  }

  const viewPolicy = (update) => {
    showToastMessage(`正在查看政策详情: ${update.title}`)
  }

  const subscribeKeyword = (keyword) => {
    if (!subscriptions.some((s) => s.keyword === keyword)) {
      const newSub = {
        id: Date.now(),
        keyword,
        notificationType: 'system',
        frequency: 'realtime',
        active: true,
        createdAt: new Date().toISOString(),
        updateCount: 0,
        documentCount: 0,
        alertCount: 0
      }
      const next = [newSub, ...subscriptions]
      setSubscriptions(next)
      saveSubscriptions(next)
      showToastMessage(`已订阅: ${keyword}`)
    } else {
      showToastMessage('该关键词已订阅', 'error')
    }
  }

  const quickSubscribe = (rec) => {
    subscribeKeyword(rec.keyword)
  }

  const exportSubscriptions = () => {
    const data = subscriptions.map((s) => s.keyword).join('\n')
    const blob = new Blob([data], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'policy-subscriptions.txt'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    showToastMessage('订阅列表已导出')
  }

  const clearAll = () => {
    if (window.confirm('确定要清空所有订阅吗？')) {
      setSubscriptions([])
      saveSubscriptions([])
      setSelectedIds([])
      showToastMessage('所有订阅已清空', 'error')
    }
  }

  const focusInput = () => {
    inputRef.current?.focus()
  }

  const scrollToPage = (pageIndex) => {
    const box = scrollBoxRef.current
    const firstCard = listWrapRef.current?.children[0]
    if (!box || !firstCard) return
    const cardHeight = firstCard.offsetHeight + 16
    box.scrollTo({
      top: pageIndex * cardHeight * PAGE_SIZE,
      behavior: 'smooth'
    })
  }

  const handleWheelScroll = (event) => {
    event.preventDefault()
    clearTimeout(scrollTimerRef.current)
    const deltaY = event.deltaY
    scrollTimerRef.current = setTimeout(() => {
      if (deltaY > 15) {
        setCurrentPage((prev) => Math.min(prev + 1, totalPageRef.current))
      } else if (deltaY < -15) {
        setCurrentPage((prev) => Math.max(prev - 1, 1))
      }
    }, 80)
  }

  const touchStart = (event) => {
    dragStartYRef.current = event.touches[0].clientY
    dragStartTopRef.current = scrollBoxRef.current ? scrollBoxRef.current.scrollTop : 0
  }

  const touchMove = (event) => {
    const moveY = event.touches[0].clientY
    const diff = dragStartYRef.current - moveY
    clearTimeout(scrollTimerRef.current)
    scrollTimerRef.current = setTimeout(() => {
      if (diff > 40) {
        setCurrentPage((prev) => Math.min(prev + 1, totalPageRef.current))
      } else if (diff < -40) {
        setCurrentPage((prev) => Math.max(prev - 1, 1))
      }
    }, 100)
  }

  const mouseDown = (event) => {
    draggingRef.current = true
    dragStartYRef.current = event.clientY
    dragStartTopRef.current = scrollBoxRef.current ? scrollBoxRef.current.scrollTop : 0
    if (scrollBoxRef.current) scrollBoxRef.current.style.cursor = 'grabbing'
  }

  const mouseMove = (event) => {
    if (!draggingRef.current) return
    const diff = dragStartYRef.current - event.clientY
    if (scrollBoxRef.current) scrollBoxRef.current.scrollTop = dragStartTopRef.current + diff
  }

  const mouseUp = () => {
    if (!draggingRef.current) return
    draggingRef.current = false
    const box = scrollBoxRef.current
    if (box) box.style.cursor = 'grab'
    const firstCard = listWrapRef.current?.children[0]
    if (!box || !firstCard) return
    // 松手自动对齐分页
    const cardHeight = firstCard.offsetHeight + 16
    const pageIndex = Math.round(box.scrollTop / (cardHeight * PAGE_SIZE))
    setCurrentPage(Math.max(1, Math.min(pageIndex + 1, totalPage)))
  }

  // 初始化：读取本地订阅 + 点击空白区域收起关键词建议
  useEffect(() => {
    const saved = localStorage.getItem('policySubscriptions')
    if (saved) {
      setSubscriptions(JSON.parse(saved))
    }

    const handleDocumentClick = (event) => {
      if (suggestionWrapRef.current && !suggestionWrapRef.current.contains(event.target)) {
        setShowSuggestions(false)
      }
    }

    document.addEventListener('click', handleDocumentClick)

    return () => {
      document.removeEventListener('click', handleDocumentClick)
      clearTimeout(scrollTimerRef.current)
    }
  }, [])

  // 滚轮翻页（passive: false 才能阻止页面滚动）
  useEffect(() => {
    const box = scrollBoxRef.current
    if (!box) return undefined

    box.addEventListener('wheel', handleWheelScroll, { passive: false })
    return () => box.removeEventListener('wheel', handleWheelScroll)
  }, [])

  // 切换时间筛选重置页码
  useEffect(() => {
    if (skipPeriodEffectRef.current) {
      skipPeriodEffectRef.current = false
      return
    }
    setCurrentPage(1)
    scrollToPage(0)
  }, [selectedPeriod])

  // 页码变化自动滚动
  useEffect(() => {
    if (skipPageEffectRef.current) {
      skipPageEffectRef.current = false
      return
    }
    scrollToPage(currentPage - 1)
  }, [currentPage])

  return (
    <main className={styles.page}>
      <PageHero
        eyebrow="POLICY WATCH"
        title="政策追踪订阅"
        description="订阅关心的政策关键词，系统自动追踪最新政策动态，第一时间获取相关更新通知。"
        meta={[
          { label: '订阅数', value: subscriptions.length },
          { label: '更新数', value: totalUpdates },
          { label: '预警数', value: totalAlerts }
        ]}
      />

      {/* 统计横条 */}
      <section className={styles.statsBand}>
        <div className={`container ${styles.statsGrid}`}>
          <div className={styles.statItem}>
            <span className={styles.statIcon}>
              <IconGlyph name="bell" />
            </span>
            <Stat value={subscriptions.length} suffix="项" label="订阅总数" />
          </div>
          <div className={styles.statItem}>
            <span className={[styles.statIcon, styles.toneJade].filter(Boolean).join(' ')}>
              <IconGlyph name="activity" />
            </span>
            <Stat value={weeklyUpdates} suffix="条" label="本周更新" />
          </div>
          <div className={styles.statItem}>
            <span className={[styles.statIcon, styles.toneGoldSoft].filter(Boolean).join(' ')}>
              <IconGlyph name="book-open" />
            </span>
            <Stat value={totalDocuments} suffix="篇" label="文献覆盖" />
          </div>
          <div className={styles.statItem}>
            <span className={[styles.statIcon, styles.toneDanger].filter(Boolean).join(' ')}>
              <IconGlyph name="alert-triangle" />
            </span>
            <Stat value={totalAlerts} suffix="条" label="风险预警" />
          </div>
        </div>
      </section>

      {/* 工作区：新建订阅 + 我的订阅 */}
      <section className={`container ${styles.workspace}`}>
        <aside className={styles.sidebar}>
          <Card className={styles.createCard} padded={false}>
            <header className={styles.createHead}>
              <span className={styles.cardEyebrow}>NEW SUBSCRIPTION</span>
              <h2 className={styles.createTitle}>新建订阅</h2>
              <p className={styles.createDesc}>
                输入关注的关键词，选择接收方式与频率，系统将持续为你追踪相关政策。
              </p>
            </header>

            <div className={styles.createBody}>
              <Field label="关键词" hint="支持政策主题、法规名称或业务关键词">
                <div className={styles.inputWrap} ref={suggestionWrapRef}>
                  <input
                    ref={inputRef}
                    type="text"
                    value={newKeyword}
                    placeholder="输入要订阅的关键词，如：环保法规、矿业权..."
                    onChange={(event) => {
                      setNewKeyword(event.target.value)
                      setShowSuggestions(true)
                    }}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') addSubscription()
                    }}
                  />
                  {showSuggestions && filteredSuggestions.length > 0 && (
                    <div className={styles.suggestions}>
                      {filteredSuggestions.map((suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          className={styles.suggestionItem}
                          onClick={() => selectSuggestion(suggestion)}
                        >
                          <IconGlyph name="plus" />
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </Field>

              <Field label="通知方式">
                <div className={styles.segmented}>
                  {NOTIFICATION_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      className={[styles.segBtn, notificationType === option.value && styles.segActive]
                        .filter(Boolean)
                        .join(' ')}
                      onClick={() => setNotificationType(option.value)}
                      aria-pressed={notificationType === option.value}
                    >
                      <IconGlyph name={NOTIFICATION_ICONS[option.value]} />
                      {option.label}
                    </button>
                  ))}
                </div>
              </Field>

              <Field label="通知频率">
                <div className={styles.segmented}>
                  {FREQUENCY_OPTIONS.map((freq) => (
                    <button
                      key={freq.value}
                      type="button"
                      className={[styles.segBtn, frequency === freq.value && styles.segActive]
                        .filter(Boolean)
                        .join(' ')}
                      onClick={() => setFrequency(freq.value)}
                      aria-pressed={frequency === freq.value}
                    >
                      {freq.label}
                    </button>
                  ))}
                </div>
              </Field>

              <Button
                full
                onClick={() => addSubscription()}
                disabled={!newKeyword.trim()}
                icon={<IconGlyph name="plus" />}
              >
                添加订阅
              </Button>

              {/* 热门主题 */}
              <div className={styles.hotBlock}>
                <div className={styles.hotHead}>
                  <h3 className={styles.hotTitle}>热门主题</h3>
                  <span className={styles.hotCountLabel}>{RECOMMENDATIONS.length} 个主题</span>
                </div>
                <div className={styles.hotList}>
                  {RECOMMENDATIONS.map((rec) => (
                    <button
                      key={rec.keyword}
                      type="button"
                      className={styles.hotItem}
                      onClick={() => quickSubscribe(rec)}
                    >
                      <span className={styles.hotIcon}>
                        <IconGlyph name={rec.icon} />
                      </span>
                      <span className={styles.hotBody}>
                        <span className={styles.hotName}>{rec.keyword}</span>
                        <span className={styles.hotMeta}>
                          {rec.description} · {rec.subscriberCount} 人订阅
                        </span>
                      </span>
                      <IconGlyph name="plus" className={styles.hotAdd} />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        </aside>

        <div className={styles.panel}>
          <div className={styles.panelHead}>
            <div className={styles.panelText}>
              <span className={styles.cardEyebrow}>SUBSCRIPTIONS</span>
              <div className={styles.panelTitleRow}>
                <h2 className={styles.panelTitle}>我的订阅</h2>
                <span className={styles.panelCount}>
                  {subscriptions.length} 项订阅 · {activeSubscriptions} 项追踪中
                </span>
              </div>
            </div>
            <div className={styles.panelActions}>
              <label className={styles.searchBox}>
                <IconGlyph name="search" className={styles.searchIcon} />
                <input
                  type="text"
                  value={searchQuery}
                  placeholder="搜索订阅关键词..."
                  onChange={(event) => setSearchQuery(event.target.value)}
                />
              </label>
              <Button
                variant="subtle"
                size="sm"
                onClick={exportSubscriptions}
                icon={<IconGlyph name="download" />}
              >
                导出订阅
              </Button>
              {subscriptions.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  className={styles.dangerAction}
                  onClick={clearAll}
                  icon={<IconGlyph name="x" />}
                >
                  清空全部
                </Button>
              )}
            </div>
          </div>

          {/* 批量操作栏 */}
          {selectedIds.length > 0 && (
            <div className={styles.batchBar}>
              <span className={styles.batchCount}>已选择 {selectedIds.length} 项</span>
              <button type="button" className={styles.batchBtn} onClick={batchToggle}>
                {allSelectedActive ? '暂停全部' : '启用全部'}
              </button>
              <button
                type="button"
                className={[styles.batchBtn, styles.batchBtnDanger].filter(Boolean).join(' ')}
                onClick={batchDelete}
              >
                删除选中
              </button>
              <button type="button" className={styles.batchBtn} onClick={() => setSelectedIds([])}>
                取消选择
              </button>
            </div>
          )}

          <div className={styles.subList}>
            {filteredSubscriptions.map((sub) => (
              <div
                key={sub.id}
                className={[
                  styles.subRow,
                  !sub.active && styles.subRowPaused,
                  selectedIds.includes(sub.id) && styles.subRowSelected
                ]
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => toggleSelect(sub.id)}
              >
                <div className={styles.subMain}>
                  <span
                    className={[styles.checkbox, selectedIds.includes(sub.id) && styles.checkboxOn]
                      .filter(Boolean)
                      .join(' ')}
                    aria-hidden="true"
                  >
                    {selectedIds.includes(sub.id) && <IconGlyph name="check" />}
                  </span>

                  <div className={styles.subIdentity}>
                    <div className={styles.subTitle}>
                      <span className={styles.keyword}>{sub.keyword}</span>
                      <Badge tone={sub.active ? 'jade' : 'neutral'} dot>
                        {sub.active ? '追踪中' : '已暂停'}
                      </Badge>
                    </div>
                  </div>

                  <div className={styles.rowActions}>
                    <button
                      type="button"
                      className={[styles.rowAction, styles.rowActionPrimary].filter(Boolean).join(' ')}
                      onClick={(event) => {
                        event.stopPropagation()
                        viewUpdates(sub)
                      }}
                    >
                      查看更新
                    </button>
                    <button
                      type="button"
                      className={styles.rowAction}
                      onClick={(event) => {
                        event.stopPropagation()
                        openEditModal(sub)
                      }}
                    >
                      编辑
                    </button>
                    <button
                      type="button"
                      className={styles.rowAction}
                      onClick={(event) => {
                        event.stopPropagation()
                        toggleSubscription(sub)
                      }}
                    >
                      {sub.active ? '暂停' : '启用'}
                    </button>
                    <button
                      type="button"
                      className={[styles.rowAction, styles.rowActionDanger].filter(Boolean).join(' ')}
                      onClick={(event) => {
                        event.stopPropagation()
                        removeSubscription(sub.id)
                      }}
                    >
                      删除
                    </button>
                  </div>
                </div>

                <div className={styles.subFoot}>
                  <div className={styles.metaGroup}>
                    <span className={styles.metaItem}>
                      <IconGlyph name="clock" />
                      创建于 {formatDate(sub.createdAt)}
                    </span>
                    <span className={styles.metaItem}>
                      <IconGlyph name="refresh-cw" />
                      {getFrequencyLabel(sub.frequency)}
                    </span>
                    <span className={styles.metaItem}>
                      <IconGlyph name={NOTIFICATION_ICONS[sub.notificationType]} />
                      {getNotificationLabel(sub.notificationType)}
                    </span>
                  </div>

                  <div className={styles.metrics}>
                    <span className={styles.metric}>
                      <span className={styles.metricValue}>{sub.updateCount}</span>
                      <span className={styles.metricLabel}>更新</span>
                    </span>
                    <span className={styles.metric}>
                      <span className={styles.metricValue}>{sub.documentCount}</span>
                      <span className={styles.metricLabel}>文献</span>
                    </span>
                    <span className={styles.metric}>
                      <span className={styles.metricValue}>{sub.alertCount}</span>
                      <span className={styles.metricLabel}>预警</span>
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {subscriptions.length === 0 && (
            <div className={styles.emptyBox}>
              <EmptyState
                icon={<IconGlyph name="bell" />}
                title="暂无订阅"
                description="添加关键词订阅，系统将自动追踪相关政策更新"
                action={
                  <Button size="sm" onClick={focusInput} icon={<IconGlyph name="plus" />}>
                    立即添加
                  </Button>
                }
              />
            </div>
          )}

          {subscriptions.length > 0 && filteredSubscriptions.length === 0 && (
            <div className={styles.noResult}>未找到匹配「{searchQuery}」的订阅</div>
          )}
        </div>
      </section>

      {/* 最新政策更新 */}
      <section className={styles.updatesSection}>
        <div className="container">
          <SectionHeading
            eyebrow="LATEST UPDATES"
            title="最新政策更新"
            description="按时间范围筛选已追踪的政策动态，支持滚轮、拖拽与页码切换。"
            actions={
              <div className={styles.chips}>
                {TIME_PERIODS.map((period) => (
                  <button
                    key={period.value}
                    type="button"
                    className={[styles.chip, selectedPeriod === period.value && styles.chipActive]
                      .filter(Boolean)
                      .join(' ')}
                    onClick={() => setSelectedPeriod(period.value)}
                    aria-pressed={selectedPeriod === period.value}
                  >
                    {period.label}
                  </button>
                ))}
              </div>
            }
          />

          {/* 独立滚动容器 */}
          <div
            className={styles.scrollContainer}
            ref={scrollBoxRef}
            onTouchStart={touchStart}
            onTouchMove={touchMove}
            onMouseDown={mouseDown}
            onMouseMove={mouseMove}
            onMouseUp={mouseUp}
            onMouseLeave={mouseUp}
          >
            <div className={styles.updatesTimeline} ref={listWrapRef}>
              {filteredUpdates.map((update) => (
                <article key={update.id} className={styles.updateCard}>
                  <div className={styles.cardRail}>
                    <span
                      className={[styles.railDot, styles[getUpdateToneClass(update)]]
                        .filter(Boolean)
                        .join(' ')}
                    />
                    <span className={styles.railLine} />
                  </div>

                  <div className={styles.updateContent}>
                    <div className={styles.updateTop}>
                      <span className={styles.updateSource}>{update.source}</span>
                      <span className={styles.updateTime}>{update.timeAgo}</span>
                    </div>
                    <h3 className={styles.updateTitle}>{update.title}</h3>
                    <p className={styles.updateSummary}>{update.summary}</p>

                    <div className={styles.updateFoot}>
                      <div className={styles.updateTags}>
                        {update.keywords.map((keyword) => (
                          <span key={keyword} className={styles.keywordMatch}>
                            {keyword}
                          </span>
                        ))}
                      </div>

                      <div className={styles.updateActions}>
                        <button
                          type="button"
                          className={[styles.rowAction, styles.rowActionPrimary].filter(Boolean).join(' ')}
                          onClick={() => viewPolicy(update)}
                        >
                          查看详情
                        </button>
                        <button
                          type="button"
                          className={styles.rowAction}
                          onClick={() => subscribeKeyword(update.keywords[0])}
                        >
                          订阅
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* 滚动分页指示器 */}
          <div className={styles.scrollIndicator}>
            <span className={styles.pageText}>
              当前 {currentPage} / {totalPage} 页
            </span>
            <div className={styles.dotGroup}>
              {Array.from({ length: totalPage }, (_, idx) => (
                <button
                  key={idx}
                  type="button"
                  className={[styles.dot, idx === currentPage - 1 && styles.dotActive]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => scrollToPage(idx)}
                  aria-label={`跳转到第 ${idx + 1} 页`}
                  aria-current={idx === currentPage - 1 ? 'true' : undefined}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 编辑弹窗 */}
      <Modal
        open={showEditModal}
        onClose={closeEditModal}
        title={editingSubId !== null ? '编辑订阅' : '添加订阅'}
        subtitle="调整该关键词的通知方式与接收频率"
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={closeEditModal}>
              取消
            </Button>
            <Button size="sm" onClick={saveEdit} disabled={!editKeyword.trim()}>
              保存
            </Button>
          </>
        }
      >
        <div className={styles.modalForm}>
          <Field label="关键词" hint={editingSubId !== null ? '编辑订阅时关键词不可修改' : undefined}>
            <input
              type="text"
              value={editKeyword}
              disabled={editingSubId !== null}
              placeholder="输入关键词"
              onChange={(event) => setEditKeyword(event.target.value)}
            />
          </Field>

          <Field label="通知方式">
            <div className={styles.segmented}>
              {NOTIFICATION_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={[styles.segBtn, editNotificationType === option.value && styles.segActive]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => setEditNotificationType(option.value)}
                  aria-pressed={editNotificationType === option.value}
                >
                  <IconGlyph name={NOTIFICATION_ICONS[option.value]} />
                  {option.label}
                </button>
              ))}
            </div>
          </Field>

          <Field label="通知频率">
            <div className={styles.segmented}>
              {FREQUENCY_OPTIONS.map((freq) => (
                <button
                  key={freq.value}
                  type="button"
                  className={[styles.segBtn, editFrequency === freq.value && styles.segActive]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => setEditFrequency(freq.value)}
                  aria-pressed={editFrequency === freq.value}
                >
                  {freq.label}
                </button>
              ))}
            </div>
          </Field>
        </div>
      </Modal>

      {/* 详情弹窗 */}
      <Modal
        open={showDetailModal}
        onClose={closeDetailModal}
        title={detailSub ? `${detailSub.keyword} - 订阅详情` : '订阅详情'}
        subtitle="查看订阅配置与追踪数据"
        footer={
          <Button variant="ghost" size="sm" onClick={closeDetailModal}>
            关闭
          </Button>
        }
      >
        {detailSub && (
          <div className={styles.detail}>
            <div className={styles.detailList}>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>订阅状态</span>
                <Badge tone={detailSub.active ? 'jade' : 'neutral'} dot>
                  {detailSub.active ? '已启用' : '已暂停'}
                </Badge>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>创建时间</span>
                <span className={styles.detailValue}>{formatDateTime(detailSub.createdAt)}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>通知方式</span>
                <span className={styles.detailValue}>
                  {getNotificationLabel(detailSub.notificationType)}
                </span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>通知频率</span>
                <span className={styles.detailValue}>{getFrequencyLabel(detailSub.frequency)}</span>
              </div>
            </div>

            <div className={styles.detailStats}>
              <h4>统计数据</h4>
              <div className={styles.detailStatsGrid}>
                <div className={styles.detailStatCard}>
                  <span className={styles.detailStatValue}>{detailSub.updateCount}</span>
                  <span className={styles.detailStatLabel}>政策更新</span>
                </div>
                <div className={styles.detailStatCard}>
                  <span className={styles.detailStatValue}>{detailSub.documentCount}</span>
                  <span className={styles.detailStatLabel}>关联文献</span>
                </div>
                <div className={styles.detailStatCard}>
                  <span className={styles.detailStatValue}>{detailSub.alertCount}</span>
                  <span className={styles.detailStatLabel}>风险预警</span>
                </div>
              </div>
            </div>

            <div className={styles.detailActions}>
              <h4>快速操作</h4>
              <div className={styles.detailActionRow}>
                <Button size="sm" variant="subtle" onClick={() => toggleSubscription(detailSub)}>
                  {detailSub.active ? '暂停订阅' : '启用订阅'}
                </Button>
                <Button size="sm" variant="subtle" onClick={() => viewUpdates(detailSub)}>
                  查看更新
                </Button>
                <Button size="sm" variant="ghost" onClick={() => openEditModal(detailSub)}>
                  编辑设置
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <LibraryFooter />
    </main>
  )
}
