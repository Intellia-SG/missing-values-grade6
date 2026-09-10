// src/components/CompareMeansDiagram.jsx
// Two small groups of data-value chips side by side (e.g. Team A's scores
// vs Team B's scores) — used for "compare two averages" questions. Means
// are NOT shown or computed here on purpose: the point of the question is
// to work out and compare both averages mentally, so the diagram only
// ever displays the raw data, never the answer.

const GROUP_COLOURS = [
  { fill: '#4A90D9', stroke: '#2E5C8A' },
  { fill: '#FF8A50', stroke: '#E65C00' },
];

export default function CompareMeansDiagram({
  labelA, valuesA = [],
  labelB, valuesB = [],
  unit = '',
}) {
  const colA = GROUP_COLOURS[0];
  const colB = GROUP_COLOURS[1];

  const group = (x, label, vals, colour) => (
    <g>
      <rect x={x} y="14" width="118" height="196" rx="16"
        fill={`${colour.fill}22`} stroke={colour.stroke} strokeWidth="3" />
      <text x={x + 59} y="38" textAnchor="middle" className="diagram-label">{label}</text>
      {vals.map((v, i) => (
        <g key={i}>
          <rect x={x + 14} y={52 + i * 42} width="90" height="32" rx="16"
            fill={colour.fill} stroke={colour.stroke} strokeWidth="2.5" />
          <text x={x + 59} y={52 + i * 42 + 22} textAnchor="middle" className="diagram-num-sm">
            {v}{unit ? ` ${unit}` : ''}
          </text>
        </g>
      ))}
    </g>
  );

  return (
    <svg
      viewBox="0 0 280 226"
      className="shape-dims-diagram"
      role="img"
      aria-label={`Compare ${labelA} data with ${labelB} data`}
    >
      {group(6, labelA, valuesA, colA)}
      {group(156, labelB, valuesB, colB)}
    </svg>
  );
}
