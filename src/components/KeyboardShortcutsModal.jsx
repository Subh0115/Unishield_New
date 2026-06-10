import React, { useEffect } from 'react'

const SHORTCUTS = [
  { keys: ['Ctrl', 'S'], desc: 'Save current dashboard' },
  { keys: ['Ctrl', 'Z'], desc: 'Undo last change' },
  { keys: ['Ctrl', 'Shift', 'Z'], desc: 'Redo last undo' },
  { keys: ['Ctrl', 'L'], desc: 'Toggle widget library' },
]

export default function KeyboardShortcutsModal({ onClose }) {
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  return (
    <>
      <div className="fixed inset-0 bg-black/30 z-50" onClick={onClose} />
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 gcard p-4 z-50 shadow-2xl">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">Keyboard Shortcuts</h3>
          <button onClick={onClose} className="p-1 rounded hover:bg-[#f3f4f6] dark:hover:bg-[#2d3140] text-[#9ca3af]">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
        <div className="space-y-2">
          {SHORTCUTS.map((s, i) => (
            <div key={i} className="flex items-center justify-between py-1.5">
              <span className="text-[11px] text-[#5f6368] dark:text-[#9aa0b0]">{s.desc}</span>
              <div className="flex items-center gap-1">
                {s.keys.map((k, j) => (
                  <React.Fragment key={j}>
                    {j > 0 && <span className="text-[8px] text-[#9ca3af]">+</span>}
                    <kbd className="px-1.5 py-0.5 rounded bg-[#f3f4f6] dark:bg-[#2d3140] border border-[#e5e7eb] dark:border-[#3d4152] text-[9px] font-mono text-[#1a1c23] dark:text-[#e4e6eb] min-w-[20px] text-center">
                      {k}
                    </kbd>
                  </React.Fragment>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-3 pt-2 border-t border-[#e5e7eb] dark:border-[#2d3140] text-[9px] text-[#9ca3af] text-center">
          Press <kbd className="px-1 py-0.5 rounded bg-[#f3f4f6] dark:bg-[#2d3140] text-[8px] font-mono">Escape</kbd> to close
        </div>
      </div>
    </>
  )
}
