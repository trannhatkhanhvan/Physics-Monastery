
'use client';

import { useState } from 'react';

import PlanckDecomposition from './PlanckDecomposition';


import {
  graphsHeaderButton
} from '../explorer-button-styles';

const panel = {
  background: 'rgba(15,23,38,0.94)',
  border: '1px solid #54677f',
  borderRadius: 8,
  padding: 14,
  minWidth: 0
};

const headingCell = {
  padding: '7px 8px',
  textAlign: 'center',
  fontWeight: 'normal',
  color: '#b4c9e3',
  whiteSpace: 'nowrap'
};

const totalCell = {
  ...headingCell,
  color: '#f0f5ff',
  fontWeight: 'bold'
};

function signed(value) {
  return value > 0 ? `+${value}` : String(value);
}

function rootLabel(expression) {
  const superscripts = {
    0: '⁰', 1: '¹', 2: '²', 3: '³',
    4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷',
    8: '⁸', 9: '⁹'
  };

  return expression
    .replace(/\*\*(\d+)/g, (_, n) =>
      n.split('').map(d => superscripts[d]).join('')
    )
    .replace(/zhe_1/g, 'ж₁')
    .replace(/zhe_2/g, 'ж₂')
    .replace(/zhe_3/g, 'ж₃')
    .replace(/zhe_4/g, 'ж₄')
    .replace(/zhe_theta/g, 'жθ')
    .replace(/zhe_r/g, 'жr')
    .replace(/\*/g, ' · ')
    .replace(/-/g, '−');
}

function difference(a, b) {
  return (b || 0) - (a || 0);
}

