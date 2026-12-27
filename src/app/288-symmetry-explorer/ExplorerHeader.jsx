import {
  graphsHeaderButton
} from './explorer-button-styles';

import './explorer-header.css';

const BASE = '/288-symmetry-explorer';

const VIEWS = [
  ['engine', 'Engine', 'Symmetry Explorer', ''],
  ['statistics', 'Statistics', 'Symmetry Statistics', '/statistics'],
  ['error', 'Inversions', 'Inversions', '/error'],
  ['values', 'Values', 'Values', '/values'],
  ['digits', 'Digits', 'Digits', '/digits'],
  ['sigma', 'Sigma', 'Sigma', '/sigma']
];

function EngineNavigation({ section }) {
  return (
    <div className="pm-explorer-engine-tabs">
      {[
        ['permissions', 'Search Permissions', ''],
        ['run', 'Run', '/run']
      ].map(([id, label, suffix]) => (
        <a
          key={id}
          href={BASE + suffix}
          aria-current={section === id ? 'page' : undefined}
          style={{
            ...graphsHeaderButton(section === id),
            textDecoration: 'none',
            height: 32,
            fontSize: 14,
            padding: '0 14px'
          }}
        >
          {label}
        </a>
      ))}
    </div>
  );
}

export default function ExplorerHeader({
  view,
  title,
  description,
  section = 'permissions',
  children
}) {
  const current = VIEWS.find(item => item[0] === view);
  const hasControls = view === 'engine' || Boolean(children);

  return (
    <div className="pm-explorer-header-frame">
      <header className="pm-explorer-header">

        <div className="pm-explorer-identity">
          <div className="pm-explorer-eyebrow">
            Physics Monastery · Geometry Research
          </div>

          <h1 className="pm-explorer-title">
            {title || current?.[2] || 'Symmetry Explorer'}
          </h1>
        </div>

        <nav
          className="pm-explorer-navigation"
          aria-label="Symmetry Explorer views"
        >
          {VIEWS.map(([id, label, , suffix]) => (
            <a
              key={id}
              href={BASE + suffix}
              aria-current={id === view ? 'page' : undefined}
              style={{
                ...graphsHeaderButton(id === view),
                width: '100%',
                height: 38,
                boxSizing: 'border-box',
                padding: '0 9px',
                fontSize: 15,
                textDecoration: 'none',
                justifyContent: 'center',
                whiteSpace: 'nowrap'
              }}
            >
              {label}
            </a>
          ))}
        </nav>

        {description && (
          <div className={
            'pm-explorer-description' +
            (!hasControls ? ' pm-explorer-description-wide' : '')
          }>
            {description}
          </div>
        )}

        {hasControls && (
          <div className="pm-explorer-controls">
            {view === 'engine' && (
              <EngineNavigation section={section} />
            )}

            {children && (
              <div className="pm-explorer-controls-row">
                {children}
              </div>
            )}
          </div>
        )}

      </header>
    </div>
  );
}
