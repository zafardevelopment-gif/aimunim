'use client'

import { useState, useCallback, createContext, useContext } from 'react'

interface ToastItem {
  id: number
  message: string
  type: 'accent' | 'danger' | 'warning'
}

const ToastContext = createContext<{ showToast: (msg: string, type?: 'accent' | 'danger' | 'warning') => void }>({
  showToast: () => {},
})

export function useToast() {
  return useContext(ToastContext)
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])

  const showToast = useCallback((message: string, type: 'accent' | 'danger' | 'warning' = 'accent') => {
    const id = Date.now()
    setToasts(prev => [...prev, { id, message, type }])
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id))
    }, 3000)
  }, [])

  const colors = { accent: 'var(--accent)', danger: 'var(--danger)', warning: 'var(--warning)' }

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="toast-container">
        {toasts.map(t => (
          <div key={t.id} className="toast">
            <span className="toast-icon" style={{ color: colors[t.type] }}>
              {t.type === 'danger' ? '⚠' : '✓'}
            </span>
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
