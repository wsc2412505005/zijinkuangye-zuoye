import { Button, Field, Modal } from '../ui/index.js'
import IconGlyph from '../library/IconGlyph.jsx'
import styles from './GenerateReportModal.module.css'

const RING_RADIUS = 42
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

const STEP_SUBTITLE = {
  select: '选择报告类型，系统将自动汇总最新合规数据',
  generating: '系统正在生成报告，请稍候',
  done: '报告已进入待审核队列'
}

export default function GenerateReportModal({
  show = false,
  step = 'select',
  selectedType = '',
  progress = 0,
  generatingText = '',
  reportTitle = '',
  types = [],
  onClose,
  onSelectedTypeChange,
  onConfirm
}) {
  let footer = null

  if (step === 'select') {
    footer = (
      <>
        <Button variant="ghost" onClick={() => onClose && onClose()}>
          取消
        </Button>
        <Button disabled={!selectedType} onClick={() => onConfirm && onConfirm()}>
          开始生成
        </Button>
      </>
    )
  } else if (step === 'done') {
    footer = <Button onClick={() => onClose && onClose()}>确定</Button>
  }

  return (
    <Modal
      open={show}
      onClose={onClose}
      title="生成新报告"
      subtitle={STEP_SUBTITLE[step] || STEP_SUBTITLE.select}
      footer={footer}
    >
      {step === 'select' && (
        <div className={styles.modalBody}>
          <Field
            label="报告类型"
            required
            hint="选择要生成的报告类型：生成后可在报告列表中查看、下载或分享。"
          >
            <div className={styles.generateTypeList} role="radiogroup" aria-label="报告类型">
              {types.map((type) => (
                <button
                  key={type.value}
                  type="button"
                  role="radio"
                  aria-checked={selectedType === type.value}
                  className={[styles.generateTypeItem, selectedType === type.value && styles.active]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => onSelectedTypeChange && onSelectedTypeChange(type.value)}
                >
                  <span className={styles.typeIcon} aria-hidden="true">
                    <IconGlyph name={type.icon} />
                  </span>
                  <span className={styles.typeInfo}>
                    <strong>{type.label}</strong>
                    <span>{type.desc}</span>
                  </span>
                  <span className={styles.typeCheck} aria-hidden="true">
                    {selectedType === type.value ? '✓' : ''}
                  </span>
                </button>
              ))}
            </div>
          </Field>
        </div>
      )}

      {step === 'generating' && (
        <div className={styles.generating}>
          <div className={styles.progressRing}>
            <svg viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="6" />
              <circle
                cx="50"
                cy="50"
                r="42"
                fill="none"
                stroke="var(--color-primary)"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={`${RING_CIRCUMFERENCE}`}
                strokeDashoffset={`${RING_CIRCUMFERENCE * (1 - progress / 100)}`}
                transform="rotate(-90 50 50)"
              />
            </svg>
            <span className={styles.progressValue}>{progress}%</span>
          </div>
          <p className={styles.generatingText}>{generatingText}</p>
          <div className={styles.progressTrack}>
            <span className={styles.progressBar} style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      {step === 'done' && (
        <div className={styles.done}>
          <span className={styles.successIcon}>✓</span>
          <h4>报告生成成功</h4>
          <p>《{reportTitle}》已生成，正在等待审核。</p>
        </div>
      )}
    </Modal>
  )
}
