import React, { useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';

const CustomTooltip = ({ active, payload, labelFormatter, unit = '' }) => {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0];
  return (
    <div className="bg-white border border-border rounded-xl px-3 py-2 shadow-lg text-xs">
      <p className="font-bold text-ink">{labelFormatter ? labelFormatter(item) : item.name}</p>
      <p className="text-primary-700 font-semibold mt-0.5">
        {item.value}
        {unit}
      </p>
    </div>
  );
};

export const DonutChartWidget = ({
  data = [],
  centerValue,
  centerLabel,
  height = 184,
  onSliceClick,
  unit = '',
  enableLegendToggle = true,
  footerText,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [hidden, setHidden] = useState([]);

  const visibleData = data.filter((d) => !hidden.includes(d.name));

  const toggleItem = (name) => {
    if (!enableLegendToggle) return;
    setHidden((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  };

  return (
    <div className="flex flex-col items-center w-full">
      <div className="relative w-full min-w-0" style={{ height }}>
        <ResponsiveContainer width="100%" height={height}>
          <PieChart>
            <Pie
              data={visibleData}
              cx="50%"
              cy="50%"
              innerRadius={50}
              outerRadius={72}
              paddingAngle={3}
              dataKey="value"
              isAnimationActive={!prefersReducedMotion}
              animationDuration={650}
              onClick={(entry) => onSliceClick && entry?.name && onSliceClick(entry.name)}
              className={onSliceClick ? 'cursor-pointer outline-none' : 'outline-none'}
            >
              {visibleData.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip unit={unit} />} />
          </PieChart>
        </ResponsiveContainer>
        {(centerValue !== undefined || centerLabel) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
            <span className="text-2xl font-bold text-ink">{centerValue}</span>
            {centerLabel && (
              <span className="text-[10px] text-muted uppercase font-bold tracking-wide">
                {centerLabel}
              </span>
            )}
          </div>
        )}
      </div>

      <div className="w-full space-y-1.5 mt-2 pt-2 border-t border-border text-xs">
        {data.map((entry) => {
          const isHidden = hidden.includes(entry.name);
          return (
            <div key={entry.name} className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => toggleItem(entry.name)}
                aria-pressed={!isHidden}
                className={`flex items-center gap-2 text-left transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 rounded px-1 -mx-1 ${
                  isHidden ? 'opacity-40 line-through' : ''
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: entry.color }}
                />
                <span className="text-ink font-medium">{entry.name}</span>
              </button>
              {onSliceClick ? (
                <button
                  type="button"
                  onClick={() => onSliceClick(entry.name)}
                  className="font-bold text-ink hover:text-primary-700 hover:underline"
                >
                  {entry.value}
                </button>
              ) : (
                <span className="font-bold text-ink">{entry.value}</span>
              )}
            </div>
          );
        })}
      </div>
      {footerText && <p className="text-[11px] text-muted mt-2 text-center">{footerText}</p>}
    </div>
  );
};

const GREEN_BAR_SHADES = ['#0F4A28', '#15803D', '#22A04B', '#22A04B', '#86D19A'];

export const HorizontalBarChartWidget = ({ data = [], height = 210 }) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="w-full min-w-0" style={{ height }}>
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} layout="vertical" margin={{ left: 6, right: 16, top: 4, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E4EBE6" />
          <XAxis type="number" hide />
          <YAxis
            dataKey="name"
            type="category"
            width={125}
            tick={{ fontSize: 11, fill: '#0F1A14' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            content={
              <CustomTooltip
                labelFormatter={(item) => item?.payload?.name || ''}
                unit=" skills"
              />
            }
          />
          <Bar
            dataKey="count"
            barSize={18}
            radius={[0, 6, 6, 0]}
            isAnimationActive={!prefersReducedMotion}
            animationDuration={650}
          >
            {data.map((entry, idx) => (
              <Cell
                key={entry.categoryId || entry.name}
                fill={GREEN_BAR_SHADES[idx % GREEN_BAR_SHADES.length]}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