export default function RootDecomposition({ data }) {

  const [mode, setMode] = useState('canonical');
  const [view, setView] = useState('root');

  const [fullSignatures, setFullSignatures] =
    useState(false);
  const [showWalsh, setShowWalsh] = useState(false);
  const [selected, setSelected] = useState(null);

  const alternate = data.candidate?.matrices;

  const isDifference =
    mode === 'difference' && Boolean(alternate);

  const matrices =
    mode !== 'canonical' && alternate
      ? alternate
      : data.canonical;

  const activeCell = selected
    ? matrices[selected.matrix]
        .cells[selected.row][selected.column]
    : null;

  const originalCell = selected
    ? data.canonical[selected.matrix]
        .cells[selected.row][selected.column]
    : null;

  function cellBackground(value, admissible) {

    if (!admissible) return '#18202c';

    if (isDifference) {
      if (value === 0) return '#121c2d';

      return value > 0
        ? `rgba(49,148,117,${Math.min(0.85,0.25+value/36)})`
        : `rgba(181,74,74,${Math.min(0.85,0.25+Math.abs(value)/36)})`;
    }

    return value === 0
      ? '#121c2d'
      : `rgba(65,133,207,${0.2+0.65*value/36})`;
  }

  function visibleColumns(matrix) {

    if (
      !fullSignatures &&
      [6,8].includes(matrix.column)
    ) {
      return [0, 3];
    }

    return matrix.columns.map((_, i) => i);
  }

  function numberLabel(value) {
    return isDifference ? signed(value) : value;
  }

  const currentMembership = new Set(
    activeCell?.members.map(m => m.number) || []
  );

  const baselineMembership = new Set(
    originalCell?.members.map(m => m.number) || []
  );

  const added = activeCell?.members.filter(
    m => !baselineMembership.has(m.number)
  ) || [];

  const removed = originalCell?.members.filter(
    m => !currentMembership.has(m.number)
  ) || [];

  return (
    <>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 10,
        marginBottom: 14
      }}>
        <div>
          <h2 style={{
            fontSize: 26,
            fontWeight: 'normal',
            margin: '0 0 6px'
          }}>
            Root Decomposition
          </h2>

          <span style={{
            color: '#b4c9e3',
            fontSize: 14
          }}>
            288 equations · 8 columns · 44 direct root actions
          </span>
        </div>

        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 8
        }}>
          {[
            ['canonical', 'Canonical'],
            ['candidate', 'Candidate'],
            ['difference', 'Difference']
          ].map(([id, label]) => (
            <button
              key={id}
              disabled={
                id !== 'canonical' && !alternate
              }
              onClick={() => setMode(id)}
              style={{
                ...graphsHeaderButton(mode === id),
                opacity:
                  id !== 'canonical' && !alternate
                    ? 0.35 : 1,
                fontSize: 14
              }}
            >
              {label}
            </button>
          ))}

          {[
            ['root', 'Roots'],
            ['planck', 'Planck'],
            ['joint', 'Joint']
          ].map(([id, label]) => (
            <button
              key={id}
              style={graphsHeaderButton(view === id)}
              onClick={() => {
                setView(id);
                setSelected(null);
              }}
            >
              {label}
            </button>
          ))}

          {view === 'root' && (
          <>
          <button
            style={graphsHeaderButton(fullSignatures)}
            onClick={() =>
              setFullSignatures(v => !v)
            }
          >
            Full signatures
          </button>

          <button
            style={graphsHeaderButton(showWalsh)}
            onClick={() => setShowWalsh(v => !v)}
          >
            Walsh
          </button>
          </>
          )}


          <button
            style={graphsHeaderButton(false)}
            onClick={() => window.location.reload()}
          >
            Refresh
          </button>
        </div>
      </div>

      {mode !== 'canonical' && alternate && (
        <p style={{ color: '#e7ce9c' }}>
          {data.candidate.name}
          {' — '}
          Structural proposal; numerical validity
          has not yet been established.
        </p>
      )}

      {view !== 'root' && (
        <PlanckDecomposition
          key={`${view}:${mode}`}
          data={data.planck}
          mode={mode}
          view={view}
        />
      )}

      {view === 'root' && (
      <div style={{
        display: 'grid',
        gridTemplateColumns:
          'repeat(auto-fit, minmax(min(480px, 100%), 1fr))',
        gap: 10,
        alignItems: 'start'
      }}>
        {matrices.map((matrix, mi) => {

          const baseline = data.canonical[mi];

          const indices = visibleColumns(matrix);

          const reducedWalsh =
            !fullSignatures && matrix.even_walsh;

          const walsh =
            reducedWalsh || matrix.walsh;

          const baselineWalsh =
            reducedWalsh
              ? baseline.even_walsh
              : baseline.walsh;

          return (
            <section
              key={matrix.column}
              style={panel}
            >
              <div style={{
                display: 'flex',
                alignItems: 'baseline',
                justifyContent: 'space-between',
                gap: 10
              }}>
                <h2 style={{
                  fontWeight: 'normal',
                  fontSize: 21,
                  margin: '0 0 12px'
                }}>
                  <i>N</i><sub>{matrix.column}</sub>
                  {' — '}{matrix.title}
                </h2>

                <span style={{
                  color: '#b4c9e3',
                  whiteSpace: 'nowrap'
                }}>
                  Σ = {isDifference ? 0 : matrix.total}
                </span>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table style={{
                  width: '100%',
                  borderCollapse: 'separate',
                  borderSpacing: 3,
                  fontSize: 16,
                  tableLayout: 'auto'
                }}>
                  <thead>
                    <tr>
                      <th style={headingCell}>
                        {
                          [1,2,4].includes(matrix.column)
                            ? 'Power'
                            : ''
                        }
                      </th>

                      {indices.map(j => (
                        <th key={j} style={headingCell}>
                          {matrix.columns[j]}
                        </th>
                      ))}

                      <th style={totalCell}>Σ</th>
                    </tr>
                  </thead>

                  <tbody>
                    {matrix.cells.map((row, ri) => (
                      <tr key={ri}>
                        <th style={headingCell}>
                          {matrix.rows[ri]}
                        </th>

                        {indices.map(ci => {

                          const cell = row[ci];

                          const value = isDifference
                            ? difference(
                                baseline.cells[ri][ci]
                                  .population,
                                cell.population
                              )
                            : cell.population;

                          const active =
                            selected?.matrix === mi &&
                            selected?.row === ri &&
                            selected?.column === ci;

                          return (
                            <td key={ci} style={{
                              padding: 0,
                              textAlign: 'center'
                            }}>
                              <button
                                disabled={!cell.admissible}
                                title={
                                  rootLabel(cell.expression)
                                  + (
                                    cell.admissible
                                      ? ''
                                      : ' — excluded'
                                  )
                                }
                                onClick={() =>
                                  setSelected({
                                    matrix: mi,
                                    row: ri,
                                    column: ci
                                  })
                                }
                                style={{
                                  width: '100%',
                                  minWidth: 32,
                                  height: 40,
                                  borderRadius: 4,
                                  border: active
                                    ? '1px solid #d5e8ff'
                                    : '1px solid #35485f',
                                  background: cellBackground(
                                    value,
                                    cell.admissible
                                  ),
                                  color: cell.admissible
                                    ? '#edf4fc'
                                    : '#68798c',
                                  font: 'inherit',
                                  cursor: cell.admissible
                                    ? 'pointer'
                                    : 'default',
                                  fontVariantNumeric:
                                    'tabular-nums'
                                }}
                              >
                                {cell.admissible
                                  ? numberLabel(value)
                                  : '—'}
                              </button>
                            </td>
                          );
                        })}

                        <td style={totalCell}>
                          {numberLabel(
                            isDifference
                              ? difference(
                                  baseline.row_totals[ri],
                                  matrix.row_totals[ri]
                                )
                              : matrix.row_totals[ri]
                          )}
                        </td>
                      </tr>
                    ))}

                    {matrix.cells.length > 1 && (
                      <tr>
                        <th style={totalCell}>Σ</th>

                        {indices.map(ci => (
                          <td key={ci} style={totalCell}>
                            {numberLabel(
                              isDifference
                                ? difference(
                                    baseline.column_totals[ci],
                                    matrix.column_totals[ci]
                                  )
                                : matrix.column_totals[ci]
                            )}
                          </td>
                        ))}

                        <td style={totalCell}>
                          {isDifference ? 0 : matrix.total}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {showWalsh && walsh && (
                <div style={{
                  borderTop: '1px solid #35485f',
                  marginTop: 12,
                  paddingTop: 10
                }}>
                  <div style={{
                    marginBottom: 8,
                    color: '#b4c9e3'
                  }}>
                    Walsh decomposition
                  </div>

                  {walsh.map((entry, i) => (
                    <div
                      key={entry.signature}
                      style={{
                        display: 'grid',
                        gridTemplateColumns:
                          '62px minmax(0, 1fr) 42px',
                        alignItems: 'center',
                        gap: 8,
                        padding: '3px 0',
                        fontSize: 14
                      }}
                    >
                      <span>
                        W<sub>{entry.signature}</sub>
                      </span>

                      <span style={{
                        color: '#a9bed9',
                        overflowWrap: 'anywhere'
                      }}>
                        {entry.contrast}
                      </span>

                      <span style={{
                        textAlign: 'right',
                        fontVariantNumeric: 'tabular-nums'
                      }}>
                        {signed(
                          isDifference
                            ? difference(
                                baselineWalsh[i].coefficient,
                                entry.coefficient
                              )
                            : entry.coefficient
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {selected?.matrix === mi && activeCell && (
                <div style={{
                  borderTop: '1px solid #35485f',
                  marginTop: 12,
                  paddingTop: 12
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8
                  }}>
                    <strong style={{
                      fontWeight: 'normal',
                      fontSize: 19
                    }}>
                      {rootLabel(activeCell.expression)}
                    </strong>

                    <button
                      style={graphsHeaderButton(false)}
                      onClick={() => setSelected(null)}
                    >
                      Close
                    </button>
                  </div>

                  <p style={{
                    margin: '8px 0',
                    color: '#b4c9e3'
                  }}>
                    {isDifference
                      ? `${originalCell.population} → ${activeCell.population} equations`
                      : `${activeCell.population} equations`
                    }
                    {' · '}{activeCell.parity}
                  </p>

                  {(isDifference
                    ? [
                        ['Added', added, '#94e2bd'],
                        ['Removed', removed, '#ffb1b1']
                      ]
                    : [
                        [
                          'Equation membership',
                          activeCell.members,
                          '#edf4fc'
                        ]
                      ]
                  ).map(([label, members, color]) => (
                    <div key={label}>
                      <div style={{
                        color: '#a9bed9',
                        fontSize: 13,
                        margin: '8px 0'
                      }}>
                        {label} ({members.length})
                      </div>

                      <div style={{
                        display: 'grid',
                        gridTemplateColumns:
                          'repeat(auto-fit, minmax(115px, 1fr))',
                        gap: 6
                      }}>
                        {members.map(member => (
                          <div
                            key={member.number}
                            style={{
                              border: '1px solid #35485f',
                              borderRadius: 4,
                              padding: '6px 8px',
                              color,
                              fontSize: 14
                            }}
                          >
                            <span style={{
                              color: '#8fa7c5',
                              marginRight: 7
                            }}>
                              {member.number}
                            </span>

                            {member.constant_id}

                            {member.sign === -1 && (
                              <span title="Overall root sign reversed">
                                {' (−)'}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>
      )}

      {view === 'root' && (
      <p style={{
        color: '#a9bed9',
        fontSize: 13
      }}>
        Zero: admissible but unoccupied.
        {' · '}
        Dash: excluded from the direct-root vocabulary.
        {' · '}
        Select a matrix cell to inspect its equations.
      </p>
      )}
    </>
  );
}
