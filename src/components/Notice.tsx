import type { ReactNode } from 'react'
import './Notice.css'

type NoticeProps = {
  title: string
  tone?: 'default' | 'error'
  children?: ReactNode
  actionLabel?: string
  onAction?: () => void
}

/** 로딩 실패, 결과 없음, 설정 필요 같은 상황을 알려주는 공통 안내 상자 */
function Notice({ title, tone = 'default', children, actionLabel, onAction }: NoticeProps) {
  return (
    <div
      className={`notice${tone === 'error' ? ' notice--error' : ''}`}
      role={tone === 'error' ? 'alert' : undefined}
    >
      <p className="notice__title">{title}</p>
      {children && <div className="notice__body">{children}</div>}
      {actionLabel && onAction && (
        <button type="button" className="notice__action" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  )
}

export default Notice
