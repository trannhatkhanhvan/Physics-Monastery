"use client";

import { useState } from "react";
import { graphsHeaderButton } from "../explorer-button-styles";

import closure from "./external-closure.json";
import census from "./fine-structure-census.json";
import balance from "./fine-structure-balance.json";

const panel = {
  border: "1px solid #43536a",
  borderRadius: 8,
  background: "rgba(18,26,39,.88)",
  padding: 14,
};

const control = {
  background: "#131c2a",
  color: "#eff4fb",
  border: "1px solid #54677f",
  padding: "7px 10px",
  borderRadius: 6,
};

const cell = {
  textAlign: "left",
  padding: "10px 12px",
  borderBottom: "1px solid #354459",
  verticalAlign: "top",
};

const green = "#95d6af";
const amber = "#efc17f";
const muted = "#aebed0";

function scientific(value) {
  if (value === null || value === undefined) return "—";

  const n = Number(value);

  if (!Number.isFinite(n)) return String(value);
  if (n === 0 && !/^[-+]?0(?:\.0+)?$/.test(String(value))) {
    return String(value);
  }

  return n === 0 ? "0" : n.toExponential(5);
}

function NumberValue({ value }) {
  return (
    <span
      title={String(value ?? "")}
      style={{ fontVariantNumeric: "tabular-nums" }}
    >
      {scientific(value)}
    </span>
  );
}

function ComplexValue({ value }) {
  if (!value) return "—";

  return (
    <>
      <NumberValue value={value.real} />
      {!value.is_real && (
        <>
          {" + ("}
          <NumberValue value={value.imag} />
          {")i"}
        </>
      )}
    </>
  );
}

function Status({ value }) {
  const labels = {
    "within-7-digit-scale": "Within seven-digit scale",
    "outside-7-digit-scale": "Outside seven-digit scale",
    balanced: "Balanced",
    unbalanced: "Unbalanced",
    "non-multiplicative": "Nonmultiplicative",
    unresolved: "Unresolved",
  };

  const success = (
    value === "balanced" ||
    value === "within-7-digit-scale"
  );

  return (
    <span style={{
      color: success ? green : amber,
      fontSize: 13,
    }}>
      {labels[value] || value || "Not evaluated"}
    </span>
  );
}

function Metrics({ items }) {
  return (
    <div style={{
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit,minmax(145px,1fr))",
      gap: 8,
      marginBottom: 16,
    }}>
      {items.map(([label, value]) => (
        <div key={label} style={panel}>
          <div style={{ fontSize: 13, color: muted }}>
            {label}
          </div>
          <div style={{ fontSize: 27, marginTop: 6 }}>
            {value}
          </div>
        </div>
      ))}
    </div>
  );
}

