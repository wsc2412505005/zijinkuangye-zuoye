import { Link } from 'react-router-dom'
import styles from './ui.module.css'

const VARIANT_CLASS = {
  primary: styles.btnPrimary,
  jade: styles.btnJade,
  outline: styles.btnOutline,
  ghost: styles.btnGhost,
  subtle: styles.btnSubtle
}

const SIZE_CLASS = {
  sm: styles.btnSm,
  md: '',
  lg: styles.btnLg
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  icon,
  to,
  href,
  full = false,
  className = '',
  ...rest
}) {
  const classes = [
    styles.btn,
    VARIANT_CLASS[variant],
    SIZE_CLASS[size],
    full && styles.btnFull,
    className
  ]
    .filter(Boolean)
    .join(' ')

  const content = (
    <>
      {icon && <span className={styles.btnIcon}>{icon}</span>}
      {children}
    </>
  )

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {content}
      </Link>
    )
  }

  if (href) {
    return (
      <a href={href} className={classes} {...rest}>
        {content}
      </a>
    )
  }

  return (
    <button type="button" className={classes} {...rest}>
      {content}
    </button>
  )
}
