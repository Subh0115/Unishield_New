import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import useVisualizationStore from '../../store/visualizationStore'
import TypeSelector from './TypeSelector'
import DataConfig from './DataConfig'
import DesignStudio from './DesignStudio'
import SaveDialog from './SaveDialog'
import { Icon } from '../../utils/icons'

export default function VizBuilderWizard({ onSaved }) {
  const { currentStep, totalSteps, chartType, nextStep, prevStep, reset, setShowSaveDialog } = useVisualizationStore()

  const STEPS = [
    { num: 1, label: 'Chart Type', icon: 'chart' },
    { num: 2, label: 'Data Configuration', icon: 'search' },
    { num: 3, label: 'Design Studio', icon: 'palette' },
    { num: 4, label: 'Save', icon: 'save' }
  ]

  const canNext = () => {
    if (currentStep === 1) return !!chartType
    if (currentStep === 2) return true
    if (currentStep === 3) return true
    return false
  }

  const handleSave = () => {
    setShowSaveDialog(true)
  }

  return (
    <div className="flex flex-col h-full">
      {/* Step indicators */}
      <div className="gcard px-6 py-3 mb-3">
        <div className="flex items-center justify-between max-w-3xl mx-auto">
          {STEPS.map((step, i) => (
            <React.Fragment key={step.num}>
              <div className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                  currentStep === step.num
                    ? 'bg-[#EF843C] text-white shadow-lg shadow-[#EF843C]/30'
                    : currentStep > step.num
                      ? 'bg-[#16a34a] text-white'
                      : 'bg-[#f3f4f6] dark:bg-[#2d3140] text-[#9ca3af] dark:text-[#6b7280]'
                }`}>
                  {currentStep > step.num ? <Icon name="check" size={12} className="text-white" /> : <Icon name={step.icon} size={14} className="text-current" />}
                </div>
                <span className={`text-xs font-medium hidden sm:inline ${
                  currentStep === step.num ? 'text-[#EF843C]' : 'text-[#9ca3af] dark:text-[#6b7280]'
                }`}>
                  {step.label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`flex-1 h-0.5 mx-2 rounded ${
                  currentStep > step.num ? 'bg-[#16a34a]' : 'bg-[#e5e7eb] dark:bg-[#2d3140]'
                }`} />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Step content */}
      <div className="flex-1 overflow-y-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.15 }}
            className="h-full"
          >
            {currentStep === 1 && <TypeSelector />}
            {currentStep === 2 && <DataConfig />}
            {currentStep === 3 && <DesignStudio />}
            {currentStep === 4 && (
              <div className="h-full flex items-center justify-center">
                <div className="text-center p-8">
                  <Icon name="palette" size={48} className="text-[#EF843C] mb-4" />
                  <h2 className="text-lg font-semibold text-[#1a1c23] dark:text-[#e4e6eb] mb-2">Ready to Save!</h2>
                  <p className="text-xs text-[#9ca3af] dark:text-[#6b7280] mb-6 max-w-md">
                    Your visualization is complete. Review the preview below and save it to your library.
                  </p>
                  <button onClick={handleSave} className="gbtn-primary px-6 py-2">
                    Save Visualization
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation buttons */}
      <div className="gcard px-4 py-3 mt-3">
        <div className="flex items-center justify-between max-w-3xl mx-auto">
          <div>
            {currentStep > 1 ? (
              <button onClick={prevStep} className="gbtn-ghost gap-1 inline-flex items-center">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6" /></svg>
                Back
              </button>
            ) : (
              <button onClick={reset} className="gbtn-ghost text-[#dc2626]">
                Cancel
              </button>
            )}
          </div>
          <div className="text-[10px] text-[#9ca3af]">Step {currentStep} of {totalSteps}</div>
          <div>
            {currentStep < totalSteps ? (
              <button onClick={nextStep} disabled={!canNext()} className={`gbtn-primary gap-1 inline-flex items-center ${!canNext() ? 'opacity-50 cursor-not-allowed' : ''}`}>
                Next
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6" /></svg>
              </button>
            ) : (
              <button onClick={handleSave} className="gbtn-primary gap-1 inline-flex items-center">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" /><polyline points="17 21 17 13 7 13 7 21" /><polyline points="7 3 7 8 15 8" /></svg>
                Save
              </button>
            )}
          </div>
        </div>
      </div>

      <SaveDialog onSaved={onSaved} />
    </div>
  )
}
