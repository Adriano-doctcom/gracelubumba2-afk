/**
 * @license
 * Apache-2.0
 */

import React, { useState } from 'react';

// Interfaces for our charts
export interface ChartSegment {
  name: string;
  value: number;
  color: string; // Tailwind bg- class or raw HEX/RGB
  colorText: string; // Matching text color class
}

export interface BarChartData {
  label: string;
  value: number;
  secondaryValue?: number;
  tooltipText?: string;
}

// 1. Dynamic Donut (Pie) Chart using Pure SVG
interface DonutChartProps {
  title: string;
  subtitle?: string;
  data: ChartSegment[];
  centerLabel?: string;
  centerValue?: string;
}

export function DonutChart({ title, subtitle, data, centerLabel, centerValue }: DonutChartProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const radius = 50;
  const strokeWidth = 14;
  const center = 75; // center of the SVG viewbox (150x150)
  const circumference = 2 * Math.PI * radius; // ~314.16

  let accumulatedPercent = 0;

  return (
    <div className="bg-white p-5 rounded-2xl border border-gray-150 shadow-sm flex flex-col h-full hover:shadow-md transition duration-200">
      <div>
        <h4 className="text-sm font-bold text-gray-900 tracking-tight">{title}</h4>
        {subtitle && <p className="text-[11px] text-gray-400 font-mono mt-0.5">{subtitle}</p>}
      </div>

      <div className="mt-4 flex flex-col sm:flex-row items-center justify-around gap-6 flex-1">
        {/* SVG Container */}
        <div className="relative w-36 h-36 shrink-0">
          <svg viewBox="0 0 150 150" className="w-full h-full transform -rotate-90">
            {/* Background Track Circle */}
            <circle
              cx={center}
              cy={center}
              r={radius}
              fill="transparent"
              stroke="#f3f4f6"
              strokeWidth={strokeWidth}
            />

            {/* Individual Segments */}
            {data.map((item, index) => {
              if (item.value <= 0 || total === 0) return null;
              
              const percent = (item.value / total) * 100;
              const strokeLength = (item.value / total) * circumference;
              const strokeOffset = circumference - (accumulatedPercent / 100) * circumference;
              
              accumulatedPercent += percent;

              const isHovered = activeIndex === index;

              return (
                <circle
                  key={item.name}
                  cx={center}
                  cy={center}
                  r={radius}
                  fill="transparent"
                  stroke={item.color}
                  strokeWidth={isHovered ? strokeWidth + 3 : strokeWidth}
                  strokeDasharray={`${strokeLength} ${circumference}`}
                  strokeDashoffset={strokeOffset}
                  strokeLinecap="round"
                  className="transition-all duration-300 cursor-pointer ease-out"
                  onMouseEnter={() => setActiveIndex(index)}
                  onMouseLeave={() => setActiveIndex(null)}
                  style={{
                    transformOrigin: '75px 75px',
                    filter: isHovered ? 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))' : 'none'
                  }}
                />
              );
            })}
          </svg>

          {/* Center Text Panel */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center select-none pointer-events-none">
            {activeIndex !== null ? (
              <>
                <span className="text-[10px] uppercase font-bold text-gray-400 font-sans">
                  {data[activeIndex].name}
                </span>
                <span className={`text-base font-black font-mono ${data[activeIndex].colorText}`}>
                  {total > 0 ? ((data[activeIndex].value / total) * 100).toFixed(1) : '0'}%
                </span>
                <span className="text-[9px] text-gray-400 font-mono">
                  ({data[activeIndex].value})
                </span>
              </>
            ) : (
              <>
                <span className="text-[9px] uppercase font-bold text-gray-400 font-sans tracking-wide">
                  {centerLabel || "Total"}
                </span>
                <span className="text-lg font-black text-slate-900 font-mono">
                  {centerValue || total}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Dynamic Legend Panel */}
        <div className="space-y-2 w-full max-w-xs text-xs font-semibold">
          {data.map((item, index) => {
            const isHovered = activeIndex === index;
            const pct = total > 0 ? ((item.value / total) * 100).toFixed(1) : '0';
            return (
              <div 
                key={item.name}
                onMouseEnter={() => setActiveIndex(index)}
                onMouseLeave={() => setActiveIndex(null)}
                className={`flex items-center justify-between p-1.5 rounded-lg transition-colors duration-150 cursor-pointer ${
                  isHovered ? 'bg-gray-50' : 'bg-transparent'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span 
                    className="w-3 h-3 rounded-md shrink-0 block" 
                    style={{ backgroundColor: item.color }} 
                  />
                  <span className={`text-gray-700 font-medium ${isHovered ? 'font-bold' : ''}`}>
                    {item.name}
                  </span>
                </div>
                <div className="text-right font-mono text-gray-650 shrink-0">
                  <span className="text-gray-900 font-black mr-1">{pct}%</span>
                  <span className="text-[10px] text-gray-400 mr-0.5">({item.value})</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}


// 2. High-Performance Multi-Bar Comparison Chart
interface BarChartProps {
  title: string;
  subtitle?: string;
  data: BarChartData[];
  primaryLabel: string;
  secondaryLabel?: string;
  primaryColor?: string; // Tailwind bg- class, e.g. "bg-blue-600"
  secondaryColor?: string; // Tailwind bg- class, e.g. "bg-indigo-600"
  valuePrefix?: string;
  valueSuffix?: string;
}

export function BarChart({
  title,
  subtitle,
  data,
  primaryLabel,
  secondaryLabel,
  primaryColor = "bg-blue-600",
  secondaryColor = "bg-rose-500",
  valuePrefix = "",
  valueSuffix = ""
}: BarChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  // Calculate scales
  const maxVal = Math.max(
    1, // prevent division by zero
    ...data.map(d => Math.max(d.value, d.secondaryValue || 0))
  );

  // Rounded grid ticks
  const tickCount = 4;
  const tickStep = maxVal / tickCount;
  const ticks = Array.from({ length: tickCount + 1 }, (_, i) => Math.round(i * tickStep));

  return (
    <div className="bg-white p-5 rounded-2xl border border-gray-150 shadow-sm flex flex-col h-full hover:shadow-md transition duration-200">
      <div className="flex justify-between items-start">
        <div>
          <h4 className="text-sm font-bold text-gray-900 tracking-tight">{title}</h4>
          {subtitle && <p className="text-[11px] text-gray-450 font-mono mt-0.5">{subtitle}</p>}
        </div>

        {/* Legend */}
        <div className="flex gap-3 text-[10px] font-bold uppercase tracking-wider font-mono">
          <div className="flex items-center gap-1.5">
            <span className={`w-2.5 h-2.5 rounded ${primaryColor} block`} />
            <span className="text-gray-500">{primaryLabel}</span>
          </div>
          {secondaryLabel && (
            <div className="flex items-center gap-1.5">
              <span className={`w-2.5 h-2.5 rounded ${secondaryColor} block`} />
              <span className="text-gray-500">{secondaryLabel}</span>
            </div>
          )}
        </div>
      </div>

      {/* Main Charts Body */}
      <div className="mt-6 flex-1 flex flex-col relative min-h-[220px]">
        {/* Y-Axis Grid Lines & Numbers */}
        <div className="absolute inset-0 flex flex-col justify-between pointer-events-none select-none text-[9px] font-mono text-gray-400">
          {ticks.slice().reverse().map((tick, idx) => (
            <div key={idx} className="w-full flex items-center gap-2 border-b border-gray-100/70 h-px pb-1 relative">
              <span className="w-10 text-left shrink-0 bg-white/70 backdrop-blur-[1px] font-bold">
                {valuePrefix}{tick.toLocaleString()}{valueSuffix}
              </span>
            </div>
          ))}
        </div>

        {/* Bars Container */}
        <div className="relative flex-1 flex items-end justify-around pl-12 z-10 gap-2 h-full">
          {data.map((item, idx) => {
            const hasSecondary = item.secondaryValue !== undefined;
            const primaryHeight = (item.value / maxVal) * 100;
            const secondaryHeight = hasSecondary ? ((item.secondaryValue || 0) / maxVal) * 100 : 0;
            
            const isHovered = hoveredIdx === idx;

            return (
              <div 
                key={item.label}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="flex-1 flex flex-col items-center group relative h-full justify-end cursor-pointer max-w-[60px]"
              >
                {/* Visual Bars Container */}
                <div className="w-full flex items-end justify-center gap-1 h-full pb-1">
                  {/* Primary Bar */}
                  <div className="flex-1 relative h-full flex items-end">
                    <div 
                      style={{ height: `${Math.max(4, primaryHeight)}%` }}
                      className={`w-full rounded-t-md transition-all duration-500 ease-out shadow-xs ${
                        isHovered ? 'brightness-110 shadow-sm scale-x-105' : 'opacity-90'
                      } ${primaryColor}`}
                    />
                  </div>

                  {/* Secondary Bar */}
                  {hasSecondary && (
                    <div className="flex-1 relative h-full flex items-end">
                      <div 
                        style={{ height: `${Math.max(4, secondaryHeight)}%` }}
                        className={`w-full rounded-t-md transition-all duration-500 ease-out shadow-xs ${
                          isHovered ? 'brightness-110 shadow-sm scale-x-105' : 'opacity-90'
                        } ${secondaryColor}`}
                      />
                    </div>
                  )}
                </div>

                {/* X-Axis Label */}
                <div className="text-[10px] font-bold text-gray-500 text-center truncate w-full mt-2 font-sans">
                  {item.label}
                </div>

                {/* Interactive Dynamic Tooltip Popup */}
                {isHovered && (
                  <div className="absolute bottom-16 left-1/2 transform -translate-x-1/2 bg-gray-900 border border-gray-850 text-white p-2.5 rounded-xl text-[10px] w-40 shadow-xl z-20 pointer-events-none transition duration-150 animate-in fade-in zoom-in-95">
                    <div className="font-bold border-b border-gray-800 pb-1 mb-1 truncate text-gray-100 uppercase">{item.label}</div>
                    <div className="space-y-0.5">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-400 font-medium">{primaryLabel}:</span>
                        <span className="font-mono font-black text-white">
                          {valuePrefix}{item.value.toLocaleString()}{valueSuffix}
                        </span>
                      </div>
                      {hasSecondary && (
                        <div className="flex justify-between items-center">
                          <span className="text-gray-400 font-medium">{secondaryLabel}:</span>
                          <span className="font-mono font-black text-rose-400">
                            {valuePrefix}{(item.secondaryValue || 0).toLocaleString()}{valueSuffix}
                          </span>
                        </div>
                      )}
                      {item.tooltipText && (
                        <div className="text-[9px] text-gray-400 italic pt-1 border-t border-gray-800 mt-1">
                          {item.tooltipText}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}


// 3. Compact Gauge Metric Visualizer
interface RadialGaugeProps {
  title: string;
  value: number; // e.g. 74 for 74%
  max?: number;
  label: string;
  description: string;
  colorClass?: string; // radial line color class, e.g. "stroke-emerald-600"
}

export function RadialGauge({
  title,
  value,
  max = 100,
  label,
  description,
  colorClass = "stroke-emerald-600"
}: RadialGaugeProps) {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));
  const r = 38;
  const c = 2 * Math.PI * r; // ~238.76
  const strokeOffset = c - (percentage / 100) * c;

  return (
    <div className="bg-white p-5 rounded-2xl border border-gray-150 shadow-sm flex items-center justify-between gap-4 hover:shadow-md transition duration-200">
      <div className="space-y-1.5 flex-1">
        <h4 className="text-xs font-bold text-gray-400 font-mono uppercase tracking-wide">{title}</h4>
        <div className="text-xl font-black text-slate-900 leading-tight">
          {percentage.toFixed(1)}% ({value}/{max})
        </div>
        <p className="text-[11px] text-gray-500 font-normal leading-tight">{description}</p>
      </div>

      <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
        <svg className="w-full h-full transform -rotate-90">
          {/* circle background segment */}
          <circle
            cx="48"
            cy="48"
            r={r}
            fill="transparent"
            stroke="#f1f5f9"
            strokeWidth="8"
          />
          {/* animated gauge circle overlay */}
          <circle
            cx="48"
            cy="48"
            r={r}
            fill="transparent"
            strokeWidth="8"
            strokeDasharray={c}
            strokeDashoffset={strokeOffset}
            strokeLinecap="round"
            className={`transition-all duration-1000 ease-in-out ${colorClass}`}
          />
        </svg>
        <span className="absolute text-xs font-black font-mono text-gray-800">
          {label}
        </span>
      </div>
    </div>
  );
}