function Table({ headings, children }) {
  return (
    <div style={{ ...panel, padding: 0, overflowX: "auto" }}>
      <table style={{
        width: "100%",
        borderCollapse: "collapse",
        fontSize: 14,
      }}>
        <thead style={{ color: muted }}>
          <tr>
            {headings.map(h => (
              <th key={h} style={cell}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

const closureById = new Map(
  closure.physical_relations.map(r => [r.id, r])
);

const balanceById = new Map(
  balance.relations.map(r => [r.id, r])
);

const externalByNumber = new Map(
  closure.external_constants.map(r => [r.number, r])
);

export default function RelationDiagnostics({
  view,
  data,
  selected,
  query,
  family,
  setFamily,
  families,
  visibleRelations,
  choose,
}) {
  const [filter, setFilter] = useState("all");

  const nodes = new Map(data.nodes.map(n => [n.number, n]));

  const fresh = [closure, census, balance].every(
    d => d.recipe_sha256 === data.recipe_sha256
  ) && closure.registry_sha256 === data.registry_sha256
    && balance.registry_sha256 === data.registry_sha256
    && closure.symbol_sha256 === balance.symbol_sha256;

  if (!fresh) {
    return (
      <section style={panel}>
        <Status value="unresolved" />
        <p>
          Diagnostic datasets are out of sync.
          Regenerate the four relationship layers.
        </p>
      </section>
    );
  }

  function members(r) {
    return (
      <div style={{
        display: "flex",
        flexWrap: "wrap",
        gap: 5,
        marginTop: 8,
      }}>
        {r.members.map(number => (
          <button
            key={number}
            onClick={() => choose(number)}
            style={graphsHeaderButton(selected === number)}
            title={nodes.get(number)?.name}
          >
            {nodes.get(number)?.constant_id || number}
          </button>
        ))}
      </div>
    );
  }

  function relationLabel(r) {
    return (
      <>
        <div style={{
          fontSize: 18,
          overflowWrap: "anywhere",
        }}>
          {r.display}
        </div>
        <div style={{
          color: muted,
          fontSize: 12,
          marginTop: 5,
        }}>
          #{r.id} · {r.family} · {r.relation_role}
          {" · "}
          <a
            href={r.source_url}
            target="_blank"
            rel="noreferrer"
            style={{ color: "#a3c5e8" }}
          >
            NIST: {r.source_id}
          </a>
        </div>
        {members(r)}
      </>
    );
  }

  function filters(options) {
    return (
      <div style={{
        display: "flex",
        gap: 8,
        flexWrap: "wrap",
        alignItems: "center",
        margin: "14px 0",
      }}>
        {view !== "census" && (
          <select
            aria-label="Physical family"
            value={family}
            onChange={e => setFamily(e.target.value)}
            style={control}
          >
            <option value="all">All physical families</option>
            {families.map(f => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
        )}

        <select
          aria-label="Diagnostic filter"
          value={filter}
          onChange={e => setFilter(e.target.value)}
          style={control}
        >
          {options.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>

        {selected && (
          <button
            style={graphsHeaderButton(true)}
            onClick={() => choose(selected)}
          >
            {nodes.get(selected)?.constant_id} ×
          </button>
        )}
      </div>
    );
  }

  if (view === "closure") {
    const all = closure.physical_relations;

    const rows = visibleRelations.filter(r =>
      filter === "all" ||
      closureById.get(r.id)?.status === filter
    );

    const constraints = [
      ...closure.geometric_constraints,
      ...closure.boundary_constraints,
    ];

    return (
      <section>
        <h2>External Numerical Closure</h2>

        <p style={{ color: muted }}>
          Physical relationships evaluated using only
          recursive external geometries and boundaries.
          Small residuals are retained, not fitted away.
        </p>

        <Metrics items={[
          ["Canonical constants", closure.canonical_count],
          ["Physical relationships", all.length],
          ["Within seven-digit scale", all.filter(
            r => r.status === "within-7-digit-scale"
          ).length],
          ["Outside seven-digit scale", all.filter(
            r => r.status === "outside-7-digit-scale"
          ).length],
        ]} />

        {filters([
          ["all", "All closure results"],
          ["within-7-digit-scale", "Within seven-digit scale"],
          ["outside-7-digit-scale", "Outside seven-digit scale"],
        ])}

        <p style={{ color: muted }}>
          Showing {rows.length} physical relationships
        </p>

        <Table headings={[
          "Relationship",
          "External LHS",
          "External RHS",
          "Relative discrepancy",
          "Status",
        ]}>
          {rows.map(r => {
            const x = closureById.get(r.id);

            return (
              <tr key={r.id}>
                <td style={cell}>{relationLabel(r)}</td>
                <td style={cell}>
                  <ComplexValue value={x.left} />
                </td>
                <td style={cell}>
                  <ComplexValue value={x.right} />
                </td>
                <td style={cell}>
                  <NumberValue value={x.relative_discrepancy} />
                </td>
                <td style={cell}>
                  <Status value={x.status} />
                </td>
              </tr>
            );
          })}
        </Table>

        {!rows.length && <p>No matching relationships.</p>}

        <h2>Geometric and Planck Boundary Constraints</h2>

        <Table headings={[
          "Factor",
          "Expression",
          "Relative discrepancy",
          "Status",
        ]}>
          {constraints.map(r => (
            <tr key={r.source_id}>
              <td style={cell}>
                {r.geometric_target || r.boundary_target}
              </td>
              <td style={cell}>
                {r.expression}
                <div style={{ color: muted, fontSize: 12 }}>
                  {Object.entries(r.references || {})
                    .map(([key, value]) => `${key}: ${value}`)
                    .join(" · ")}
                </div>
              </td>
              <td style={cell}>
                <NumberValue value={r.relative_discrepancy} />
              </td>
              <td style={cell}>
                <Status value={r.status} />
              </td>
            </tr>
          ))}
        </Table>
      </section>
    );
  }

  if (view === "census") {
    const records = census.records;

    const rows = records.filter(r => {
      if (selected && r.number !== selected) return false;

      const haystack = [
        r.name,
        r.constant_id,
        String(r.number).padStart(3, "0"),
      ].join(" ").toLowerCase();

      if (query && !haystack.includes(query.toLowerCase())) {
        return false;
      }

      if (filter === "explicit") {
        return r.explicit_alpha_exponent !== "0";
      }

      if (filter === "inherited") {
        return r.total_complete &&
          r.inherited_alpha_exponent !== "0";
      }

      if (filter === "nonzero") {
        return r.total_complete &&
          r.total_alpha_exponent !== "0";
      }

      if (filter === "zero") {
        return r.total_complete &&
          r.total_alpha_exponent === "0";
      }

      if (filter === "unresolved") return !r.total_complete;

      return true;
    });

    return (
      <section>
        <h2>Fine-Structure Census</h2>

        <p style={{ color: muted }}>
          Model identification: α = zhe₁².
          Powers are exact rational exponents, with the
          remaining named geometric factors held fixed.
        </p>

        <Metrics items={[
          ["Canonical constants", records.length],
          ["Explicit nonzero powers", records.filter(
            r => r.explicit_alpha_exponent !== "0"
          ).length],
          ["Total nonzero powers", records.filter(
            r => r.total_complete &&
              r.total_alpha_exponent !== "0"
          ).length],
          ["Nonmonomial or unresolved", records.filter(
            r => !r.total_complete
          ).length],
        ]} />

        {filters([
          ["all", "All constants"],
          ["explicit", "Explicit nonzero powers"],
          ["inherited", "Inherited nonzero powers"],
          ["nonzero", "Total nonzero powers"],
          ["zero", "Total zero powers"],
          ["unresolved", "Nonmonomial or unresolved"],
        ])}

        <p style={{ color: muted }}>
          Showing {rows.length} constants
        </p>

        <Table headings={[
          "Constant",
          "Column",
          "Geometry α",
          "Boundary α",
          "Explicit α",
          "Inherited α",
          "Total α",
          "Total zhe₁",
        ]}>
          {rows.map(r => {
            const x = externalByNumber.get(r.number);

            const exponent = (value, complete) =>
              complete
                ? value
                : <span style={{ color: amber }}>
                    Unresolved
                  </span>;

            return (
              <tr key={r.constant_id}>
                <td style={cell}>
                  <button
                    style={graphsHeaderButton(selected === r.number)}
                    onClick={() => choose(r.number)}
                  >
                    {String(r.number).padStart(3, "0")}
                    {" · "}
                    {r.constant_id}
                  </button>

                  <div style={{ color: muted, marginTop: 5 }}>
                    {r.name}
                  </div>

                  <details style={{ marginTop: 8 }}>
                    <summary style={{ cursor: "pointer" }}>
                      External structure
                    </summary>
                    <div style={{ marginTop: 8 }}>
                      Geometry: {x?.external_geometry_structure}
                    </div>
                    <div>
                      Boundary: {x?.external_boundary_structure}
                    </div>

                    {!r.total_complete && (
                      <pre style={{
                        whiteSpace: "pre-wrap",
                        fontSize: 12,
                        color: amber,
                      }}>
                        {JSON.stringify(
                          r.unresolved_factors,
                          null,
                          2
                        )}
                      </pre>
                    )}
                  </details>
                </td>

                <td style={cell}>{r.column}</td>

                <td style={cell}>
                  {exponent(
                    r.external_geometry.known_alpha_exponent,
                    r.external_geometry.complete
                  )}
                </td>

                <td style={cell}>
                  {exponent(
                    r.external_boundary.known_alpha_exponent,
                    r.external_boundary.complete
                  )}
                </td>

                <td style={cell}>
                  {exponent(
                    r.explicit_alpha_exponent,
                    r.explicit_complete
                  )}
                </td>

                <td style={cell}>
                  {r.inherited_alpha_exponent ?? "—"}
                </td>

                <td style={cell}>
                  {exponent(
                    r.total_alpha_exponent,
                    r.total_complete
                  )}
                </td>

                <td style={cell}>
                  {exponent(
                    r.total_zhe_1_exponent,
                    r.total_complete
                  )}
                </td>
              </tr>
            );
          })}
        </Table>

        {!rows.length && <p>No matching constants.</p>}
      </section>
    );
  }

  if (view === "balance") {
    const all = balance.relations;

    const rows = visibleRelations.filter(r => {
      const b = balanceById.get(r.id);

      if (filter === "all") return true;

      if (filter === "balanced-outside") {
        return b.balance.status === "balanced" &&
          b.numerical_status === "outside-7-digit-scale";
      }

      if (filter === "unbalanced-within") {
        return b.balance.status === "unbalanced" &&
          b.numerical_status === "within-7-digit-scale";
      }

      return b.balance.status === filter;
    });

    return (
      <section>
        <h2>Fine-Structure Relationship Balance</h2>

        <p style={{ color: muted }}>
          Exact symbolic exponent balance and approximate
          numerical closure are separate diagnostics.
        </p>

        <Metrics items={[
          ["Relationships", all.length],
          ["Balanced", all.filter(
            r => r.balance.status === "balanced"
          ).length],
          ["Unbalanced", all.filter(
            r => r.balance.status === "unbalanced"
          ).length],
          ["Nonmultiplicative", all.filter(
            r => r.balance.status === "non-multiplicative"
          ).length],
        ]} />

        {filters([
          ["all", "All relationships"],
          ["balanced", "Symbolically balanced"],
          ["unbalanced", "Symbolically unbalanced"],
          ["non-multiplicative", "Nonmultiplicative"],
          ["balanced-outside", "Balanced, outside numerical scale"],
          ["unbalanced-within", "Unbalanced, within numerical scale"],
        ])}

        <p style={{ color: muted }}>
          Showing {rows.length} relationships
        </p>

        <Table headings={[
          "Physical relationship",
          "α exponent residual",
          "Explicit residual",
          "Relative discrepancy",
          "Numerical closure",
        ]}>
          {rows.map(r => {
            const b = balanceById.get(r.id);

            return (
              <tr key={r.id}>
                <td style={cell}>
                  {relationLabel(r)}

                  <details style={{ marginTop: 10 }}>
                    <summary style={{ cursor: "pointer" }}>
                      Exponent contributions
                    </summary>

                    {(b.balance.contributions || []).map(c => (
                      <div
                        key={c.constant_id}
                        style={{
                          color: muted,
                          marginTop: 6,
                        }}
                      >
                        {c.constant_id}:{" "}
                        ({c.relation_exponent}) ×
                        ({c.alpha_exponent}) ={" "}
                        {c.contribution}
                      </div>
                    ))}

                    <div style={{ marginTop: 10 }}>
                      Physical power:{" "}
                      {b.balance.physical_power ?? "—"}
                    </div>

                    <div>
                      Required geometric power:{" "}
                      {b.balance.required_geometric_power ?? "—"}
                    </div>

                    {b.balance.unresolved?.length > 0 && (
                      <pre style={{
                        whiteSpace: "pre-wrap",
                        color: amber,
                      }}>
                        {JSON.stringify(
                          b.balance.unresolved,
                          null,
                          2
                        )}
                      </pre>
                    )}
                  </details>
                </td>

                <td style={cell}>
                  <div style={{ fontSize: 20 }}>
                    {b.balance.exponent_residual ?? "—"}
                  </div>
                  <Status value={b.balance.status} />
                </td>

                <td style={cell}>
                  {b.explicit_balance?.exponent_residual ?? "—"}
                </td>

                <td style={cell}>
                  <NumberValue value={b.relative_discrepancy} />
                </td>

                <td style={cell}>
                  <Status value={b.numerical_status} />
                </td>
              </tr>
            );
          })}
        </Table>

        {!rows.length && <p>No matching relationships.</p>}
      </section>
    );
  }

  const visibleIds = new Set(
    visibleRelations.map(r => r.id)
  );

  const originalById = new Map(
    data.relations.map(r => [r.id, r])
  );

  const groups = balance.shared_residual_families
    .map(group => ({
      ...group,
      visible: group.members.filter(m =>
        visibleIds.has(m.relation_id) &&
        (
          filter === "all" ||
          (filter === "nonzero" && m.exponent_residual !== "0") ||
          (filter === "zero" && m.exponent_residual === "0")
        )
      ),
    }))
    .filter(group => group.visible.length);

  return (
    <section>
      <h2>Shared Signed Residual Families</h2>

      <p style={{ color: muted }}>
        Relationships grouped by the signed departure
        of their external numerical ratio from unity.
        Shared discrepancies may indicate shared dependencies,
        rather than independent numerical errors.
      </p>

      <Metrics items={[
        ["Exported residual families",
          balance.shared_residual_families.length],
        ["Relationships in those families",
          balance.shared_residual_families.reduce(
            (sum, group) => sum + group.population,
            0
          )],
        ["Visible families", groups.length],
      ]} />

      {filters([
        ["all", "All exported residual families"],
        ["nonzero", "Nonzero exponent residual"],
        ["zero", "Zero exponent residual"],
      ])}

      {groups.map((group, i) => (
        <article
          key={group.signed_departure}
          style={{ ...panel, marginBottom: 14 }}
        >
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 8,
          }}>
            <strong style={{ fontSize: 19 }}>
              Shared residual family
            </strong>
            <span style={{ color: muted }}>
              {group.visible.length} of {group.population} relations
            </span>
          </div>

          <div style={{
            color: amber,
            fontSize: 22,
            margin: "10px 0",
          }}>
            Signed departure: {group.signed_departure}
          </div>

          <Table headings={[
            "Physical relationship",
            "α exponent residual",
          ]}>
            {group.visible.map(m => (
              <tr key={m.relation_id}>
                <td style={cell}>
                  {relationLabel(
                    originalById.get(m.relation_id)
                  )}
                </td>
                <td style={cell}>
                  {m.exponent_residual ?? "—"}
                </td>
              </tr>
            ))}
          </Table>
        </article>
      ))}

      {!groups.length && <p>No matching residual families.</p>}
    </section>
  );
}
