const graphsToolButton = {
  boxSizing: 'border-box',
  height: 32,
  minHeight: 32,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  border: '1px solid #54677f',
  borderRadius: 6,
  color: '#ecf2fc',
  background: '#0d1420',
  cursor: 'pointer',
  padding: '0 9px',
  fontSize: 12,
  lineHeight: 1,
  fontFamily: "'Times New Roman', Times, serif",
  whiteSpace: 'nowrap'
};

function graphsHeaderButton(active) {
  return {
    ...graphsToolButton,
    background: active
      ? 'linear-gradient(155deg, rgba(205,225,246,0.25) 0%, rgba(91,115,145,0.13) 42%, rgba(12,19,30,0.92) 100%)'
      : '#0d1420',
    borderColor: active ? '#a6c8ed' : '#54677f',
    boxShadow: active
      ? 'inset 0 1px 0 rgba(255,255,255,0.22), inset 0 -1px 0 rgba(120,155,190,0.12), 0 0 7px rgba(155,195,235,0.12)'
      : 'none',
    color: active ? '#ffffff' : '#ecf2fc',
    fontWeight: active ? 700 : 400
  };
}

export { graphsToolButton, graphsHeaderButton };
