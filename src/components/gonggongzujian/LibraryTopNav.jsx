import { useEffect, useRef, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import IconGlyph from '../library/IconGlyph.jsx'
import styles from './LibraryTopNav.module.css'

const NAV_ITEMS = [
  { to: '/', label: '首页', end: true },
  { to: '/library', label: '文本库' },
  { to: '/keywords', label: '关键词' },
  { to: '/analysis', label: '可视化' },
  { to: '/policy-tracker', label: '政策追踪' },
  { to: '/compliance-report', label: '合规报告' },
  { to: '/about', label: '项目介绍' }
]

const HOT_SEARCHES = ['自贸港政策', 'ESG 披露', '数据合规', '跨境结算', '环保法规', '税收优惠']

function BrandMark() {
  return (
    <svg viewBox="0 0 32 32" className={styles.brandMark} aria-hidden="true">
      <defs>
        <linearGradient id="brandGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f2dca6" />
          <stop offset="55%" stopColor="#d9b96e" />
          <stop offset="100%" stopColor="#a98a3f" />
        </linearGradient>
      </defs>
      <path d="M16 2.6 27.4 9v14L16 29.4 4.6 23V9z" fill="none" stroke="url(#brandGold)" strokeWidth="1.4" />
      <path d="M16 8.2 22.4 12v8L16 23.8 9.6 20v-8z" fill="url(#brandGold)" opacity="0.22" />
      <path d="M16 8.2v15.6M9.6 12l12.8 8M22.4 12 9.6 20" stroke="url(#brandGold)" strokeWidth="0.9" opacity="0.7" />
    </svg>
  )
}

export default function LibraryTopNav() {
  const location = useLocation()
  const navigate = useNavigate()
  const inputRef = useRef(null)

  const [isHome, setIsHome] = useState(location.pathname === '/')
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchText, setSearchText] = useState('')
  const [history, setHistory] = useState([])

  useEffect(() => {
    setIsHome(location.pathname === '/')
    setMenuOpen(false)
    setSearchOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const saved = localStorage.getItem('searchHistory')
    if (saved) {
      try {
        setHistory(JSON.parse(saved))
      } catch {
        setHistory([])
      }
    }
  }, [])

  useEffect(() => {
    if (searchOpen) {
      const timer = setTimeout(() => inputRef.current?.focus(), 80)
      return () => clearTimeout(timer)
    }
    return undefined
  }, [searchOpen])

  useEffect(() => {
    if (!menuOpen) return undefined
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [menuOpen])

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setSearchOpen(false)
        setMenuOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const saveHistory = (keyword) => {
    if (!keyword) return
    const next = [keyword, ...history.filter((item) => item !== keyword)].slice(0, 6)
    setHistory(next)
    localStorage.setItem('searchHistory', JSON.stringify(next))
  }

  const submitSearch = (keyword) => {
    const value = (keyword ?? searchText).trim()
    if (value) saveHistory(value)
    setSearchOpen(false)
    setMenuOpen(false)
    navigate(`/library?search=${encodeURIComponent(value)}`)
  }

  const clearHistory = () => {
    setHistory([])
    localStorage.removeItem('searchHistory')
  }

  return (
    <>
      <header
        className={[
          styles.header,
          isHome && styles.isHome,
          isHome && styles.inkNav,
          (scrolled || !isHome || menuOpen) && styles.isElevated
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <div className={styles.headerInner}>
          <NavLink to="/" className={styles.brand} aria-label="返回首页">
            <BrandMark />
            <span className={styles.brandText}>
              <strong>三亚紫金矿业</strong>
              <em>合规智能平台 · COMPLIANCE INTELLIGENCE</em>
            </span>
          </NavLink>

          <nav className={styles.nav} aria-label="主导航">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  [styles.navLink, isActive && styles.navLinkActive].filter(Boolean).join(' ')
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className={styles.actions}>
            <button
              className={[styles.iconBtn, searchOpen && styles.iconBtnActive].filter(Boolean).join(' ')}
              onClick={() => setSearchOpen((open) => !open)}
              aria-label="搜索合规文本"
              aria-expanded={searchOpen}
            >
              <IconGlyph name="search" />
            </button>

            <a className={styles.contactBtn} href="#contact">
              <span className={styles.contactDot} />
              联系我们
            </a>

            <button
              className={[styles.burger, menuOpen && styles.burgerOpen].filter(Boolean).join(' ')}
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={menuOpen ? '关闭菜单' : '打开菜单'}
              aria-expanded={menuOpen}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>

        {searchOpen && (
          <div className={styles.searchLayer}>
            <form
              className={styles.searchForm}
              onSubmit={(event) => {
                event.preventDefault()
                submitSearch()
              }}
            >
              <IconGlyph name="search" className={styles.searchIcon} />
              <input
                ref={inputRef}
                value={searchText}
                type="search"
                placeholder="搜索政策、法规、企业公告…"
                onChange={(event) => setSearchText(event.target.value)}
              />
              <button type="submit" className={styles.searchSubmit}>
                搜索
              </button>
            </form>

            <div className={styles.searchMeta}>
              {history.length > 0 ? (
                <div className={styles.searchGroup}>
                  <div className={styles.searchGroupHead}>
                    <span>最近搜索</span>
                    <button type="button" onClick={clearHistory}>
                      清除
                    </button>
                  </div>
                  <div className={styles.chips}>
                    {history.map((item) => (
                      <button type="button" key={item} onClick={() => submitSearch(item)}>
                        <IconGlyph name="history" />
                        {item}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              <div className={styles.searchGroup}>
                <div className={styles.searchGroupHead}>
                  <span>热门检索</span>
                </div>
                <div className={styles.chips}>
                  {HOT_SEARCHES.map((item) => (
                    <button type="button" key={item} onClick={() => submitSearch(item)}>
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </header>

      {searchOpen && <div className={styles.searchScrim} onClick={() => setSearchOpen(false)} />}

      <div className={[styles.drawer, menuOpen && styles.drawerOpen].filter(Boolean).join(' ')}>
        <nav className={styles.drawerNav}>
          {NAV_ITEMS.map((item, index) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              style={{ transitionDelay: `${index * 28}ms` }}
              className={({ isActive }) =>
                [styles.drawerLink, isActive && styles.drawerLinkActive].filter(Boolean).join(' ')
              }
            >
              <span className={styles.drawerIndex}>0{index + 1}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className={styles.drawerFoot}>
          <span>contact@zijinkuangye.com</span>
          <span>0898-12345678</span>
        </div>
      </div>
    </>
  )
}
