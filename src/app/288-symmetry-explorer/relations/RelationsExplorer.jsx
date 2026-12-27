"use client";
import ExplorerHeader from '../ExplorerHeader';

import { useMemo, useState } from "react";
import RelationDiagnostics from "./RelationDiagnostics";
import { graphsHeaderButton } from "../explorer-button-styles";

const columnColors = [
  "#85b3e5",
  "#b7a0de",
  "#7ec4bb",
  "#d7ae75",
  "#a1c58e",
  "#d5a0bc",
  "#91bbd4",
  "#c4b290",
];

const panel = {
  border: "1px solid #43536a",
  borderRadius: 8,
  background: "rgba(18,26,39,.88)",
  padding: 16,
};

export default function RelationsExplorer({ data }) {
  const [selected, setSelected] = useState(null);
  const [query, setQuery] = useState("");
  const [view, setView] = useState("constants");
  const [family, setFamily] = useState("all");
  const [expanded, setExpanded] = useState(null);

  const nodes = data.nodes;

  const byNumber = useMemo(
    () => Object.fromEntries(
      nodes.map(n => [n.number, n])
    ),
    [nodes]
  );

  const active = selected
    ? byNumber[selected]
    : null;

  const neighbors = new Set(
    active?.neighbors || []
  );

  const families = [
    ...new Set(data.relations.map(r => r.family)),
  ].sort();

  const visibleRelations = data.relations.filter(r =>
    (!selected || r.members.includes(selected)) &&
    (family === "all" || r.family === family) &&
    (
      !query ||
      (
        r.display + " " +
        r.source_name + " " +
        r.members.map(n => byNumber[n].name).join(" ")
      ).toLowerCase().includes(query.toLowerCase())
    )
  );

  function choose(number) {
    setSelected(number === selected ? null : number);
    setExpanded(null);
    setFamily("all");
  }

  function relationCard(r) {
    return (
      <article key={r.id} style={{
        ...panel,
        padding: 14,
      }}>
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          gap: 12,
          fontSize: 12,
          color: "#acbed2",
        }}>
          <span>{r.family}</span>
          <span>{r.provenance}</span>
        </div>

        <div style={{
          fontSize: 21,
          textAlign: "center",
          padding: "20px 0",
          overflowWrap: "anywhere",
        }}>
          {r.display}
        </div>

        <div style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 6,
        }}>
          {r.members.map(number => {
            const node = byNumber[number];
            return (
              <button
                key={number}
                onClick={() => choose(number)}
                style={{
                  ...graphsHeaderButton(selected === number),
                  color: columnColors[node.column - 1],
                }}
                title={node.name}
              >
                {String(number).padStart(3, "0")}
                {" · "}
                {node.constant_id}
              </button>
            );
          })}
        </div>

        {r.note && (
          <div style={{
            fontSize: 12,
            color: "#a9b7c8",
            marginTop: 10,
          }}>
            {r.note}
          </div>
        )}

        <div style={{
          display: "flex",
          gap: 10,
          marginTop: 12,
          alignItems: "center",
        }}>
          <button
            style={graphsHeaderButton(expanded === r.id)}
            onClick={() =>
              setExpanded(expanded === r.id ? null : r.id)
            }
          >
            {expanded === r.id
              ? "Hide source"
              : "Original NIST source"}
          </button>

          <a
            href={r.source_url}
            target="_blank"
            rel="noreferrer"
            style={{ fontSize: 12, color: "#a3c5e8" }}
          >
            NIST: {r.source_id}
          </a>
        </div>

        {expanded === r.id && (
          <div style={{
            marginTop: 14,
            borderTop: "1px solid #43536a",
            paddingTop: 12,
          }}>
            <div style={{ fontSize: 13 }}>
              {r.source_name}
            </div>

            {r.original_equations.length === 0 && (
              <p style={{ fontSize: 13, color: "#aaa" }}>
                This connection is based on the quantity's
                definition, rather than a clickable NIST equation.
              </p>
            )}

            {r.original_equations.map((equation, i) => (
              <div key={i} style={{ marginTop: 10 }}>
                <a
                  href={equation.source_url}
                  target="_blank"
                  rel="noreferrer"
                >
                  <img
                    src={equation.image_url}
                    alt={equation.latex}
                    style={{
                      background: "#fff",
                      padding: 10,
                      maxWidth: "100%",
                      borderRadius: 4,
                    }}
                  />
                </a>
              </div>
            ))}
          </div>
        )}
      </article>
    );
  }

  return (
    <main data-symmetry-page="outer" style={{
      color: "#eff4fb",
      fontFamily: "'Times New Roman', Times, serif",
      backgroundColor: "#0c111b",
      backgroundImage:
        "linear-gradient(rgba(0,0,0,.73),rgba(0,0,0,.73)),url('/physics_monastery_background.jpg')",
      backgroundSize: "cover",
      backgroundPosition: "center",
      backgroundAttachment: "fixed",
      minHeight: "100dvh",
      width: "100%",
      minWidth: 0,
      boxSizing: "border-box",
      padding: "12px clamp(12px,2vw,28px)",
    }}>

      <ExplorerHeader
        view="statistics"
        title="NIST Relations"
        description="Physical relationships between the 288 canonical constants. External geometries and boundaries only. Approximately seven-digit precision."
      />

      <div style={{
        display: "grid",
        gridTemplateColumns:
          "repeat(auto-fit,minmax(145px,1fr))",
        gap: 8,
        margin: "18px 0",
      }}>
        {[
          ["Canonical constants", 288],
          ["Mapped relations", data.statistics.relations],
          ["Connected constants", data.statistics.connected_constants],
          ["Unmapped equation sources", data.statistics.pending_sources],
        ].map(([label, value]) => (
          <div key={label} style={panel}>
            <div style={{
              color: "#bdc9d8",
              fontSize: 14,
            }}>
              {label}
            </div>
            <div style={{
              fontSize: 27,
              marginTop: 7,
            }}>
              {value}
            </div>
          </div>
        ))}
      </div>

      <div style={{
        ...panel,
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        gap: 8,
        marginBottom: 14,
      }}>
        {[
          ["constants", "Constants"],
          ["relations", "Relations"],
          ["closure", "External Closure"],
          ["census", "Fine-Structure Census"],
          ["balance", "Fine-Structure Balance"],
          ["residuals", "Residual Families"],
          ["pending", "Mapping audit"],
        ].map(([value, label]) => (
          <button
            key={value}
            onClick={() => setView(value)}
            style={graphsHeaderButton(view === value)}
          >
            {label}
          </button>
        ))}

        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Find constant or relation..."
          style={{
            flex: 1,
            minWidth: 140,
            background: "#0d1420",
            color: "#eff4fb",
            border: "1px solid #54677f",
            borderRadius: 6,
            height: 32,
            padding: "0 10px",
          }}
        />

        <button
          style={graphsHeaderButton(false)}
          onClick={() => {
            setSelected(null);
            setQuery("");
            setFamily("all");
            setExpanded(null);
          }}
        >
          Clear selection
        </button>
      </div>

      {view === "constants" && (
        <section style={{
          ...panel,
          overflowX: "auto",
        }}>
          <div style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(8,minmax(100px,1fr))",
            gap: 5,
            minWidth: 820,
          }}>
            {Array.from({ length: 8 }, (_, c) => (
              <div key={c} style={{
                textAlign: "center",
                color: columnColors[c],
                paddingBottom: 8,
              }}>
                Column {c + 1}
              </div>
            ))}

            {Array.from({ length: 36 }, (_, row) =>
              Array.from({ length: 8 }, (_, c) => {
                const number = c * 36 + row + 1;
                const node = byNumber[number];

                const isSelected = number === selected;
                const isNeighbor = neighbors.has(number);

                const matches = !query || (
                  node.name + " " +
                  node.constant_id + " " +
                  String(number).padStart(3, "0")
                ).toLowerCase().includes(
                  query.toLowerCase()
                );

                return (
                  <button
                    key={number}
                    onClick={() => choose(number)}
                    title={
                      node.name + " · " +
                      node.relation_ids.length +
                      " mapped relations"
                    }
                    style={{
                      position: "relative",
                      minHeight: 66,
                      borderRadius: 5,
                      border: isSelected
                        ? "2px solid #f0d493"
                        : isNeighbor
                          ? "1px solid #86c6ee"
                          : "1px solid #43536a",
                      background: isSelected
                        ? "rgba(171,135,67,.35)"
                        : isNeighbor
                          ? "rgba(65,119,161,.42)"
                          : "#131c2a",
                      color: "#eff4fb",
                      opacity:
                        !matches ? .25
                        : selected && !isSelected && !isNeighbor
                          ? .38
                          : 1,
                      cursor: "pointer",
                      fontFamily: "inherit",
                      padding: "18px 4px 10px",
                      overflowWrap: "anywhere",
                    }}
                  >
                    <span style={{
                      position: "absolute",
                      top: 4,
                      left: 6,
                      fontSize: 10,
                      color: "#a7b8cd",
                    }}>
                      {String(number).padStart(3, "0")}
                    </span>

                    <span style={{
                      position: "absolute",
                      top: 4,
                      right: 6,
                      fontSize: 10,
                      color: columnColors[c],
                    }}>
                      {node.relation_ids.length}
                    </span>

                    {node.constant_id}
                  </button>
                );
              })
            )}
          </div>
        </section>
      )}

      {(view === "constants" || view === "relations") && (
        <section style={{ marginTop: 20 }}>
          <h2 style={{ fontSize: 23 }}>
            {active
              ? active.constant_id + " — " + active.name
              : "Physical relationships"}
          </h2>

          <div style={{
            fontSize: 13,
            color: "#b8c8da",
            margin: "10px 0",
          }}>
            {active
              ? `${active.relation_ids.length} mapped relations · ${active.neighbors.length} connected constants`
              : `${visibleRelations.length} mapped relations`}
          </div>

          <select
            value={family}
            onChange={e => setFamily(e.target.value)}
            style={{
              background: "#131c2a",
              color: "#eff4fb",
              border: "1px solid #54677f",
              padding: "7px 10px",
              borderRadius: 6,
              marginBottom: 12,
            }}
          >
            <option value="all">All relation families</option>
            {families.map(f => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>

          {view === "constants" && !selected ? (
            <div style={panel}>
              Select a constant to reveal its physical
              connections, or open the Relations view.
            </div>
          ) : (
            <div style={{ display: "grid", gap: 8 }}>
              {visibleRelations.map(relationCard)}

              {!visibleRelations.length && (
                <div style={panel}>
                  No mapped relations match this selection.
                  The constant remains part of the canonical
                  288-node system.
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {["closure", "census", "balance", "residuals"].includes(view) && (
        <RelationDiagnostics
          key={view}
          view={view}
          data={data}
          selected={selected}
          query={query}
          family={family}
          setFamily={setFamily}
          families={families}
          visibleRelations={visibleRelations}
          choose={choose}
        />
      )}

      {view === "pending" && (
        <section style={panel}>
          <h2>Mapping audit</h2>
          <p style={{ color: "#b8c8da", fontSize: 14 }}>
            These source equations have not yet been mapped.
            Some are aliases, some require elimination of
            supplementary quantities, and some require
            mathematical or unit review. None create
            additional constant nodes.
          </p>

          {data.pending_sources.map(source => (
            <div key={source.nist_id} style={{
              padding: "12px 0",
              borderBottom: "1px solid #43536a",
            }}>
              <div>
                {source.nist_id} — {source.name}
              </div>

              {source.equations.map((equation, i) => (
                <pre key={i} style={{
                  whiteSpace: "pre-wrap",
                  fontSize: 12,
                  color: "#aebed0",
                }}>
                  {equation}
                </pre>
              ))}
            </div>
          ))}
        </section>
      )}
    </main>
  );
}
