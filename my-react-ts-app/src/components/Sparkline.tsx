import React from 'react';

type Props = {
  data: number[];
  width?: number;
  height?: number;
  stroke?: string;
  fill?: string;
};

function Sparkline({ data, width = 120, height = 40, stroke = '#06b6d4', fill = 'none' }: Props) {
  if (!data || data.length === 0) return <svg width={width} height={height} />;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const step = width / (data.length - 1);
  const points = data.map((d, i) => {
    const x = +(i * step).toFixed(2);
    const y = +((height - ((d - min) / range) * height)).toFixed(2);
    return `${x},${y}`;
  }).join(' ');

  // build path for stroke
  const dAttr = data.map((d, i) => {
    const x = +(i * step).toFixed(2);
    const y = +((height - ((d - min) / range) * height)).toFixed(2);
    return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
  }).join(' ');

  // area path for fill
  const areaPath = `${dAttr} L ${width} ${height} L 0 ${height} Z`;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden>
      <path d={areaPath} fill={fill} opacity={fill === 'none' ? 0 : 0.12} />
      <path d={dAttr} fill="none" stroke={stroke} strokeWidth={1.6} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

export default Sparkline;
