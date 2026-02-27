'use client';
import React, { useState } from 'react';
import { RotateCw, Grid3x3, Maximize2, Lightbulb, Eye, Palette, Layers, Camera, ChevronDown } from 'lucide-react';

export default function Toolbar({
  onReset,
  onToggleFullscreen,
  onToggleCamera,
  onToggleWireframe,
  onToggleLighting,
  onToggleEnvironment,
  onToggleTransparency,
  onScreenshot,
  cameraMode,
  wireframe,
  lighting,
  transparency,
  environment
}) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const primaryButtons = [
    { icon: RotateCw, label: 'Reset', onClick: onReset, title: 'Reset camera view to default position' },
    { icon: Camera, label: cameraMode === 'perspective' ? '3D' : 'Ortho', onClick: onToggleCamera, title: 'Toggle between 3D perspective and orthographic projection' },
    { icon: Maximize2, label: 'Full', onClick: onToggleFullscreen, title: 'Toggle fullscreen mode' },
    { icon: Camera, label: 'Shot', onClick: onScreenshot, title: 'Capture a screenshot of the current view' },
  ];

  return (
    <div className="absolute left-4 top-4 glass-panel-lg rounded-3xl p-4 space-y-3 w-56 animate-fade-in-up">
      <div className="grid grid-cols-2 gap-2">
        {primaryButtons.map((btn, idx) => (
          <button
            key={idx}
            className="floating-button p-2.5 rounded-xl flex items-center justify-center gap-1.5 group"
            onClick={btn.onClick}
            title={btn.title}
          >
            <btn.icon size={15} className="group-hover:scale-110 transition-transform" />
            <span className="text-xs font-semibold">{btn.label}</span>
          </button>
        ))}
      </div>

      <div className="divider"></div>

      <button
        className={`w-full px-4 py-2.5 rounded-xl text-xs font-semibold border transition-all flex items-center justify-between ${
          showAdvanced
            ? 'bg-gradient-to-r from-cyan-500/25 to-blue-500/15 text-cyan-200 border-cyan-400/50'
            : 'border-white/15 text-white/70 hover:text-white hover:bg-white/5'
        }`}
        onClick={() => setShowAdvanced(!showAdvanced)}
      >
        <span>Advanced Options</span>
        <ChevronDown size={14} className={`transition-transform ${showAdvanced ? 'rotate-180' : ''}`} />
      </button>

      {showAdvanced && (
        <div className="space-y-2.5 pt-2 animate-fade-in-up">
          {/* Lighting Toggle */}
          <button
            className={`w-full px-3 py-2.5 rounded-lg text-xs text-left flex items-center gap-2.5 transition-all font-semibold ${
              lighting
                ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/10 text-cyan-300 border border-cyan-400/40 shadow-lg shadow-cyan-500/10'
                : 'bg-white/5 text-white/70 border border-white/15 hover:bg-white/10'
            }`}
            onClick={onToggleLighting}
            title="Enable/disable lighting effects"
          >
            <Lightbulb size={14} />
            <span className="flex-1">Lighting</span>
            <span className={`text-xs font-bold ${lighting ? 'text-cyan-400' : 'text-white/50'}`}>
              {lighting ? 'ON' : 'OFF'}
            </span>
          </button>
          
          {/* Wireframe Toggle */}
          <button
            className={`w-full px-3 py-2.5 rounded-lg text-xs text-left flex items-center gap-2.5 transition-all font-semibold ${
              wireframe
                ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/10 text-cyan-300 border border-cyan-400/40 shadow-lg shadow-cyan-500/10'
                : 'bg-white/5 text-white/70 border border-white/15 hover:bg-white/10'
            }`}
            onClick={onToggleWireframe}
            title="Show/hide model wireframe"
          >
            <Grid3x3 size={14} />
            <span className="flex-1">Wireframe</span>
            <span className={`text-xs font-bold ${wireframe ? 'text-cyan-400' : 'text-white/50'}`}>
              {wireframe ? 'ON' : 'OFF'}
            </span>
          </button>

          {/* Environment Button */}
          <button
            className="w-full px-3 py-2.5 rounded-lg text-xs text-left floating-button flex items-center gap-2.5 transition-all font-semibold"
            onClick={onToggleEnvironment}
            title="Cycle through different environment backgrounds"
          >
            <Palette size={14} />
            <span className="flex-1">Environment</span>
            <span className="text-xs font-bold text-cyan-300 capitalize">{environment}</span>
          </button>

          {/* Transparency Slider */}
          <div className="flex items-center gap-3 bg-white/5 rounded-lg p-3 border border-white/15">
            <Eye size={14} className="text-cyan-300 flex-shrink-0" />
            <div className="flex-1">
              <input
                type="range"
                min="0"
                max="100"
                value={Math.round(transparency * 100)}
                onChange={(e) => onToggleTransparency(parseInt(e.target.value) / 100)}
                className="w-full h-2 bg-white/20 rounded-full cursor-pointer accent-cyan-400"
              />
            </div>
            <span className="text-xs font-bold text-cyan-300 w-8 text-right">{Math.round(transparency * 100)}%</span>
          </div>
        </div>
      )}
    </div>
  );
}
