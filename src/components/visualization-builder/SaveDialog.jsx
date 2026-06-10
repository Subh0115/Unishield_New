import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import useVisualizationStore from '../../store/visualizationStore'
import toast from 'react-hot-toast'

export default function SaveDialog({ onSaved }) {
  const {
    showSaveDialog, setShowSaveDialog,
    title, setTitle, description, setDescription,
    tags, addTag, removeTag,
    isPublic, setPublic, isTemplate, setTemplate,
    saveVisualization, reset, chartType
  } = useVisualizationStore()

  const [tagInput, setTagInput] = useState('')
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    if (!title.trim()) {
      toast.error('Please enter a title')
      return
    }
    setSaving(true)
    let result
    try {
      result = await saveVisualization()
    } catch (e) {
      setSaving(false)
      toast.error('Save failed: ' + (e.message || 'Unknown error'))
      return
    }
    setSaving(false)
    if (result.error) {
      toast.error(result.error)
    } else {
      toast.success('Visualization saved!')
      setShowSaveDialog(false)
      reset()
      onSaved?.()
    }
  }

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      addTag(tagInput.trim())
      setTagInput('')
    }
  }

  return (
    <AnimatePresence>
      {showSaveDialog && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
          onClick={() => setShowSaveDialog(false)}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            onClick={e => e.stopPropagation()}
            className="gcard w-full max-w-md mx-4 overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-[#e8eaed] dark:border-[#2a3042]">
              <h2 className="text-sm font-semibold text-[#1a1c23] dark:text-[#e4e6eb]">Save Visualization</h2>
              <p className="text-[10px] text-[#9ca3af] dark:text-[#6b7280] mt-0.5">Configure details for your {chartType || ''} chart</p>
            </div>

            <div className="p-5 space-y-4">
              {/* Title */}
              <div>
                <label className="text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider block mb-1">Title *</label>
                <input
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="My Visualization"
                  className="ginput w-full px-3 py-2 text-xs"
                  autoFocus
                />
              </div>

              {/* Description */}
              <div>
                <label className="text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider block mb-1">Description</label>
                <textarea
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Brief description of this visualization..."
                  className="ginput w-full px-3 py-2 text-xs resize-none"
                  rows={2}
                />
              </div>

              {/* Tags */}
              <div>
                <label className="text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider block mb-1">Tags</label>
                <div className="flex gap-1 mb-1.5 flex-wrap">
                  {tags.map((tag, i) => (
                    <span key={i} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#EF843C]/10 text-[#EF843C] text-[9px] font-medium">
                      {tag}
                      <button onClick={() => removeTag(tag)} className="hover:text-[#dc2626]">&times;</button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-1">
                  <input
                    value={tagInput}
                    onChange={e => setTagInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                    placeholder="Add tag..."
                    className="ginput flex-1 px-2 py-1 text-[10px]"
                  />
                  <button onClick={handleAddTag} className="gbtn-primary text-[9px] px-2">Add</button>
                </div>
              </div>

              {/* Options */}
              <div className="space-y-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={isPublic} onChange={e => setPublic(e.target.checked)}
                    className="w-3.5 h-3.5 rounded border-[#d1d5db] text-[#EF843C] focus:ring-[#EF843C]" />
                  <span className="text-xs text-[#5f6368] dark:text-[#9aa0b0]">Make public</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={isTemplate} onChange={e => setTemplate(e.target.checked)}
                    className="w-3.5 h-3.5 rounded border-[#d1d5db] text-[#EF843C] focus:ring-[#EF843C]" />
                  <span className="text-xs text-[#5f6368] dark:text-[#9aa0b0]">Save as template</span>
                </label>
              </div>
            </div>

            <div className="px-5 py-3 border-t border-[#e8eaed] dark:border-[#2a3042] flex items-center justify-between">
              <button onClick={() => setShowSaveDialog(false)} className="gbtn-ghost text-xs">Cancel</button>
              <button onClick={handleSave} disabled={saving || !title.trim()}
                className={`gbtn-primary text-xs px-5 py-1.5 ${saving || !title.trim() ? 'opacity-50 cursor-not-allowed' : ''}`}>
                {saving ? (
                  <span className="flex items-center gap-1"><svg className="w-3 h-3 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="10"/><path d="M12 2v4"/></svg> Saving...</span>
                ) : 'Save'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
