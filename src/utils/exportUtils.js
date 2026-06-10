export async function exportWidgetPNG(widgetId, title = 'widget') {
  const html2canvas = (await import('html2canvas')).default
  const element = document.getElementById(`widget-${widgetId}`)
  if (!element) throw new Error('Widget element not found')
  const canvas = await html2canvas(element, { scale: 2, backgroundColor: '#ffffff', useCORS: true })
  const link = document.createElement('a')
  link.download = `${title.replace(/\s+/g, '-').toLowerCase()}.png`
  link.href = canvas.toDataURL('image/png')
  link.click()
}

export async function exportWidgetCSV(data, title = 'widget') {
  const Papa = (await import('papaparse')).default
  const csv = Papa.unparse(data || [])
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `${title.replace(/\s+/g, '-').toLowerCase()}.csv`
  link.click()
  URL.revokeObjectURL(link.href)
}

export function downloadJSON(data, title = 'data') {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `${title.replace(/\s+/g, '-').toLowerCase()}.json`
  link.click()
  URL.revokeObjectURL(link.href)
}

export async function exportDashboardPDF(title = 'dashboard') {
  const { default: html2canvas } = await import('html2canvas')
  const { jsPDF } = await import('jspdf')
  const dashboardEl = document.querySelector('.dashboard-canvas-content')
  if (!dashboardEl) throw new Error('Dashboard element not found')

  const pdf = new jsPDF('l', 'mm', 'a4')
  const pageWidth = pdf.internal.pageSize.getWidth()
  const pageHeight = pdf.internal.pageSize.getHeight()

  pdf.setFontSize(18)
  pdf.text(title, 14, 20)
  pdf.setFontSize(10)
  pdf.text(`Generated: ${new Date().toLocaleString()}`, 14, 28)

  const widgets = dashboardEl.querySelectorAll('[id^="widget-"]')
  let yOffset = 40

  for (const widget of widgets) {
    if (yOffset + 60 > pageHeight) {
      pdf.addPage()
      yOffset = 20
    }

    try {
      const canvas = await html2canvas(widget, {
        scale: 2,
        backgroundColor: '#ffffff',
        useCORS: true,
        logging: false
      })
      const imgData = canvas.toDataURL('image/png')
      const imgWidth = pageWidth - 28
      const imgHeight = (canvas.height * imgWidth) / canvas.width
      pdf.addImage(imgData, 'PNG', 14, yOffset, imgWidth, Math.min(imgHeight, pageHeight - yOffset - 10))
      yOffset += Math.min(imgHeight, pageHeight - yOffset - 10) + 10
    } catch {
      pdf.setFontSize(10)
      pdf.text('Widget render failed', 14, yOffset + 20)
      yOffset += 30
    }
  }

  pdf.save(`${title.replace(/\s+/g, '-').toLowerCase()}-report.pdf`)
}
