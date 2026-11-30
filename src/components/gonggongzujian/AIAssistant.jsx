import { useEffect, useMemo, useRef, useState } from 'react'
import DOMPurify from 'dompurify'
import styles from './AIAssistant.module.css'

const quickActions = [
  { label: '功能介绍', query: '功能介绍' },
  { label: '操作指引', query: '如何使用' },
  { label: '风险预警', query: '风险预警' },
  { label: '文档查询', query: '合规查询' }
]

// 风险预警数据（从RiskAlert迁移）
const initialRiskAlerts = [
  {
    id: 1,
    title: '环保法规升级预警',
    description: '新环保法规对矿业企业提出更严格要求',
    level: 'high',
    time: '2026-06-18',
    timeAgo: '刚刚',
    message: '根据最新政策监测，环保法规即将升级，涉及废水处理、废气排放等多项标准调整，请及时关注合规要求变化。',
    status: 'unread'
  },
  {
    id: 2,
    title: '跨境数据合规提醒',
    description: '数据出境安全评估办法更新',
    level: 'medium',
    time: '2026-06-17',
    timeAgo: '1天前',
    message: '跨境数据流动安全评估办法已更新，涉及个人信息出境的合规要求有所调整。',
    status: 'unread'
  },
  {
    id: 3,
    title: 'ESG披露要求更新',
    description: '证监会发布新ESG信息披露指引',
    level: 'medium',
    time: '2026-06-15',
    timeAgo: '3天前',
    message: 'ESG信息披露指引已发布，上市公司需加强环境、社会和治理信息披露。',
    status: 'read'
  }
]

// 预设问答库
const qaDatabase = {
  功能介绍: {
    content: `<strong>紫金矿业合规智能分析系统</strong>包含以下核心功能模块：<br><br>
    <strong>1. 文档库</strong> - 收录跨境矿业相关政策、法规、行业报告等合规文献，支持多维度筛选与搜索<br><br>
    <strong>2. 数据可视化</strong> - 提供风险趋势分析、业务阶段覆盖、政策主题分类等多维度图表展示<br><br>
    <strong>3. 关键词分析</strong> - 自动提取合规文本核心关键词，构建智能关联网络<br><br>
    <strong>4. 风险评估</strong> - 综合分析高/中/低风险分布，生成合规健康度评分<br><br>
    您可以点击各模块深入了解。`,
    actions: [
      { label: '前往文档库', action: 'navigate', target: '/library' },
      { label: '查看数据分析', action: 'navigate', target: '/analysis' }
    ]
  },
  如何使用: {
    content: `<strong>系统使用指引：</strong><br><br>
    <strong>步骤1：</strong>在<strong>首页</strong>查看系统概览和核心统计数据<br><br>
    <strong>步骤2：</strong>进入<strong>文档库</strong>，使用搜索框或筛选器查找合规文献<br><br>
    <strong>步骤3：</strong>在<strong>数据可视化</strong>页面，切换时间范围查看风险趋势变化<br><br>
    <strong>步骤4：</strong>访问<strong>关键词分析</strong>，点击关键词云中的词汇查看详情<br><br>
    <strong>步骤5：</strong>点击图表节点可查看详细信息，悬停显示数据提示<br><br>
    如有其他问题，请随时提问！`,
    actions: [{ label: '开始探索', action: 'navigate', target: '/library' }]
  },
  风险分析: {
    content: `<strong>风险分析功能解读：</strong><br><br>
    系统对合规文献进行<strong>三级风险评估</strong>：<br><br>
    • <strong style="color:#ef4444">高风险</strong> - 需立即关注，如环保法规升级、市场波动等<br><br>
    • <strong style="color:#e8c87e">中风险</strong> - 需持续监控，如数据合规、ESG披露等<br><br>
    • <strong style="color:#10b981">低风险</strong> - 可常规管理，如税收优惠、自贸港政策等<br><br>
    <strong>风险趋势图</strong>展示近6/12个月的风险变化趋势，<strong>合规健康度</strong>综合评估企业合规状况。<br><br>
    您可以在分析页面查看详细数据。`,
    actions: [
      { label: '查看风险趋势', action: 'navigate', target: '/analysis' },
      { label: '了解高风险文档', action: 'filter', target: '高' }
    ]
  },
  合规查询: {
    content: `<strong>合规文档查询方法：</strong><br><br>
    您可以通过以下方式查找合规文献：<br><br>
    <strong>1. 关键词搜索</strong> - 在文档库顶部搜索框输入关键词<br><br>
    <strong>2. 风险等级筛选</strong> - 点击左侧筛选器选择高/中/低风险<br><br>
    <strong>3. 来源类型筛选</strong> - 按政策文件、行业新闻、企业报告等分类<br><br>
    <strong>4. 业务阶段筛选</strong> - 按战略规划、投资设立、运营管理等阶段筛选<br><br>
    点击文档卡片可查看详细信息，包括政策摘要、风险分析和关联关键词。`,
    actions: [{ label: '前往文档库', action: 'navigate', target: '/library' }]
  },
  业务阶段: {
    content: `<strong>业务阶段覆盖说明：</strong><br><br>
    系统覆盖跨境矿业<strong>9大业务阶段</strong>：<br><br>
    • 战略规划 • 投资设立 • 总部布局<br>
    • 资源开发 • 运营管理 • 供应链管理<br>
    • 进出口贸易 • 跨境结算 • 海外贸易<br><br>
    每个阶段对应不同的合规要求和风险类型，您可以在分析页面查看各阶段的合规覆盖情况。`,
    actions: [{ label: '查看阶段分布', action: 'navigate', target: '/analysis' }]
  },
  政策主题: {
    content: `<strong>政策主题分类说明：</strong><br><br>
    系统将合规文献分为<strong>16个主题类别</strong>：<br><br>
    • 自贸港政策 • 税收政策 • 数据合规 • ESG<br>
    • 市场分析 • 环保 • 外汇合规 • 跨境投资<br>
    • 海关合规 • 安全合规 • 合规管理 • 供应链合规<br>
    • 金融政策 • 资源政策 • 人才政策 • 产业政策<br><br>
    政策主题关联图展示了各主题之间的关联关系。`,
    actions: [{ label: '查看主题分类', action: 'navigate', target: '/analysis' }]
  },
  风险预警: {
    content: '', // 动态生成
    isRiskAlert: true
  }
}

