import React, { useState } from 'react'
import useVisualizationStore from '../../store/visualizationStore'
import ChartPreview from './ChartPreview'

const PALETTES = [
  { id: 'security', name: 'Security', colors: ['#dc2626', '#ea580c', '#ca8a04', '#16a34a', '#2563eb', '#7c3aed'] },
  { id: 'ocean', name: 'Ocean', colors: ['#0c4a6e', '#0369a1', '#0284c7', '#38bdf8', '#7dd3fc', '#bae6fd'] },
  { id: 'forest', name: 'Forest', colors: ['#14532d', '#166534', '#15803d', '#22c55e', '#4ade80', '#86efac'] },
  { id: 'sunset', name: 'Sunset', colors: ['#7c2d12', '#9a3412', '#c2410c', '#ea580c', '#f97316', '#fdba74'] },
  { id: 'neon', name: 'Neon', colors: ['#f43f5e', '#a855f7', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b'] },
  { id: 'pastel', name: 'Pastel', colors: ['#fca5a5', '#fdba74', '#fde047', '#86efac', '#93c5fd', '#d8b4fe'] },
  { id: 'monochrome', name: 'Mono', colors: ['#111827', '#374151', '#6b7280', '#9ca3af', '#d1d5db', '#f3f4f6'] },
  { id: 'cool', name: 'Cool', colors: ['#1e3a5f', '#2d5980', '#3d7ea6', '#5da0c7', '#87c2e0', '#b0d8f0'] },
  { id: 'warm', name: 'Warm', colors: ['#5c1a0a', '#8b2e0a', '#b8450a', '#e06010', '#f08020', '#f8a040'] },
  { id: 'cyber', name: 'Cyber', colors: ['#00ff41', '#00cc3a', '#009933', '#006626', '#39ff14', '#7fff00'] },
  { id: 'matrix', name: 'Matrix', colors: ['#00ff41', '#00cc3a', '#009933', '#006626', '#003d19', '#001a0b'] },
  { id: 'custom', name: 'Custom', colors: ['#EF843C', '#8b5cf6', '#06b6d4', '#22c55e', '#eab308', '#f97316'] }
]

export default function DesignStudio() {
  const { design, setDesign, display, setDisplay } = useVisualizationStore()
  const [tab, setTab] = useState('colors')

  const TABS = [
    { id: 'colors', label: 'Colors' },
    { id: 'typography', label: 'Typography' },
    { id: 'layout', label: 'Layout' },
    { id: 'labels', label: 'Labels' },
    { id: 'animation', label: 'Animation' }
  ]

  const safeDesign = {
    colors: { palette: 'security', custom: [], conditional: [], ...design.colors },
    typography: { title: { fontFamily: 'Inter', size: 18, weight: 'bold', color: '#ffffff' }, labels: { fontFamily: 'Inter', size: 11, color: '#9ca3af' }, ...design.typography },
    layout: { padding: [20, 30, 40, 50], background: 'transparent', border: { width: 0, color: '#2a3042', radius: 8 }, shadow: { x: 0, y: 2, blur: 8, color: 'rgba(0,0,0,0.15)' }, ...design.layout },
    labels: { show: true, position: 'outside', format: '{name}: {value}', ...design.labels },
    animation: { entry: { type: 'morph', duration: 1000, easing: 'ease-out' }, hover: { scale: 1.05, effect: 'highlight' }, ...design.animation }
  }
  const activePalette = PALETTES.find(p => p.id === (safeDesign.colors.palette || 'security')) || PALETTES[0]

  return (
    <div className="flex gap-3 h-full p-4">
      {/* Controls */}
      <div className="w-72 space-y-3 overflow-y-auto">
        <div className="flex gap-1 flex-wrap">
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`gbtn text-[10px] ${tab === t.id ? 'gbtn-primary' : 'gbtn-ghost'}`}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Colors Tab */}
        {tab === 'colors' && (
          <div className="space-y-3">
            <div className="gcard p-3">
              <label className="text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider block mb-2">Color Palette</label>
              <div className="grid grid-cols-2 gap-1.5">
                {PALETTES.map(p => (
                  <button key={p.id} onClick={() => setDesign('colors', { palette: p.id })}
                    className={`p-1.5 rounded-lg border transition-all ${safeDesign.colors.palette === p.id ? 'border-[#EF843C] ring-1 ring-[#EF843C]' : 'border-transparent hover:border-[#2d3140]'}`}>
                    <div className="flex gap-0.5 mb-0.5">
                      {p.colors.slice(0, 4).map((c, i) => (
                        <div key={i} className="flex-1 h-2 rounded-sm" style={{ backgroundColor: c }} />
                      ))}
                    </div>
                    <div className="text-[8px] text-[#9ca3af]">{p.name}</div>
                  </button>
                ))}
              </div>
            </div>

            {safeDesign.colors.palette === 'custom' && (
              <div className="gcard p-3">
                <label className="text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider block mb-2">Custom Colors</label>
                <div className="flex gap-2 flex-wrap">
                  {activePalette.colors.map((c, i) => (
                    <div key={i} className="flex items-center gap-1">
                      <input type="color" value={c} onChange={e => {
                        const newColors = [...safeDesign.colors.custom]
                        newColors[i] = e.target.value
                        setDesign('colors', { custom: newColors })
                      }} className="w-6 h-6 rounded cursor-pointer border-0" />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Typography Tab */}
        {tab === 'typography' && (
          <div className="space-y-3">
            {['title', 'labels', 'values'].map(section => (
              <div key={section} className="gcard p-3">
                <label className="text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider block mb-2 capitalize">{section}</label>
                <div className="space-y-1.5">
                  <div className="flex gap-2">
                    <select
                      value={safeDesign.typography[section]?.fontFamily || 'Inter'}
                      onChange={e => setDesign('typography', { [section]: { ...safeDesign.typography[section], fontFamily: e.target.value } })}
                      className="ginput text-[9px] px-1 py-1 flex-1">
                      <option>Inter</option><option>Roboto</option><option>Mono</option>
                    </select>
                    <input type="number" value={safeDesign.typography[section]?.size || 12}
                      onChange={e => setDesign('typography', { [section]: { ...safeDesign.typography[section], size: parseInt(e.target.value) } })}
                      className="ginput text-[9px] px-1 py-1 w-12" min={8} max={48} />
                  </div>
                  <input type="color" value={safeDesign.typography[section]?.color || '#ffffff'}
                    onChange={e => setDesign('typography', { [section]: { ...safeDesign.typography[section], color: e.target.value } })}
                    className="w-full h-5 rounded cursor-pointer" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Layout Tab */}
        {tab === 'layout' && (
          <div className="space-y-3">
            <div className="gcard p-3">
              <label className="text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider block mb-2">Canvas Padding</label>
              <div className="grid grid-cols-2 gap-2">
                {['Top', 'Right', 'Bottom', 'Left'].map((dir, i) => (
                  <div key={dir}>
                    <label className="text-[8px] text-[#9ca3af]">{dir}</label>
                    <input type="number" value={safeDesign.layout.padding[i]}
                      onChange={e => {
                        const newPad = [...safeDesign.layout.padding]
                        newPad[i] = parseInt(e.target.value) || 0
                        setDesign('layout', { padding: newPad })
                      }}
                      className="ginput text-[9px] px-1 py-1 w-full" min={0} max={100} />
                  </div>
                ))}
              </div>
            </div>
            <div className="gcard p-3">
              <label className="text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider block mb-2">Background</label>
              <select value={safeDesign.layout.background || 'transparent'}
                onChange={e => setDesign('layout', { background: e.target.value })}
                className="ginput text-[9px] px-1 py-1 w-full">
                <option value="transparent">Transparent</option>
                <option value="#1a1d27">Dark</option>
                <option value="#ffffff">White</option>
                <option value="#f5f6fa">Light Gray</option>
              </select>
            </div>
          </div>
        )}

        {/* Labels Tab */}
        {tab === 'labels' && (
          <div className="space-y-3">
            <div className="gcard p-3">
              <div className="flex items-center justify-between mb-2">
                <label className="text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider">Show Labels</label>
                <input type="checkbox" checked={safeDesign.labels.show}
                  onChange={e => setDesign('labels', { show: e.target.checked })}
                  className="toggle" />
              </div>
              <select value={safeDesign.labels.position}
                onChange={e => setDesign('labels', { position: e.target.value })}
                className="ginput text-[9px] px-1 py-1 w-full">
                <option value="outside">Outside</option>
                <option value="inside">Inside</option>
                <option value="center">Center</option>
              </select>
              <input value={safeDesign.labels.format}
                onChange={e => setDesign('labels', { format: e.target.value })}
                placeholder="{name}: {value}"
                className="ginput text-[9px] px-1 py-1 w-full mt-1" />
            </div>
          </div>
        )}

        {/* Animation Tab */}
        {tab === 'animation' && (
          <div className="space-y-3">
            <div className="gcard p-3">
              <label className="text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider block mb-2">Entry Animation</label>
              <select value={safeDesign.animation.entry?.type || 'none'}
                onChange={e => setDesign('animation', { entry: { ...safeDesign.animation.entry, type: e.target.value } })}
                className="ginput text-[9px] px-1 py-1 w-full">
                <option value="none">None</option>
                <option value="morph">Morph</option>
                <option value="slide">Slide</option>
                <option value="fade">Fade</option>
                <option value="bounce">Bounce</option>
                <option value="scale">Scale</option>
              </select>
              <div className="flex items-center gap-1 mt-1">
                <input type="number" value={safeDesign.animation.entry?.duration || 500}
                  onChange={e => setDesign('animation', { entry: { ...safeDesign.animation.entry, duration: parseInt(e.target.value) } })}
                  className="ginput text-[9px] px-1 py-1 w-16" min={100} max={5000} step={100} />
                <span className="text-[8px] text-[#9ca3af]">ms</span>
              </div>
              <select value={safeDesign.animation.entry?.easing || 'ease-out'}
                onChange={e => setDesign('animation', { entry: { ...safeDesign.animation.entry, easing: e.target.value } })}
                className="ginput text-[9px] px-1 py-1 w-full mt-1">
                <option value="ease">Ease</option><option value="ease-in">Ease In</option>
                <option value="ease-out">Ease Out</option><option value="ease-in-out">Ease In Out</option>
                <option value="bounce">Bounce</option><option value="elastic">Elastic</option>
              </select>
            </div>

            <div className="gcard p-3">
              <label className="text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider block mb-2">Hover Effect</label>
              <select
                value={safeDesign.animation.hover?.effect || 'none'}
                onChange={e => setDesign('animation', { hover: { ...safeDesign.animation.hover, effect: e.target.value } })}
                className="ginput text-[9px] px-1 py-1 w-full">
                <option value="none">None</option>
                <option value="highlight">Highlight</option>
                <option value="dim">Dim others</option>
                <option value="glow">Glow</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Preview */}
      <div className="flex-1 gcard overflow-hidden">
        <div className="px-3 py-2 text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider border-b border-[#e8eaed] dark:border-[#2a3042]">
          Live Preview
        </div>
        <div className="h-[calc(100%-32px)] max-h-[500px]">
          <ChartPreview />
        </div>
      </div>
    </div>
  )
}
