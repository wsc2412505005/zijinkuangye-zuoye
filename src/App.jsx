import { Suspense, lazy, useEffect, useState } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import SubpageBgVideo from './components/gonggongzujian/SubpageBgVideo.jsx'
import LibraryTopNav from './components/gonggongzujian/LibraryTopNav.jsx'
import AIAssistant from './components/gonggongzujian/AIAssistant.jsx'
import ToastNotification from './components/gonggongzujian/ToastNotification.jsx'
import styles from './App.module.css'

const Home = lazy(() => import('./views/Home.jsx'))
const Library = lazy(() => import('./views/Library.jsx'))
const Keywords = lazy(() => import('./views/Keywords.jsx'))
const Analysis = lazy(() => import('./views/Analysis.jsx'))
const PolicyTracker = lazy(() => import('./views/PolicyTracker.jsx'))
const ComplianceReport = lazy(() => import('./views/ComplianceReport.jsx'))
const About = lazy(() => import('./views/About.jsx'))
const Preview = lazy(() => import('./views/Preview.jsx'))
const NotFound = lazy(() => import('./views/NotFound.jsx'))

const PAGE_TITLES = {
  '/': '首页 - 三亚紫金矿业文本分析平台',
  '/library': '合规文献库 - 三亚紫金矿业文本分析平台',
  '/keywords': '关键词分析 - 三亚紫金矿业文本分析平台',
  '/analysis': '数据可视化 - 三亚紫金矿业文本分析平台',
  '/policy-tracker': '政策追踪订阅 - 三亚紫金矿业文本分析平台',
  '/compliance-report': '合规报告中心 - 三亚紫金矿业文本分析平台',
  '/about': '项目介绍 - 三亚紫金矿业文本分析平台'
}

function ScrollManager({ onProgress }) {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      const element = document.querySelector(hash)
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' })
        return
      }
    }
    window.scrollTo({ top: 0 })
  }, [pathname, hash])

  useEffect(() => {
    const handleScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      onProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0)
      document.documentElement.style.setProperty('--scroll-progress', String(max > 0 ? window.scrollY / max : 0))
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', handleScroll)

    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleScroll)
    }
  }, [pathname, onProgress])

  return null
}

export default function App() {
  const location = useLocation()
  const isHomePage = location.pathname === '/'
  const isPreviewPage = location.pathname === '/preview'
  const [isLoading, setIsLoading] = useState(true)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    document.title = PAGE_TITLES[location.pathname] || '页面未找到 - 三亚紫金矿业文本分析平台'
  }, [location.pathname])

  useEffect(() => {
    const handleResize = () => {
      document.documentElement.style.setProperty('--vh', `${window.innerHeight * 0.01}px`)
    }

    handleResize()
    window.addEventListener('resize', handleResize)

    const timer = setTimeout(() => setIsLoading(false), 560)

    return () => {
      window.removeEventListener('resize', handleResize)
      clearTimeout(timer)
    }
  }, [])

  return (
    <div className={styles.appContainer}>
      <ScrollManager onProgress={setProgress} />

      <div className={styles.progressTrack} aria-hidden="true">
        <span className={styles.progressBar} style={{ transform: `scaleX(${progress})` }} />
      </div>

      {!isHomePage && !isPreviewPage && <SubpageBgVideo />}
      {!isPreviewPage && <LibraryTopNav />}

      <main
        key={location.pathname}
        className={[styles.pageContent, !isHomePage && !isPreviewPage && styles.withHeader].filter(Boolean).join(' ')}
      >
        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/index.html" element={<Navigate to="/" replace />} />
            <Route path="/library" element={<Library />} />
            <Route path="/keywords" element={<Keywords />} />
            <Route path="/analysis" element={<Analysis />} />
            <Route path="/policy-tracker" element={<PolicyTracker />} />
            <Route path="/compliance-report" element={<ComplianceReport />} />
            <Route path="/about" element={<About />} />
            <Route path="/preview" element={<Preview />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>

      <AIAssistant />
      <ToastNotification />

      {isLoading && (
        <div className={styles.globalLoading}>
          <div className={styles.loadingMark}>
            <span className={styles.loadingRing} />
            <span className={styles.loadingCore}>紫金</span>
          </div>
          <span className={styles.loadingText}>合规智能平台加载中</span>
        </div>
      )}
    </div>
  )
}
