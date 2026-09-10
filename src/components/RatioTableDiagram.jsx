// src/components/RatioTableDiagram.jsx
// A simple two-row equivalent-ratio table — one known row, one row with a
// missing cell — used for "missing value in a ratio table" questions
// (6.RP.A.3 style proportional reasoning: scale a known ratio up or down
// to find the missing partner value).

export default function RatioTableDiagram({
  leftLabel = 'A',
  rightLabel = 'B',
  rows = [],          // [{ left, right, missing: 'left' | 'right' | 'none' }]
  previewValue = null,
}) {
  const cell = (value, isMissing, key) => (
    <div
      key={key}
      style={{
        flex: 1,
        minWidth: 0,
        textAlign: 'center',
        fontFamily: 'var(--font-display)',
        fontWeight: 800,
        fontSize: '1.1rem',
        padding: '10px 6px',
        borderRadius: 10,
        background: isMissing ? '#FFF9C4' : 'rgba(255,255,255,0.06)',
        border: isMissing ? '2px dashed #FFB300' : '1px solid rgba(255,255,255,0.12)',
        color: isMissing ? '#7a5b00' : 'var(--color-text)',
      }}
    >
      {isMissing ? (previewValue != null ? previewValue : '?') : value}
    </div>
  );

  return (
    <div
      role="img"
      aria-label={`Ratio table with ${leftLabel} and ${rightLabel}`}
      style={{ width: '100%', maxWidth: 320, margin: '4px auto' }}
    >
      {/* Header row */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
        <div style={{
          flex: 1, textAlign: 'center', fontFamily: 'var(--font-body)', fontWeight: 800,
          fontSize: '0.72rem', letterSpacing: '0.06em', textTransform: 'uppercase',
          color: 'rgba(255,255,255,0.65)',
        }}>{leftLabel}</div>
        <div style={{
          flex: 1, textAlign: 'center', fontFamily: 'var(--font-body)', fontWeight: 800,
          fontSize: '0.72rem', letterSpacing: '0.06em', textTransform: 'uppercase',
          color: 'rgba(255,255,255,0.65)',
        }}>{rightLabel}</div>
      </div>

      {/* Data rows */}
      {rows.map((row, i) => (
        <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 6, alignItems: 'center' }}>
          {cell(row.left, row.missing === 'left', `l${i}`)}
          <span aria-hidden="true" style={{ color: 'rgba(255,255,255,0.4)', fontWeight: 800 }}>:</span>
          {cell(row.right, row.missing === 'right', `r${i}`)}
        </div>
      ))}
    </div>
  );
}
