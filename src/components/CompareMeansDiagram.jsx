// src/components/CompareMeansDiagram.jsx
// Side-by-side comparison cards showing known parts, '?' missing part, and total.
// Wide 360×220 viewBox prevents label overlap or edge clipping.

const GROUP_COLOURS = [
  { fill: '#4A90D9', stroke: '#2E5C8A' },
  { fill: '#FF8A50', stroke: '#E65C00' },
];

export default function CompareMeansDiagram({
  labelA, valuesA = [], totalA = '',
  labelB, valuesB = [], totalB = '',
  unit = '',
}) {
  const colA = GROUP_COLOURS[0];
  const colB = GROUP_COLOURS[1];

  const shortLabel = (s) => {
    const clean = String(s || '').replace(/^the\s+/i, '');
    return clean.length > 16 ? clean.slice(0, 15) + '…' : clean;
  };

  const group = (x, label, vals, total, colour) => (
    <g>
      <rect
        x={x} y="8" width="156" height="204" rx="16"
        fill={`${colour.fill}22`} stroke={colour.stroke} strokeWidth="2.5"
      />
      <text x={x + 78} y="30" textAnchor="middle" className="diagram-label">
        {shortLabel(label)}
      </text>

      {vals.map((v, i) => (
        <g key={i}>
          <rect
            x={x + 18} y={42 + i * 38} width="120" height="30" rx="15"
            fill={colour.fill} stroke={colour.stroke} strokeWidth="2"
          />
          <text x={x + 78} y={42 + i * 38 + 20} textAnchor="middle" className="diagram-num-sm">
            {v}{unit ? ` ${unit}` : ''}
          </text>
        </g>
      ))}

      {/* Missing '?' slot */}
      <rect
        x={x + 18} y={42 + vals.length * 38} width="120" height="30" rx="15"
        fill="#FFF9C4" stroke="#FFB300" strokeWidth="2" strokeDasharray="5 3"
      />
      <text x={x + 78} y={42 + vals.length * 38 + 20} textAnchor="middle" className="diagram-num-sm">
        ? (missing)
      </text>

      {total && (
        <text x={x + 78} y="196" textAnchor="middle" className="diagram-label" style={{ fill: '#fde047' }}>
          Total: {total}
        </text>
      )}
    </g>
  );

  return (
    <svg
      viewBox="0 0 360 220"
      className="shape-dims-diagram"
      role="img"
      aria-label={`Compare ${labelA} data with ${labelB} data`}
    >
      {group(8, labelA, valuesA, totalA, colA)}
      {group(196, labelB, valuesB, totalB, colB)}
    </svg>
  );
}
