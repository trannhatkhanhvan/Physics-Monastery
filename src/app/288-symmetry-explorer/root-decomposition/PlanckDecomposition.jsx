
'use client';

import { useState } from 'react';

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

const heading = {
  padding: '9px 10px',
  textAlign: 'center',
  fontWeight: 'normal',
  color: '#b4c9e3',
  whiteSpace: 'nowrap'
};

function rootLabel(expression) {
  const sup = '⁰¹²³⁴⁵⁶⁷⁸⁹';

  return expression
    .replace(/\*\*(\d+)/g, (_, n) =>
      n.split('').map(d => sup[Number(d)]).join('')
    )
    .replace(/zhe_1/g, 'ж₁')
    .replace(/zhe_2/g, 'ж₂')
    .replace(/zhe_3/g, 'ж₃')
    .replace(/zhe_4/g, 'ж₄')
    .replace(/zhe_theta/g, 'жθ')
    .replace(/zhe_r/g, 'жᵣ')
    .replace(/\*/g, ' · ')
    .replace(/-/g, '−');
}

function signed(n) {
  return n > 0 ? `+${n}` : String(n);
}

export default function PlanckDecomposition({
  data, mode, view
}) {
  const [scope, setScope] = useState('combined');
  const [binary, setBinary] = useState(false);
  const [selected, setSelected] = useState(null);

  if (!data) {
    return (
      <section style={panel}>
        Regenerate the root decomposition snapshot
        to enable Planck populations.
      </section>
    );
  }

  const baseline = data.canonical[scope];

  const current =
    mode !== 'canonical' && data.candidate
      ? data.candidate[scope]
      : baseline;

  const difference =
    mode === 'difference' && Boolean(data.candidate);

  const joint = view === 'joint';

  function selectScope(value) {
    setScope(value);
    setSelected(null);
  }

  function displayCell(cell, oldCell, label, key) {
    const count = cell.population;

    const value = binary && !joint
      ? Number(count > 0)
      : count;

    const previous = binary && !joint
      ? Number(oldCell.population > 0)
      : oldCell.population;

    const shown = difference
      ? value - previous
      : value;

    const active = selected?.key === key;

    const opacity = binary && !joint
      ? 0.62
      : Math.min(0.85, 0.18 + Math.abs(shown)/36*0.7);

    const background = shown === 0
      ? '#121c2d'
      : difference
        ? shown > 0
          ? `rgba(49,148,117,${opacity})`
          : `rgba(181,74,74,${opacity})`
        : `rgba(65,133,207,${opacity})`;

    return (
      <td key={key} style={{ padding: 2 }}>
        <button
          title={label}
          onClick={() => setSelected({
            key, label, cell, oldCell
          })}
          style={{
            width: '100%',
            minWidth: 40,
            height: 40,
            color: '#edf4fc',
            background,
            border: active
              ? '1px solid #d5e8ff'
              : '1px solid #35485f',
            borderRadius: 4,
            font: 'inherit',
            cursor: 'pointer',
            fontVariantNumeric: 'tabular-nums'
          }}
        >
          {difference ? signed(shown) : shown}
        </button>
      </td>
    );
  }

  function showMembers(item) {
    if (!item) return null;

    const before = new Set(
      item.oldCell.members.map(m => m.number)
    );

    const after = new Set(
      item.cell.members.map(m => m.number)
    );

    const groups = difference
      ? [
          [
            'Added',
            item.cell.members.filter(
              m => !before.has(m.number)
            )
          ],
          [
            'Removed',
            item.oldCell.members.filter(
              m => !after.has(m.number)
            )
          ]
        ]
      : [['Equation membership', item.cell.members]];

    return (
      <section style={{
        ...panel,
        marginTop: 10
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 8
        }}>
          <h3 style={{
            fontWeight: 'normal',
            margin: 0
          }}>
            {item.label}
          </h3>

          <button
            style={graphsHeaderButton(false)}
            onClick={() => setSelected(null)}
          >
            Close
          </button>
        </div>

        {groups.map(([title, members]) => (
          <div key={title}>
            <p style={{ color: '#b4c9e3' }}>
              {title} ({members.length})
            </p>

            <div style={{
              display: 'grid',
              gridTemplateColumns:
                'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 6
            }}>
              {members.map(member => (
                <div
                  key={member.number}
                  style={{
                    border: '1px solid #35485f',
                    borderRadius: 4,
                    padding: 8
                  }}
                >
                  {member.number} · {member.constant_id}

                  {member.factors.map((factor, i) => (
                    <div
                      key={i}
                      style={{
                        fontSize: 13,
                        color: '#a9bed9',
                        marginTop: 4
                      }}
                    >
                      {factor.scope}
                      {' / '}
                      {factor.side}
                      {': '}
                      {factor.factor}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>
    );
  }

  return (
    <>
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 8,
        marginBottom: 12
      }}>
        {[
          ['combined', 'Combined'],
          ['external', 'External'],
          ['internal', 'Internal']
        ].map(([id, label]) => (
          <button
            key={id}
            style={graphsHeaderButton(scope === id)}
            onClick={() => selectScope(id)}
          >
            {label}
          </button>
        ))}

        {!joint && (
          <button
            style={graphsHeaderButton(binary)}
            onClick={() => setBinary(v => !v)}
          >
            Binary support
          </button>
        )}

        <span style={{
          color: '#b4c9e3',
          marginLeft: 'auto'
        }}>
          Support rank: {
            difference
              ? `${baseline.rank} → ${current.rank}`
              : current.rank
          }
          {' · '}
          Completeness deficit: {
            difference
              ? `${baseline.deficit} → ${current.deficit}`
              : current.deficit
          }
        </span>
      </div>

      {!joint ? (
        <section style={panel}>
          <h2 style={{
            fontWeight: 'normal',
            margin: '0 0 12px'
          }}>
            Planck divisor population
          </h2>

          <div style={{ overflowX: 'auto' }}>
            <table style={{
              width: '100%',
              borderSpacing: 3,
              fontSize: 17
            }}>
              <thead>
                <tr>
                  <th style={heading}>Column</th>

                  {data.divisors.map(d => (
                    <th key={d} style={heading}>
                      {d === 44 ? '!5' : d}
                    </th>
                  ))}

                  <th style={heading}>Coverage</th>
                </tr>
              </thead>

              <tbody>
                {current.columns.map((column, ci) => (
                  <tr key={column.column}>
                    <th style={heading}>
                      <i>P</i><sub>{column.column}</sub>
                    </th>

                    {column.cells.map((cell, j) =>
                      displayCell(
                        cell,
                        baseline.columns[ci].cells[j],
                        `Column ${column.column} — divisor ${data.divisors[j]}`,
                        `${ci}:${j}`
                      )
                    )}

                    <td style={{
                      ...heading,
                      color: column.status === 'incomplete'
                        ? '#edc28c'
                        : '#b4c9e3'
                    }}>
                      {column.coverage}/5

                      {column.missing.length > 0 && (
                        <div style={{ fontSize: 12 }}>
                          Missing: {column.missing.join(', ')}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns:
            'repeat(auto-fit, minmax(min(480px, 100%), 1fr))',
          gap: 10,
          alignItems: 'start'
        }}>
          {current.columns.map((column, ci) => (
            <section key={column.column} style={panel}>
              <h2 style={{
                fontWeight: 'normal',
                margin: '0 0 12px',
                fontSize: 21
              }}>
                <i>B</i><sub>{column.column}</sub>
                {' — Joint decomposition'}
              </h2>

              <div style={{ overflowX: 'auto' }}>
                <table style={{
                  width: '100%',
                  borderSpacing: 2
                }}>
                  <thead>
                    <tr>
                      <th style={heading}>Root action</th>

                      {data.divisors.map(d => (
                        <th key={d} style={heading}>
                          {d === 44 ? '!5' : d}
                        </th>
                      ))}

                      <th style={heading}>N</th>
                    </tr>
                  </thead>

                  <tbody>
                    {column.joint_rows.map((row, ri) => {
                      const old =
                        baseline.columns[ci].joint_rows[ri];

                      return (
                        <tr key={row.expression}>
                          <th style={{
                            ...heading,
                            textAlign: 'left',
                            fontSize: 14
                          }}>
                            {rootLabel(row.expression)}
                          </th>

                          {row.cells.map((cell, j) =>
                            displayCell(
                              cell,
                              old.cells[j],
                              `Column ${column.column} — ${rootLabel(row.expression)} — divisor ${data.divisors[j]}`,
                              `${ci}:${ri}:${j}`
                            )
                          )}

                          <td style={heading}>
                            {difference
                              ? signed(
                                  row.root_population -
                                  old.root_population
                                )
                              : row.root_population}
                          </td>
                        </tr>
                      );
                    })}

                    <tr>
                      <th style={heading}>Σ</th>

                      {column.cells.map((cell, j) => (
                        <td key={j} style={heading}>
                          {difference
                            ? signed(
                                cell.population -
                                baseline.columns[ci]
                                  .cells[j].population
                              )
                            : cell.population}
                        </td>
                      ))}

                      <td style={heading}>
                        {difference ? 0 : 36}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>
          ))}
        </div>
      )}

      {showMembers(selected)}

      <p style={{
        fontSize: 13,
        color: '#a9bed9'
      }}>
        Counts represent distinct equations containing
        an explicit divisor factor. An equation may
        contribute to multiple divisor columns.
        {' '}
        {joint && 'N is the independent root population.'}
      </p>
    </>
  );
}
