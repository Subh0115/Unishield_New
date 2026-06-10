export function formatNumber(num) {
  if (num === null || num === undefined) return '-'
  if (num >= 1000000000) return (num / 1000000000).toFixed(1) + 'B'
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M'
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K'
  return num.toLocaleString()
}

export function formatPercentage(value, total) {
  if (!total) return '0%'
  return ((value / total) * 100).toFixed(1) + '%'
}

export function formatDuration(seconds) {
  if (seconds < 60) return seconds + 's'
  if (seconds < 3600) return Math.floor(seconds / 60) + 'm ' + (seconds % 60) + 's'
  return Math.floor(seconds / 3600) + 'h ' + Math.floor((seconds % 3600) / 60) + 'm'
}

export function formatTimestamp(ts) {
  if (!ts) return '-'
  try {
    return new Date(ts).toLocaleString()
  } catch {
    return ts
  }
}

export function truncate(str, max = 30) {
  if (!str) return ''
  return str.length > max ? str.slice(0, max) + '...' : str
}

export function severityLabel(level) {
  const n = parseInt(level) || 0
  if (n >= 15) return { label: 'Critical', color: '#dc2626', bg: 'bg-[#fef2f2] text-[#dc2626] dark:bg-[#dc26261a] dark:text-[#fca5a5]' }
  if (n >= 12) return { label: 'High', color: '#ea580c', bg: 'bg-[#fff7ed] text-[#ea580c] dark:bg-[#ea580c1a] dark:text-[#fdba74]' }
  if (n >= 7) return { label: 'Medium', color: '#ca8a04', bg: 'bg-[#fefce8] text-[#ca8a04] dark:bg-[#ca8a041a] dark:text-[#fde047]' }
  if (n >= 1) return { label: 'Low', color: '#16a34a', bg: 'bg-[#f0fdf4] text-[#16a34a] dark:bg-[#16a34a1a] dark:text-[#86efac]' }
  return { label: 'Info', color: '#2563eb', bg: 'bg-[#eff6ff] text-[#2563eb] dark:bg-[#3b82f61a] dark:text-[#93c5fd]' }
}
