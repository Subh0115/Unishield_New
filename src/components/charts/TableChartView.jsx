import React, { useMemo } from 'react'

export default function TableChartView({ data, config = {}, onClick }) {
  const columns = useMemo(() => {
    if (!data || data.length === 0) return []
    return Object.keys(data[0]).filter(k => k !== '_id' && k !== '_index')
  }, [data])

  if (!data || data.length === 0) {
    return <div className="h-full flex items-center justify-center text-[10px] text-[#9ca3af]">No data</div>
  }

  return (
    <div className="w-full h-full overflow-auto">
      <table className="w-full text-[11px]">
        <thead>
          <tr className="text-[9px] uppercase tracking-wider text-[#9ca3af] dark:text-[#6b7280] border-b border-[#e5e7eb] dark:border-[#2d3140]/50">
            {columns.map(col => (
              <th key={col} className="text-left py-2 px-2 font-medium whitespace-nowrap">{col}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.slice(0, 50).map((row, i) => (
            <tr key={i} onClick={onClick ? () => onClick(row) : undefined}
              className={`border-b border-[#e5e7eb]/50 dark:border-[#2d3140]/30 hover:bg-[#f9fafb]/50 dark:hover:bg-[#2d3140]/30 transition-colors ${onClick ? 'cursor-pointer' : ''}`}>
              {columns.map(col => {
                let val = row[col]
                if (val === null || val === undefined) val = '-'
                if (typeof val === 'object') val = JSON.stringify(val).slice(0, 30)
                if (col === 'timestamp' || col === '@timestamp') val = new Date(val).toLocaleString()
                return (
                  <td key={col} className="py-1.5 px-2 text-[#1a1c23] dark:text-[#e4e6eb] whitespace-nowrap max-w-[120px] truncate">
                    {String(val)}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
