import { Link, useNavigate } from 'react-router-dom'
import LibraryFooter from '../components/library/LibraryFooter.jsx'
import IconGlyph from '../components/library/IconGlyph.jsx'
import { Button } from '../components/ui/index.js'
import styles from './NotFound.module.css'

export default function NotFound() {
  const navigate = useNavigate()

  return (
    <main className={styles.page}>
      <div className={styles.backdrop} aria-hidden="true">
        <span className={styles.ring} />
        <span className={styles.glowGold} />
        <span className={styles.glowJade} />
      </div>

      <section className={`container ${styles.inner}`}>
        <span className="eyebrow">ERROR · PAGE NOT FOUND</span>
        <p className={styles.code} aria-hidden="true">
          404
        </p>
        <h1 className={styles.title}>页面未找到</h1>
        <p className={styles.desc}>抱歉，您访问的页面不存在或已被删除</p>

        <div className={styles.actions}>
          <Button onClick={() => navigate('/')} icon={<IconGlyph name="arrow-left" />}>
            返回首页
          </Button>
          <Button variant="outline" onClick={() => navigate(-1)}>
            返回上一页
          </Button>
        </div>

        <div className={styles.hints}>
          <span>或前往</span>
          <Link to="/library">合规文本库</Link>
          <span className={styles.divider} />
          <Link to="/compliance-report">合规报告中心</Link>
        </div>
      </section>

      <LibraryFooter />
    </main>
  )
}
