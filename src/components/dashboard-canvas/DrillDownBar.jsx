import React from 'react'
import useDashboardStore from '../../store/dashboardStore'

export default function DrillDownBar() {
  const { drillDownStack, drillUp, clearDrillDown } = useDashboardStore()

  if (drillDownStack.length === 0) return null

  return (
    <div className="mx-3 mb-2 flex items-center gap-2 px-3 py-1.5 bg-[#fefce8] dark:bg-[#EF843C]/5 border border-[#fde68a] dark:border-[#EF843C]/20 rounded-lg">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#ca8a04" strokeWidth="2">
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
      </svg>
      <span className="text-[10px] text-[#92400e] dark:text-[#d97706] font-medium">
        Drill-down: {drillDownStack.map(d => d.label || 'filter').join(' > ')}
      </span>
      <div className="flex-1" />
      <button onClick={drillUp} className="text-[9px] text-[#ca8a04] hover:underline">
        Back
      </button>
      <button onClick={clearDrillDown} className="text-[9px] text-[#dc2626] hover:underline">
        Clear
      </button>
    </div>
  )
}