const robotPath =
  'M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1H2a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a7 7 0 0 1 7-7h1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 0 1 2-2z'

export default function AIAssistant() {
  const [panelPhase, setPanelPhase] = useState('closed')
  const [inputText, setInputText] = useState('')
  const [messages, setMessages] = useState([])
  const [isTyping, setIsTyping] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)
  const [riskAlerts, setRiskAlerts] = useState(initialRiskAlerts)

  const messagesRef = useRef(null)
  const inputRef = useRef(null)
  const riskAlertsRef = useRef(riskAlerts)
  const isOpenRef = useRef(false)
  const replyTimersRef = useRef(new Set())

  const isOpen = panelPhase === 'enter' || panelPhase === 'opening' || panelPhase === 'open'

  const unreadRiskCount = useMemo(
    () => riskAlerts.filter((alert) => alert.status === 'unread').length,
    [riskAlerts]
  )

  useEffect(() => {
    riskAlertsRef.current = riskAlerts
  }, [riskAlerts])

  useEffect(() => {
    isOpenRef.current = isOpen
  }, [isOpen])

  useEffect(() => {
    if (panelPhase === 'enter') {
      const raf = requestAnimationFrame(() => {
        setPanelPhase((prev) => (prev === 'enter' ? 'opening' : prev))
        inputRef.current?.focus()
        scrollToBottom()
      })
      return () => cancelAnimationFrame(raf)
    }

    if (panelPhase === 'opening') {
      const timer = setTimeout(() => {
        setPanelPhase((prev) => (prev === 'opening' ? 'open' : prev))
      }, 300)
      return () => clearTimeout(timer)
    }

    if (panelPhase === 'leave') {
      const timer = setTimeout(() => {
        setPanelPhase('closed')
      }, 300)
      return () => clearTimeout(timer)
    }

    return undefined
  }, [panelPhase])

  // 消息变化时自动滚动到底部
  useEffect(() => {
    scrollToBottom()
  }, [messages, isTyping, panelPhase])

  // 卸载时清理所有模拟回复定时器
  useEffect(() => {
    const timers = replyTimersRef.current
    return () => {
      timers.forEach((timer) => clearTimeout(timer))
      timers.clear()
    }
  }, [])

  // 初始化时检测未读风险预警，主动推送
  useEffect(() => {
    const timer = setTimeout(() => {
      const unread = riskAlertsRef.current.filter((alert) => alert.status === 'unread')
      if (unread.length > 0) {
        const firstAlert = unread[0]
        const levelColor = firstAlert.level === 'high' ? '#ef4444' : '#e8c87e'
        const levelText = firstAlert.level === 'high' ? '高风险' : '中风险'

        setMessages((prev) => [
          ...prev,
          {
            type: 'bot',
            content: `<strong style="color:${levelColor}">⚠️ ${levelText}预警</strong><br><br>
        <strong>${firstAlert.title}</strong><br>
        ${firstAlert.description}<br><br>
        您共有 <strong style="color:#ef4444">${unread.length}</strong> 条未读预警，点击"查看全部"了解详情。`,
            actions: [
              { label: '查看全部', action: 'query', target: '风险预警' },
              { label: '查看详情', action: 'query', target: '风险详情' }
            ],
            isRiskPush: true
          }
        ])

        if (!isOpenRef.current) {
          setUnreadCount(unread.length)
        }
      } else if (!isOpenRef.current) {
        setUnreadCount(1)
      }
    }, 3000)

    return () => clearTimeout(timer)
  }, [])

  const scrollToBottom = () => {
    const element = messagesRef.current
    if (element) {
      element.scrollTop = element.scrollHeight
    }
  }

  const formatMessage = (content) => DOMPurify.sanitize(content)

  const togglePanel = () => {
    const opening = panelPhase === 'closed' || panelPhase === 'leave'
    if (opening) {
      setUnreadCount(0)
    }
    setPanelPhase(opening ? 'enter' : 'leave')
  }

  // 生成风险预警回复内容
  const generateRiskAlertContent = () => {
    const all = riskAlertsRef.current
    const unread = all.filter((alert) => alert.status === 'unread')

    if (all.length === 0) {
      return {
        content:
          '<strong>风险预警中心</strong><br><br>当前暂无风险预警信息，系统将持续监测政策变化并及时通知您。',
        actions: [{ label: '查看风险趋势', action: 'navigate', target: '/analysis' }]
      }
    }

    let content = '<strong>风险预警中心</strong><br><br>'

    if (unread.length > 0) {
      content += `您有 <strong style="color:#ef4444">${unread.length}</strong> 条未读预警：<br><br>`
    }

    all.forEach((alert) => {
      const levelColor = alert.level === 'high' ? '#ef4444' : '#e8c87e'
      const levelText = alert.level === 'high' ? '高风险' : '中风险'
      const unreadMark = alert.status === 'unread' ? ' <span style="color:#ef4444">●</span>' : ''
      content += `<strong style="color:${levelColor}">[${levelText}]</strong>${unreadMark} ${alert.title}<br>`
      content += `<span style="color:var(--color-text-muted);font-size:12px">${alert.description} · ${alert.timeAgo}</span><br><br>`
    })

    content += '点击"查看详情"可查看具体预警内容。'

    // 标记所有预警为已读
    setRiskAlerts((prev) => prev.map((alert) => ({ ...alert, status: 'read' })))

    return {
      content,
      actions: [
        { label: '查看详情', action: 'query', target: '风险详情' },
        { label: '前往分析页', action: 'navigate', target: '/analysis' }
      ]
    }
  }

  // 生成风险详情回复
  const generateRiskDetailContent = () => {
    const all = riskAlertsRef.current
    const unread = all.filter((alert) => alert.status === 'unread')

    if (unread.length === 0 && all.length === 0) {
      return {
        content: '当前暂无风险预警详情。',
        actions: []
      }
    }

    const targetAlerts = unread.length > 0 ? unread : all
    const alert = targetAlerts[0]

    let content = `<strong style="color:${alert.level === 'high' ? '#ef4444' : '#e8c87e'}">${alert.title}</strong><br><br>`
    content += `<strong>风险等级：</strong>${alert.level === 'high' ? '高风险' : '中风险'}<br>`
    content += `<strong>预警时间：</strong>${alert.time}（${alert.timeAgo}）<br><br>`
    content += `<strong>详细说明：</strong><br>${alert.message}<br><br>`
    content += '<strong>建议措施：</strong><br>• 立即关注相关政策变化<br>• 评估对现有业务的影响<br>• 制定应对预案并跟踪落实'

    if (alert.status === 'unread') {
      setRiskAlerts((prev) =>
        prev.map((item) => (item.id === alert.id ? { ...item, status: 'read' } : item))
      )
    }

    return {
      content,
      actions: [
        { label: '查看相关文档', action: 'filter', target: alert.level === 'high' ? '高' : '中' },
        { label: '全部预警', action: 'query', target: '风险预警' }
      ]
    }
  }

  const sendMessage = (overrideText) => {
    const text = (overrideText ?? inputText).trim()
    if (!text) return

    // 添加用户消息
    setMessages((prev) => [...prev, { type: 'user', content: text }])

    setInputText('')
    scrollToBottom()

    // 模拟AI响应
    setIsTyping(true)

    const timer = setTimeout(() => {
      replyTimersRef.current.delete(timer)
      setIsTyping(false)

      // 特殊处理风险预警查询
      if (text.includes('风险详情') || text.includes('详情')) {
        const detail = generateRiskDetailContent()
        setMessages((prev) => [...prev, { type: 'bot', content: detail.content, actions: detail.actions }])
        scrollToBottom()
        return
      }

      // 查找匹配的答案
      let response = null
      for (const key in qaDatabase) {
        if (text.includes(key) || key.includes(text)) {
          response = qaDatabase[key]
          break
        }
      }

      // 处理风险预警动态内容
      if (response && response.isRiskAlert) {
        response = generateRiskAlertContent()
      }

      // 默认回复
      if (!response) {
        response = {
          content: `感谢您的提问！关于"<strong>${text}</strong>"，我正在为您整理相关信息。<br><br>
        您可以尝试以下方式获取帮助：<br><br>
        • 点击<strong>功能介绍</strong>了解系统核心功能<br><br>
        • 点击<strong>操作指引</strong>获取使用教程<br><br>
        • 输入<strong>风险预警</strong>查看最新预警信息<br><br>
        • 直接访问<strong>文档库</strong>或<strong>数据分析</strong>页面<br><br>
        如有其他问题，请继续提问！`,
          actions: [
            { label: '功能介绍', action: 'query', target: '功能介绍' },
            { label: '风险预警', action: 'query', target: '风险预警' },
            { label: '前往首页', action: 'navigate', target: '/' }
          ]
        }
      }

      setMessages((prev) => [...prev, { type: 'bot', content: response.content, actions: response.actions }])

      scrollToBottom()

      if (!isOpenRef.current) {
        setUnreadCount((prev) => prev + 1)
      }
    }, 800 + Math.random() * 400)

    replyTimersRef.current.add(timer)
  }

  const handleQuickQuestion = (query) => {
    setInputText(query)
    sendMessage(query)
  }

  const handleAction = (action) => {
    if (action.action === 'navigate') {
      window.location.href = action.target
    } else if (action.action === 'query') {
      handleQuickQuestion(action.target)
    } else if (action.action === 'filter') {
      window.location.href = `/library?risk=${action.target}`
    }
  }

  const panelClassName = [
    styles.aiPanel,
    panelPhase === 'enter' && [styles.aiPanelEnterActive, styles.aiPanelEnterFrom].join(' '),
    panelPhase === 'opening' && styles.aiPanelEnterActive,
    panelPhase === 'leave' && [styles.aiPanelLeaveActive, styles.aiPanelLeaveTo].join(' ')
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={styles.aiAssistantWrapper}>
      {/* AI助手触发按钮 */}
      <button
        className={[styles.aiTriggerBtn, isOpen && styles.active].filter(Boolean).join(' ')}
        onClick={togglePanel}
        aria-label="AI助手"
      >
        <span className={styles.aiIcon}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d={robotPath} />
            <circle cx="8" cy="14" r="1.5" fill="currentColor" />
            <circle cx="16" cy="14" r="1.5" fill="currentColor" />
            <path d="M9 18c.83.67 1.83 1 3 1s2.17-.33 3-1" />
          </svg>
        </span>
        <span className={styles.aiLabel}>AI助手</span>
        {unreadCount > 0 && <span className={styles.unreadBadge}>{unreadCount}</span>}
      </button>

      {/* AI助手面板 */}
      {panelPhase !== 'closed' && (
        <div className={panelClassName}>
          {/* 面板头部 */}
          <div className={styles.aiPanelHeader}>
            <div className={styles.aiAvatar}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <path d="M8 14s1.5 2 4 2 4-2 4-2" />
                <line x1="9" y1="9" x2="9.01" y2="9" />
                <line x1="15" y1="9" x2="15.01" y2="9" />
              </svg>
            </div>
            <div className={styles.aiInfo}>
              <span className={styles.aiName}>紫金合规助手</span>
              <span className={styles.aiStatus}>
                <span className={styles.statusDot}></span>
                在线
              </span>
            </div>
            <button className={styles.aiCloseBtn} onClick={togglePanel} aria-label="关闭">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          {/* 对话区域 */}
          <div className={styles.aiMessages} ref={messagesRef}>
            {/* 欢迎消息 */}
            <div className={[styles.aiMessage, styles.aiBot].join(' ')}>
              <div className={styles.messageAvatar}>
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d={robotPath} />
                </svg>
              </div>
              <div className={styles.messageContent}>
                <p>您好！我是紫金合规智能助手，很高兴为您服务。</p>
                <p>我可以帮助您：</p>
                <ul className={styles.featureList}>
                  <li onClick={() => handleQuickQuestion('功能介绍')}>了解系统核心功能</li>
                  <li onClick={() => handleQuickQuestion('如何使用')}>获取操作指引</li>
                  <li onClick={() => handleQuickQuestion('风险预警')}>
                    查看最新风险预警
                    {unreadRiskCount > 0 && (
                      <span className={styles.riskBadge}>{unreadRiskCount}条未读</span>
                    )}
                  </li>
                  <li onClick={() => handleQuickQuestion('合规查询')}>查询合规文档</li>
                </ul>
                <p>请点击上方选项或直接输入您的问题。</p>
              </div>
            </div>

            {/* 历史消息 */}
            {messages.map((msg, index) => (
              <div
                key={index}
                className={[styles.aiMessage, msg.type === 'user' ? styles.aiUser : styles.aiBot].join(' ')}
              >
                {msg.type === 'bot' && (
                  <div className={styles.messageAvatar}>
                    <svg viewBox="0 0 24 24" fill="currentColor">
                      <path d={robotPath} />
                    </svg>
                  </div>
                )}
                <div className={styles.messageContent}>
                  <p dangerouslySetInnerHTML={{ __html: formatMessage(msg.content) }} />
                  {msg.actions && (
                    <div className={styles.messageActions}>
                      {msg.actions.map((action) => (
                        <button
                          key={action.label}
                          className={styles.actionBtn}
                          onClick={() => handleAction(action)}
                        >
                          {action.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {msg.type === 'user' && (
                  <div className={[styles.messageAvatar, styles.userAvatar].join(' ')}>
                    <svg viewBox="0 0 24 24" fill="currentColor">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  </div>
                )}
              </div>
            ))}

            {/* 加载状态 */}
            {isTyping && (
              <div className={[styles.aiMessage, styles.aiBot].join(' ')}>
                <div className={styles.messageAvatar}>
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d={robotPath} />
                  </svg>
                </div>
                <div className={[styles.messageContent, styles.typing].join(' ')}>
                  <span className={styles.typingDot}></span>
                  <span className={styles.typingDot}></span>
                  <span className={styles.typingDot}></span>
                </div>
              </div>
            )}
          </div>

          {/* 快捷操作区 */}
          <div className={styles.aiQuickActions}>
            {quickActions.map((quick) => (
              <button
                key={quick.label}
                className={styles.quickBtn}
                onClick={() => handleQuickQuestion(quick.query)}
              >
                {quick.label}
              </button>
            ))}
          </div>

          {/* 输入区域 */}
          <div className={styles.aiInputArea}>
            <input
              value={inputText}
              type="text"
              className={styles.aiInput}
              placeholder="输入您的问题..."
              onChange={(event) => setInputText(event.target.value)}
              onKeyUp={(event) => {
                if (event.key === 'Enter') sendMessage()
              }}
              ref={inputRef}
            />
            <button
              className={styles.aiSendBtn}
              disabled={!inputText.trim()}
              onClick={() => sendMessage()}
              aria-label="发送"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
