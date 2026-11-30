import { Link } from 'react-router-dom'
import IconGlyph from './IconGlyph.jsx'
import styles from './LibraryFooter.module.css'

const FOOTER_NAV = [
  {
    title: '平台',
    links: [
      { label: '首页', to: '/' },
      { label: '合规文本库', to: '/library' },
      { label: '关键词分析', to: '/keywords' },
      { label: '数据可视化', to: '/analysis' }
    ]
  },
  {
    title: '能力',
    links: [
      { label: '政策追踪订阅', to: '/policy-tracker' },
      { label: '合规报告中心', to: '/compliance-report' },
      { label: '风险评估模型', to: '/analysis' },
      { label: '项目介绍', to: '/about' }
    ]
  }
]

export default function LibraryFooter() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <div className={styles.statement}>
          <span className={styles.logoLine}>
            <span className={styles.mark}>紫金</span>
            <span>三亚紫金矿业合规智能平台</span>
          </span>
          <h2>让跨境矿业合规<br />更清晰、更可预期。</h2>
          <p>以公开政策文本与企业信息为基础，构建可持续更新的合规知识底座。</p>
          <Link className={styles.statementLink} to="/about">
            了解平台建设思路
            <IconGlyph name="arrow-right" />
          </Link>
        </div>

        <div className={styles.columns}>
          {FOOTER_NAV.map((group) => (
            <div className={styles.column} key={group.title}>
              <h4>{group.title}</h4>
              <ul>
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link to={link.to}>{link.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className={styles.column} id="contact">
            <h4>联系</h4>
            <ul>
              <li>
                <a className={styles.contactItem} href="mailto:contact@zijinkuangye.com">
                  <IconGlyph name="mail" />
                  contact@zijinkuangye.com
                </a>
              </li>
              <li>
                <a className={styles.contactItem} href="tel:089812345678">
                  <IconGlyph name="phone" />
                  0898-12345678
                </a>
              </li>
              <li>
                <span className={styles.contactItem}>
                  <IconGlyph name="globe" />
                  海南 · 三亚
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className={`container ${styles.bottom}`}>
        <p>© 2026 三亚紫金矿业文本分析平台 · 课程实践项目</p>
        <div className={styles.bottomLinks}>
          <a href="#privacy">隐私政策</a>
          <a href="#terms">服务条款</a>
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            回到顶部
            <IconGlyph name="arrow-up" />
          </button>
        </div>
      </div>
    </footer>
  )
}
