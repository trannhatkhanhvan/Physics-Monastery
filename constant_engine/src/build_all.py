from __future__ import annotations

import csv
import hashlib
import math
import re
import yaml
import sys
import os
from decimal import Decimal, ROUND_FLOOR, getcontext
from pathlib import Path
from typing import Dict, Any, List, Tuple
from collections.abc import Mapping

import mpmath as mp

from evaluator import (
    evaluate_constant,
    evaluate_root_transform,
    Quantity,
    parse_dimension,
    fraction,
)


# ------------------------------------------------------------
# Precision
# ------------------------------------------------------------
mp.mp.dps = 180
PRINT_DIGITS = 15
CSV_DIGITS = 120


def require_effectively_real(
    cid: str,
    x: Any,
    *,
    abs_tol: float = 1e-15,
    rel_tol: float = 1e-18,
) -> Any:
    """
    Treat tiny imaginary parts as numerical residue and drop them.
    Raise only when the imaginary part is meaningfully nonzero.

    - abs_tol handles near-zero values
    - rel_tol handles scaling with magnitude
    """
    # mpmath complex
    if isinstance(x, mp.mpc):
        scale = max(mp.mpf("1.0"), abs(x.real))
        thresh = max(mp.mpf(abs_tol), mp.mpf(rel_tol) * scale)
        if abs(x.imag) <= thresh:
            return x.real
        raise ValueError(
            f"{cid} produced a non-real value "
            f"(imag={mp.nstr(x.imag, 20)}, thresh={mp.nstr(thresh, 20)}): {x!r}"
        )

    # python complex
    if isinstance(x, complex):
        scale = max(1.0, abs(x.real))
        thresh = max(abs_tol, rel_tol * scale)
        if abs(x.imag) <= thresh:
            return x.real
        raise ValueError(
            f"{cid} produced a non-real value "
            f"(imag={x.imag:.6g}, thresh={thresh:.6g}): {x!r}"
        )

    # real already
    return x

def as_display_real(cid: str, x: Any) -> Any:
    """
    Normalize values for display/reporting:
    - If x is complex (mp or python), drop tiny imaginary residue using the same tolerances
    - Otherwise return x unchanged
    """
    if isinstance(x, (mp.mpc, complex)):
        return require_effectively_real(cid, x, abs_tol=1e-12, rel_tol=1e-20)
    return x


def expected_kind_of(recipe: Dict[str, Any]) -> str:
    return (recipe.get("expected_kind", "measured") or "measured").strip().lower()


# ------------------------------------------------------------
# Paths
# ------------------------------------------------------------
HERE = Path(__file__).resolve().parent
ENGINE_ROOT = HERE.parent

SYMBOLS_CSV = ENGINE_ROOT / "symbols" / "symbols.csv"
GENERATED_SYMBOLS_CSV = ENGINE_ROOT / "symbols" / "generated_symbols.csv"
RECIPES_YAML = ENGINE_ROOT / "recipes" / "constants.yaml"


# ------------------------------------------------------------
# Terminal colors
# ------------------------------------------------------------
FORCE_COLOR = os.environ.get("FORCE_COLOR", "").lower() in {
    "1",
    "true",
    "yes",
}
NO_COLOR = "NO_COLOR" in os.environ

USE_COLOR = (sys.stdout.isatty() or FORCE_COLOR) and not NO_COLOR

GREEN = "\033[92m" if USE_COLOR else ""
YELLOW = "\033[93m" if USE_COLOR else ""
ORANGE = "\033[38;5;214m" if USE_COLOR else ""
RED = "\033[91m" if USE_COLOR else ""
RESET = "\033[0m" if USE_COLOR else ""

SIGMA_LIMIT = 5.2


# ------------------------------------------------------------
# Formatting: ALWAYS scientific notation for display
# ------------------------------------------------------------
_SUPERS = str.maketrans("0123456789-", "⁰¹²³⁴⁵⁶⁷⁸⁹⁻")


def _to_float_for_display(x: Any) -> float:
    # Only for display/reporting; compute path stays mp.
    try:
        if isinstance(x, mp.mpc):
            return float(x.real)
        if isinstance(x, mp.mpf):
            return float(x)
    except Exception:
        pass
    return float(x)


def sci_pretty(x: object, sig: int = 15) -> str:
    """
    Pretty scientific notation:
      mantissa × 10^exponent

    Display-only. Compute precision is handled by mpmath everywhere else.
    """
    # mpmath complex
    if isinstance(x, mp.mpc):
        if x.imag != 0:
            a = mp.nstr(x.real, sig)
            b = mp.nstr(abs(x.imag), sig)
            sign = "+" if x.imag >= 0 else "-"
            return f"({a}{sign}{b}j)"
        x = x.real

    # python complex
    if isinstance(x, complex):
        if abs(x.imag) > 1e-16:
            return f"({x.real:.{sig}e}{'+' if x.imag >= 0 else '-'}{abs(x.imag):.{sig}e}j)"
        x = x.real

    try:
        xf = _to_float_for_display(x)  # display
    except Exception:
        return str(x)

    if xf == 0.0:
        return f"0 × 10^{0}"

    sign = "-" if xf < 0 else ""
    ax = abs(xf)
    s = f"{ax:.{sig - 1}e}"
    mant_s, exp_s = s.split("e")
    exp10 = int(exp_s)
    return f"{sign}{mant_s} × 10^{str(exp10).translate(_SUPERS)}"

def sci_precise(x: Any, sig: int = PRINT_DIGITS) -> str:
    """
    Format every real value in normalized scientific notation:

        mantissa × 10^exponent

    This stays in mpmath precision and never converts through float.
    """

    def format_real(value: Any) -> str:
        if isinstance(value, mp.mpf):
            v = value
        else:
            v = mp.mpf(str(value))

        if not mp.isfinite(v):
            return mp.nstr(v, n=sig)

        if v == 0:
            return f"0 × 10^{str(0).translate(_SUPERS)}"

        exp10 = int(mp.floor(mp.log10(abs(v))))
        mantissa = v / mp.power(10, exp10)

        mantissa_str = mp.nstr(
            mantissa,
            n=sig,
            strip_zeros=False,
        )

        # Rounding can occasionally turn 9.999... into 10.000...
        # Renormalize in that case.
        if abs(mp.mpf(mantissa_str)) >= 10:
            exp10 += 1
            mantissa /= 10
            mantissa_str = mp.nstr(
                mantissa,
                n=sig,
                strip_zeros=False,
            )

        exponent_str = str(exp10).translate(_SUPERS)
        return f"{mantissa_str} × 10^{exponent_str}"

    if isinstance(x, mp.mpc):
        if x.imag == 0:
            return format_real(x.real)

        real = format_real(x.real)
        imag = format_real(abs(x.imag))
        sign = "+" if x.imag >= 0 else "-"
        return f"({real} {sign} {imag}j)"

    if isinstance(x, complex):
        return sci_precise(
            mp.mpc(
                mp.mpf(str(x.real)),
                mp.mpf(str(x.imag)),
            ),
            sig=sig,
        )

    return format_real(x)

def sci_csv(x: Any, sig: int = 60) -> str:
    """
    Scientific notation string for CSV.
    Uses mpmath printing if value is mp.mpf/mp.mpc, so digits are not truncated.
    """
    # mpmath complex
    if isinstance(x, mp.mpc):
        if x.imag == 0:
            return mp.nstr(x.real, n=sig, strip_zeros=False)
        a = mp.nstr(x.real, n=sig, strip_zeros=False)
        b = mp.nstr(abs(x.imag), n=sig, strip_zeros=False)
        sign = "+" if x.imag >= 0 else "-"
        return f"({a}{sign}{b}j)"

    # mpmath real
    if isinstance(x, mp.mpf):
        return mp.nstr(x, n=sig, strip_zeros=False)

    # python complex
    if isinstance(x, complex):
        if x.imag == 0.0:
            return f"{x.real:.{sig}e}"
        sign = "+" if x.imag >= 0 else "-"
        return f"({x.real:.{sig}e}{sign}{abs(x.imag):.{sig}e}j)"

    # python real
    return f"{float(x):.{sig}e}"


# ------------------------------------------------------------
# Parsing CODATA-style "measured" strings
# ------------------------------------------------------------
_CODATA_RE = re.compile(
    r"""
    ^\s*
    (?P<mant>[+-]?\d+(?:\.\d+)?)
    (?:\((?P<unc>\d+)\))?
    (?:
        [eE](?P<exp>[+-]?\d+)
      | [dD](?P<exp2>[+-]?\d+)
      | \s*E(?P<exp3>[+-]?\d+)
    )?
    \s*$
    """,
    re.VERBOSE,
)

_SUBFACT_CALL_RE = re.compile(r"^\s*subfact\(\s*(\d+)\s*\)\s*$")
_BANG_SUBFACT_RE = re.compile(r"^\s*!\s*(\d+)\s*$")
_POSTFIX_FACTORIAL_RE = re.compile(r"^\s*(\d+)\s*!\s*$")
_ZETA_CALL_RE = re.compile(r"^\s*zeta\(\s*[+-]?\d+\s*\)\s*$")
_GAMMA_CALL_RE = re.compile(r"^\s*(?:gamma|Γ)\(\s*(.+?)\s*\)\s*$")
_EXPR_PAREN_RE = re.compile(r"^\s*\(.+\)\s*$")
_EXP_SYMBOL_RE = re.compile(r"^\s*([+-]?)\s*([^\s]+)\s*$")


def parse_measured_value(raw: Any) -> Tuple[float, Optional[float], str, Optional[float], Optional[int], Optional[int]]:
    if raw is None:
        return (float("nan"), None, "(missing)", None, None, None)

    if isinstance(raw, (int, float)):
        v = float(raw)
        return (v, None, sci_pretty(v), None, None, 0)

    s = str(raw).strip()
    m = _CODATA_RE.match(s)
    if not m:
        try:
            v = float(s)
            return (v, None, sci_pretty(v), None, None, 0)
        except Exception:
            return (float("nan"), None, s, None, None, None)

    mant_s = m.group("mant")
    unc_s = m.group("unc")
    exp_s = m.group("exp") or m.group("exp2") or m.group("exp3")

    mant = float(mant_s)
    exp = int(exp_s) if exp_s is not None else 0
    value = mant * (10 ** exp)

    sigma = None
    unc_int = None

    if unc_s is not None:
        unc_int = int(unc_s)
        decimals = len(mant_s.split(".", 1)[1]) if "." in mant_s else 0
        sigma_mant = unc_int * (10 ** (-decimals))
        sigma = sigma_mant * (10 ** exp)
        pretty = f"{mant_s}({unc_s}) × 10^{str(exp).translate(_SUPERS)}"
    else:
        pretty = sci_pretty(value)

    return (value, sigma, pretty, mant, unc_int, exp)


# ------------------------------------------------------------
# Digits matching for exact constants (display/reporting only)
# ------------------------------------------------------------
def digits_match_count(a: str, b: str) -> int:
    a_digits = [ch for ch in a if ch.isdigit()]
    b_digits = [ch for ch in b if ch.isdigit()]
    n = min(len(a_digits), len(b_digits))
    count = 0
    for i in range(n):
        if a_digits[i] == b_digits[i]:
            count += 1
        else:
            break
    return count


def computed_mantissa_digits_string(x: Any, ref_digits: str) -> str:
    """
    Reporting-only: uses Decimal + float conversion to compare mantissa prefixes.
    Does not affect computation of constants.
    """
    if isinstance(x, (mp.mpf, mp.mpc)):
        x = x.real if isinstance(x, mp.mpc) else x
        x = float(x)

    if isinstance(x, complex):
        x = abs(x)

    ref_len = sum(ch.isdigit() for ch in ref_digits)
    if ref_len <= 0:
        return ""

    x = float(x)
    if x == 0.0:
        return "0" * ref_len

    exp10 = int(math.floor(math.log10(abs(x))))

    getcontext().prec = ref_len + 40
    x_dec = Decimal(str(abs(x)))
    mant_dec = x_dec / (Decimal(10) ** exp10)

    scale = Decimal(10) ** (ref_len - 1)
    digits_int = int((mant_dec * scale).to_integral_value(rounding=ROUND_FLOOR))
    return str(digits_int).zfill(ref_len)[:ref_len]


# ------------------------------------------------------------
# Canonical factor list handling (must match evaluator.py)
# ------------------------------------------------------------
def _is_number(x: Any) -> bool:
    return isinstance(x, (int, float)) and not isinstance(x, bool)


def _split_token_and_power_from_string(s: str) -> Tuple[str, Optional[str]]:
    s = s.strip()
    if not s:
        return "", None
    if _EXPR_PAREN_RE.match(s):
        return s, None

    depth = 0
    split_at = -1
    for i, ch in enumerate(s):
        if ch == "(":
            depth += 1
        elif ch == ")" and depth > 0:
            depth -= 1
        elif ch == "^" and depth == 0:
            split_at = i

    if split_at == -1:
        return s, None

    tok = s[:split_at].strip()
    pow_s = s[split_at + 1:].strip()
    return tok, pow_s or None


def _extract_exponent_dependencies(power_str: str) -> List[str]:
    """
    Returns the symbol dependencies used by an exponent.

    Examples:
      "-γ"      -> ["γ"]
      "γ"       -> ["γ"]
      "(-i)"    -> ["i"]
      "(1+γ)/2" -> ["γ"]
      "1/3"     -> []
      "(2^0.5)" -> []
    """
    s = (power_str or "").strip()
    if not s:
        return []

    # numeric-only exponent expressions -> no symbol deps
    if re.fullmatch(r"[\s0-9+\-*/^().]+", s) and any(ch.isdigit() for ch in s):
        return []
    try:
        float(s)
        return []
    except ValueError:
        pass

    # Simple symbol exponent: optional leading sign, then one name token (no operators/parens)
    m = _EXP_SYMBOL_RE.match(s)
    if m:
        sym = m.group(2)
        if not any(ch in sym for ch in "()+*/^"):
            return [sym]

    # General exponent expression: extract all names inside
    expr = s
    if not (expr.startswith("(") and expr.endswith(")")):
        expr = f"({expr})"
    return _names_in_expression_token(expr)


def _iter_factor_items(factors):
    if factors is None:
        return
    if isinstance(factors, Mapping):
        for k, v in factors.items():
            yield (k, v)
        return
    if isinstance(factors, list):
        for item in factors:
            if isinstance(item, (tuple, list)) and len(item) == 2:
                yield (item[0], item[1])
                continue
            if isinstance(item, dict):
                if "id" in item:
                    yield (item["id"], item.get("power", 1))
                elif len(item) == 1:
                    (kk, vv), = item.items()
                    yield (kk, vv)
                else:
                    raise TypeError(f"Bad factor dict item: {item!r}")
                continue
            if isinstance(item, str):
                yield (item, 1)
                continue
            raise TypeError(f"Bad factor item type: {type(item).__name__}: {item!r}")
        return
    raise TypeError(f"Factors must be a dict or list. Got {type(factors).__name__}: {factors!r}")


# Unicode-safe: matches names like i, zhe_1, γ, etc.
_NAME_IN_EXPR_RE = re.compile(r"\b[^\W\d]\w*\b", re.UNICODE)


def _names_in_expression_token(expr: str) -> list[str]:
    s = (expr or "").strip()
    if s.startswith("(") and s.endswith(")"):
        s = s[1:-1]
    s = s.replace("m_+", "m_plus")
    names = _NAME_IN_EXPR_RE.findall(s)
    out: list[str] = [("m_+" if n == "m_plus" else n) for n in names]
    blacklist = {"Im", "Re", "log", "ln"}
    return [n for n in out if n not in blacklist]


# ------------------------------------------------------------
# Dependencies (tokens)
# ------------------------------------------------------------
def collect_dependencies(recipe: Dict[str, Any]) -> Tuple[List[str], List[str]]:
    display_set: set[str] = set()
    required_set: set[str] = set()

    def add_factor_list(lst: Any):
        for tok, pow_val in _iter_factor_items(lst):
            if _is_number(tok):
                continue
            tok_s = str(tok).strip()
            if not tok_s:
                continue
            if tok_s == "ten":
                raise ValueError("Recipe contains forbidden token 'ten'. It is not allowed.")

            # Im(ipt) and Re(ipt) are literal CSV symbol names.
            # Do not split them into function names and dependencies.
            if tok_s in {"Im(ipt)", "Re(ipt)"}:
                display_set.add(tok_s)
                required_set.add(tok_s)
                continue

            if _EXPR_PAREN_RE.match(tok_s):
                for nm in _names_in_expression_token(tok_s):
                    display_set.add(nm)
                    required_set.add(nm)
                if pow_val is not None:
                    for sym in _extract_exponent_dependencies(str(pow_val).strip()):
                        display_set.add(sym)
                        required_set.add(sym)

                continue

            try:
                float(tok_s)
                continue
            except ValueError:
                pass

            base_tok, tok_pow = _split_token_and_power_from_string(tok_s)
            base_tok = base_tok.strip()

            try:
                float(base_tok)
                continue
            except ValueError:
                pass

            if _EXPR_PAREN_RE.match(base_tok):
                for nm in _names_in_expression_token(base_tok):
                    display_set.add(nm)
                    required_set.add(nm)
            else:
                if (
                        _ZETA_CALL_RE.match(base_tok)
                        or _SUBFACT_CALL_RE.match(base_tok)
                        or _BANG_SUBFACT_RE.match(base_tok)
                        or _POSTFIX_FACTORIAL_RE.match(base_tok)
                        or _GAMMA_CALL_RE.match(base_tok)
                ):
                    # function tokens are display-only; they are not symbols loaded from CSV
                    display_set.add(base_tok)
                else:
                    display_set.add(base_tok)
                    required_set.add(base_tok)

            if tok_pow:
                for sym in _extract_exponent_dependencies(tok_pow):
                    display_set.add(sym)
                    required_set.add(sym)

            if pow_val is not None:
                for sym in _extract_exponent_dependencies(str(pow_val).strip()):
                    display_set.add(sym)
                    required_set.add(sym)

    eg = recipe["external_geometry"]
    eb = recipe["external_boundary"]
    ig = recipe["inversion_geometry"]

    add_factor_list(eg.get("numerator"))
    add_factor_list(eg.get("denominator"))
    add_factor_list(eb.get("numerator"))
    add_factor_list(eb.get("denominator"))
    add_factor_list(ig.get("numerator"))
    add_factor_list(ig.get("denominator"))

    display_set.add("IB")
    required_set.add("IB")

    rt = recipe["root_transform"]["id"]
    DERIVED_EXPAND = {"zhe_1_minus_zhe_2": ["zhe_1", "zhe_2"]}

    if rt in DERIVED_EXPAND:
        for t in DERIVED_EXPAND[rt]:
            display_set.add(t)
            required_set.add(t)
    else:
        rt_s = str(rt).strip()
        if any(op in rt_s for op in "+-*/()^ "):
            for nm in _names_in_expression_token(f"({rt_s})"):
                display_set.add(nm)
                required_set.add(nm)
        else:
            display_set.add(rt_s)
            required_set.add(rt_s)

    preferred = ["l_p", "t_p", "q_p", "T_p", "m_p", "G_Gi"]
    display_ordered = [t for t in preferred if t in display_set]
    remaining = sorted(t for t in display_set if t not in preferred and t != "IB")
    display_ordered += remaining + ["IB"]

    required_ordered = [t for t in preferred if t in required_set]
    required_remaining = sorted(t for t in required_set if t not in preferred and t != "IB")
    required_ordered += required_remaining + ["IB"]

    return display_ordered, required_ordered


def _digits_only(s: str) -> str:
    return "".join(ch for ch in (s or "") if ch.isdigit())


def expected_prefix_from_digits(expected_value: float, expected_digits: str) -> tuple[float, int, int]:
    digs = _digits_only(expected_digits)
    sig = len(digs)
    if sig <= 0:
        return (expected_value, int(math.floor(math.log10(abs(expected_value)))) if expected_value else 0, 0)

    if expected_value == 0.0:
        exp10 = 0
        sign = 1.0
    else:
        exp10 = int(math.floor(math.log10(abs(expected_value))))
        sign = -1.0 if expected_value < 0 else 1.0

    mant_int = int(digs)
    mant = mant_int / (10 ** (sig - 1))
    expected_prefix = sign * mant * (10 ** exp10)
    return (expected_prefix, exp10, sig)


def classify_by_last_digit_units(expected_prefix: float, computed: float, exp10: int, sig_digits: int) -> tuple[str, float, float]:
    if sig_digits <= 0:
        return ("fail", float("inf"), float("nan"))
    step = 10 ** (exp10 - (sig_digits - 1))
    err = abs(computed - expected_prefix)
    k = err / step if step != 0 else float("inf")
    if k < 1:
        return ("full", k, step)
    elif k < 10:
        return ("almost", k, step)
    else:
        return ("fail", k, step)


# ------------------------------------------------------------
# Verification report per constant
# ------------------------------------------------------------
def verify_and_format(recipe: Dict[str, Any], computed: Quantity) -> List[str]:
    lines: List[str] = []
    dim = recipe.get("dimension", "-")
    cid = recipe.get("constant_id", "?")
    cv_disp = as_display_real(cid, computed.value)
    lines.append(f"computed: {sci_precise(cv_disp, PRINT_DIGITS)} {dim}")
    expected_kind = expected_kind_of(recipe)
    expected_value = recipe.get("expected_value")
    if expected_value is None:
        lines.append("expected: (missing)")
        return lines

    if expected_kind == "exact":
        label = recipe.get("expected_digits_label", "exact")
        ref_digits = recipe.get("expected_digits")

        try:
            ev = float(expected_value)
            lines.append(f"expected: {sci_pretty(ev)} {dim}   ({label})")
        except Exception:
            ev = None
            lines.append(f"expected: {expected_value} {dim}   ({label})")

        if ref_digits and ev is not None:
            cv = as_display_real(cid, computed.value)

            cv_f = float(cv)  # reporting comparison
            expected_prefix, exp10, sig = expected_prefix_from_digits(float(ev), ref_digits)
            label2, _, _ = classify_by_last_digit_units(expected_prefix, cv_f, exp10, sig)
            comp_digits = computed_mantissa_digits_string(cv_f, ref_digits)
            match_n = digits_match_count(comp_digits, ref_digits)

            if label2 == "full":
                match_label = "full match"
            elif label2 == "almost":
                match_label = "almost-full match"
            else:
                match_label = "not a match"

            missing_digits = max(0, sig - match_n)

            if missing_digits <= 1:
                match_color = GREEN
            elif missing_digits == 2:
                match_color = YELLOW
            elif missing_digits == 3:
                match_color = ORANGE
            else:
                match_color = ""

            match_reset = RESET if match_color else ""

            lines.append(
                f"digits:   {match_color}"
                f"{match_label} ({match_n}/{sig})"
                f"{match_reset}"
            )
        else:
            if ev is not None:
                cv_f = float(computed.value.real) if isinstance(computed.value, mp.mpc) else float(computed.value)
                abs_err = abs(cv_f - ev)
                lines.append(f"abs err:  {sci_pretty(abs_err)}")
            else:
                lines.append("abs err:  (unavailable)")
        return lines

    # measured
    codata_label = recipe.get("expected_digits_label", "measured")
    ev, sigma, ev_pretty, mant, _, exp = parse_measured_value(expected_value)
    lines.append(f"expected: {ev_pretty} {dim}   ({codata_label})")

    cv = as_display_real(cid, computed.value)

    # Preserve mpmath precision when calculating the displayed error.
    cv_mp = cv if isinstance(cv, mp.mpf) else mp.mpf(str(cv))

    if mant is not None and exp is not None:
        ev_mp = mp.mpf(str(mant)) * mp.power(10, exp)
    else:
        ev_mp = mp.mpf(str(ev))

    signed_err_mp = cv_mp - ev_mp
    signed_err = float(signed_err_mp)
    abs_err_mp = abs(signed_err_mp)

    lines.append(
        f"abs err:  {sci_precise(abs_err_mp, PRINT_DIGITS)} {dim}"
    )

    if sigma is not None and sigma > 0:
        z = signed_err / sigma
        if abs(z) < 0.0005:
            z = 0.0
        lines.append(f"sigma:    {z:+.2f}")
        sigma_label = f"{SIGMA_LIMIT:g}"
        lines.append(
            f"within {sigma_label}σ: {GREEN}yes{RESET}"
            if abs(z) <= SIGMA_LIMIT
            else f"within {sigma_label}σ: {RED}no{RESET}"
        )
    else:
        lines.append("sigma:    (missing)")
        lines.append(f"within {SIGMA_LIMIT:g}σ: (missing)")

    return lines


def constant_passes(recipe: Dict[str, Any], computed: Quantity) -> bool:
    expected_kind = expected_kind_of(recipe)
    expected_value = recipe.get("expected_value")
    if expected_value is None:
        return False

    cv = computed.value
    if isinstance(cv, (mp.mpc, complex)):
        try:
            cv = require_effectively_real(recipe.get("constant_id", "?"), cv)
        except Exception:
            return False

    cv_f = float(cv)  # summary classification

    if expected_kind == "exact":
        ref_digits = recipe.get("expected_digits")
        if not ref_digits:
            return False
        try:
            ev = float(expected_value)
        except Exception:
            return False
        expected_prefix, exp10, sig = expected_prefix_from_digits(ev, ref_digits)
        label2, _, _ = classify_by_last_digit_units(expected_prefix, cv_f, exp10, sig)
        return label2 in {"full", "almost"}

    ev, sigma, _, _, _, _ = parse_measured_value(expected_value)
    if sigma is None or sigma <= 0 or math.isnan(ev):
        return False

    signed_err = cv_f - float(ev)
    z = signed_err / float(sigma)
    if abs(z) < 0.0005:
        z = 0.0
    return abs(z) <= SIGMA_LIMIT


# ------------------------------------------------------------
# CSV IO
# ------------------------------------------------------------
def _parse_csv_number_to_mp(value: str) -> Any:
    """
    Parse:
      - real: "1.23e-4"
      - complex: "a+bj" or "a-bj" or "(a+bj)" or "(a-bj)" (a,b may be scientific notation)
      - pure imaginary: "4j" or "-4j" (and parenthesized forms)

    Returns: mp.mpf or mp.mpc
    """
    v_str = (value or "").strip()
    if not v_str:
        raise ValueError("Empty numeric string")

    s = v_str.replace("J", "j").strip()

    # strip optional parentheses
    if s.startswith("(") and s.endswith(")"):
        s = s[1:-1].strip()

    # complex / imaginary
    if "j" in s:
        if not s.endswith("j"):
            raise ValueError(f"Bad complex literal (missing trailing j): {v_str!r}")

        body = s[:-1].strip()  # drop trailing 'j'

        # Find separator between real and imag: last + or - not part of exponent
        split_idx = None
        for i in range(len(body) - 1, 0, -1):
            if body[i] in "+-" and body[i - 1] not in "eE":
                split_idx = i
                break

        # pure imaginary like "4j" or "-4j"
        if split_idx is None:
            a = mp.mpf("0")
            b = mp.mpf(body) if body else mp.mpf("1")  # "j" -> 1j (rare)
            return mp.mpc(a, b)

        a_s = body[:split_idx].strip()
        b_s = body[split_idx:].strip()

        a = mp.mpf(a_s) if a_s else mp.mpf("0")
        b = mp.mpf(b_s) if b_s else mp.mpf("0")
        return mp.mpc(a, b)

    # real
    return mp.mpf(s)


def _parse_csv_dimension(dim: str) -> Dict[str, int]:
    """
    CSV convention:
      - "-" means dimensionless
      - "" also means dimensionless
    """
    d = (dim or "").strip()
    if d in {"", "-"}:
        return {}
    return parse_dimension(d)


def load_symbols(path: Path) -> Dict[str, Quantity]:
    symbols: Dict[str, Quantity] = {}
    if not path.exists():
        return symbols

    with path.open("r", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for row in reader:
            token = (row.get("token") or "").strip()
            value = (row.get("value") or "").strip()
            dim = (row.get("dimension") or "").strip()
            if token and value:
                v = _parse_csv_number_to_mp(value)
                symbols[token] = Quantity(v, _parse_csv_dimension(dim))

            if token == "m_+":
                symbols["m_plus"] = symbols[token]

    # HARD COHERENCE GUARANTEE FOR OMEGAS
    if "omega_2" in symbols and "phi_i" in symbols:
        o2 = symbols["omega_2"]
        ph = symbols["phi_i"]
        if o2.units != {}:
            raise ValueError(f"omega_2 must be dimensionless; got units={o2.units}")
        if ph.units != {}:
            raise ValueError(f"phi_i must be dimensionless; got units={ph.units}")
        symbols["omega_1"] = Quantity(o2.value * ph.value, {})

    return symbols


def load_recipes(path: Path) -> List[Dict[str, Any]]:
    data = yaml.safe_load(path.read_text(encoding="utf-8"))
    recipes = data.get("constants", [])

    seen: Dict[int, str] = {}

    for recipe in recipes:
        if "recipe_number" not in recipe:
            raise ValueError(
                f"Recipe missing recipe_number: {recipe.get('constant_id', '?')}"
            )

        n = int(recipe["recipe_number"])
        cid = str(recipe.get("constant_id", "?"))

        if n in seen:
            raise ValueError(
                f"Duplicate recipe_number {n}: {seen[n]} and {cid}"
            )

        seen[n] = cid

    expected = set(range(1, len(recipes) + 1))
    actual = set(seen.keys())

    if actual != expected:
        missing = sorted(expected - actual)
        extra = sorted(actual - expected)
        raise ValueError(
            f"Recipe numbers must be exactly 1..{len(recipes)}. "
            f"Missing={missing}; extra={extra}"
        )

    return sorted(recipes, key=lambda r: int(r["recipe_number"]))


def reset_generated_symbols_file() -> None:
    GENERATED_SYMBOLS_CSV.parent.mkdir(parents=True, exist_ok=True)
    with GENERATED_SYMBOLS_CSV.open("w", encoding="utf-8", newline="") as f:
        writer = csv.writer(f)
        writer.writerow(["token", "value", "dimension"])


def append_generated_symbols(rows: List[Tuple[str, Quantity, str]]) -> None:
    with GENERATED_SYMBOLS_CSV.open("a", encoding="utf-8", newline="") as f:
        writer = csv.writer(f)
        for token, q, dim in rows:
            writer.writerow([token, sci_csv(q.value, sig=CSV_DIGITS), dim or "-"])



# BEGIN LIVE REQUIRED INVERSION EXPORT

import json


def required_inversion_number(
    recipe, symbols, reference_year=2022
):
    """
    Calculate the required inversion value and its
    reference-derived uncertainty.

    Measured reference:
        Propagate the CODATA 2022 standard uncertainty.

    Exact reference:
        Adopt the user-defined convention:
        one last-digit unit = 0.5 sigma.

    All other dependencies are held fixed.
    """
    eg = fraction(
        recipe["external_geometry"]["numerator"],
        recipe["external_geometry"]["denominator"],
        symbols,
    )

    eb = fraction(
        recipe["external_boundary"]["numerator"],
        recipe["external_boundary"]["denominator"],
        symbols,
    )

    cid = str(recipe["constant_id"])

    def real_value(value):
        return mp.mpf(str(as_display_real(cid, value)))

    G = real_value(eg.value)
    B = real_value(eb.value)
    IB = real_value(symbols["IB"].value)

    if IB == 0:
        raise ZeroDivisionError(
            f"{cid}: inversion boundary is zero"
        )

    reference_field = (
        "codata_2018_value"
        if reference_year == 2018
        else "expected_value"
    )

    reference = str(recipe[reference_field]).strip()
    match = _CODATA_RE.fullmatch(reference)

    if not match:
        raise ValueError(
            f"{cid}: invalid reference value {reference!r}"
        )

    mantissa_text = match.group("mant")
    exponent_text = (
        match.group("exp")
        or match.group("exp2")
        or match.group("exp3")
        or "0"
    )

    exponent = int(exponent_text)
    C = mp.mpf(mantissa_text) * mp.power(10, exponent)

    # Determine uncertainty of the reference constant.
    uncertainty_digits = match.group("unc")
    reference_uncertainty = None
    uncertainty_method = None

    if uncertainty_digits is not None:
        decimals = (
            len(mantissa_text.split(".", 1)[1])
            if "." in mantissa_text else 0
        )

        reference_uncertainty = (
            mp.mpf(uncertainty_digits)
            * mp.power(10, exponent - decimals)
        )

        uncertainty_method = f"CODATA {reference_year} propagated"

    elif (
        reference_year == 2022
        and expected_kind_of(recipe) == "exact"
    ):
        digits = "".join(
            ch for ch in str(recipe.get("expected_digits", ""))
            if ch.isdigit()
        )

        if digits and C != 0:
            significant_digits = len(digits)
            reference_exponent = int(
                mp.floor(mp.log10(abs(C)))
            )

            last_digit_unit = mp.power(
                10,
                reference_exponent - significant_digits + 1
            )

            # 10 units = 5 sigma, so 2 units = 1 sigma.
            reference_uncertainty = (
                2 * last_digit_unit
            )

            uncertainty_method = "exact digit convention"

    mode = str(
        recipe.get("combine", "*") or "*"
    ).strip().lower()

    # Solve for I and calculate dI/dC.
    if mode in {"*", "mul", "multiply"}:
        I = (C / (G * B) - 1) / IB
        derivative = 1 / (G * B * IB)

    elif mode in {"inv", "invert", "inversion", "reciprocal"}:
        I = (G * B / C - 1) / IB
        derivative = -(G * B) / (C**2 * IB)

    elif mode in {"+", "add", "plus"}:
        I = ((C - G) / B - 1) / IB
        derivative = 1 / (B * IB)

    elif mode in {"-", "sub", "subtract"}:
        I = (G * B - C - 1) / IB
        derivative = -1 / IB

    else:
        raise ValueError(
            f"{cid}: unsupported combine mode {mode!r}"
        )

    if not mp.isfinite(I):
        raise ValueError(
            f"{cid}: nonfinite required inversion number"
        )

    uncertainty = None

    if reference_uncertainty is not None:
        uncertainty = abs(derivative) * reference_uncertainty

        if not mp.isfinite(uncertainty):
            raise ValueError(
                f"{cid}: nonfinite inversion uncertainty"
            )

    return I, uncertainty, uncertainty_method


def format_inversion_with_uncertainty(value, uncertainty):
    """
    Round the uncertainty to two significant digits,
    then round the central value to the same place.

    Example: -5.1469(22)

    Use scientific notation when the uncertainty's
    decimal position cannot be represented unambiguously
    using ordinary parenthetical notation.
    """
    if uncertainty is None or uncertainty <= 0:
        return mp.nstr(
            value, n=12, strip_zeros=False
        )

    from decimal import localcontext, ROUND_HALF_UP

    with localcontext() as ctx:
        ctx.prec = 200
        ctx.rounding = ROUND_HALF_UP

        central = Decimal(mp.nstr(value, 100))
        err = Decimal(mp.nstr(uncertainty, 100))

        # Two significant uncertainty digits.
        place = err.adjusted() - 1

        quantum = Decimal(1).scaleb(place)

        digits = int(
            (err / quantum).to_integral_value(
                rounding=ROUND_HALF_UP
            )
        )

        # Handle a rounded uncertainty of 100.
        if digits >= 100:
            place += 1
            quantum = Decimal(1).scaleb(place)
            digits = int(
                (err / quantum).to_integral_value(
                    rounding=ROUND_HALF_UP
                )
            )

        rounded = central.quantize(
            quantum,
            rounding=ROUND_HALF_UP
        )

        if place < 0:
            central_text = f"{rounded:.{-place}f}"
            return f"{central_text}({digits})"

        # Use scientific notation for large last-digit
        # positions so the uncertainty stays unambiguous.
        if rounded == 0:
            scientific_exponent = 0
        else:
            scientific_exponent = rounded.adjusted()

        scale = Decimal(1).scaleb(scientific_exponent)
        scaled_central = central / scale
        scaled_error = err / scale

        scaled_place = scaled_error.adjusted() - 1
        scaled_quantum = Decimal(1).scaleb(scaled_place)

        scaled_digits = int(
            (scaled_error / scaled_quantum).to_integral_value(
                rounding=ROUND_HALF_UP
            )
        )

        if scaled_digits >= 100:
            scaled_place += 1
            scaled_quantum = Decimal(1).scaleb(scaled_place)
            scaled_digits = int(
                (scaled_error / scaled_quantum).to_integral_value(
                    rounding=ROUND_HALF_UP
                )
            )

        scaled_central = scaled_central.quantize(
            scaled_quantum,
            rounding=ROUND_HALF_UP
        )

        decimals = max(0, -scaled_place)

        return (
            f"{scaled_central:.{decimals}f}"
            f"({scaled_digits})"
            f" × 10^{scientific_exponent}"
        )


def historical_reference_display(recipe):
    raw = recipe.get("codata_2018_value")

    if raw is None:
        return None

    text = str(raw).strip()
    match = _CODATA_RE.fullmatch(text)

    if not match:
        raise ValueError(
            f"{recipe['constant_id']}: invalid CODATA 2018 "
            f"value {text!r}"
        )

    mantissa = match.group("mant")
    uncertainty = match.group("unc")
    exponent = (
        match.group("exp")
        or match.group("exp2")
        or match.group("exp3")
        or "0"
    )

    if uncertainty is not None:
        mantissa += f"({uncertainty})"

    dimension = recipe.get("dimension", "-")

    return (
        f"{mantissa} × 10^{int(exponent)} {dimension}"
    )



def missing_number_external_target(
    recipe, symbols, computed
):
    """
    Determine the required dimensionless external
    geometric coefficient with every other part
    of the equation held fixed.

    Dimensional factors are preserved.
    """

    try:
        from copy import deepcopy

        cid = str(recipe["constant_id"])
        original = recipe["external_geometry"]

        fixed = {
            "numerator": [],
            "denominator": [],
        }

        variable = {
            "numerator": [],
            "denominator": [],
        }

        for side in ("numerator", "denominator"):
            for factor in original.get(side, []):
                quantity = fraction(
                    [factor], [], symbols
                )

                destination = (
                    fixed
                    if quantity.units
                    else variable
                )

                destination[side].append(factor)

        def real(value):
            return mp.mpf(
                str(as_display_real(cid, value))
            )

        def probe(coefficient):
            hypothetical = deepcopy(recipe)

            hypothetical["external_geometry"] = {
                "numerator": (
                    fixed["numerator"]
                    + [str(coefficient)]
                ),
                "denominator": fixed["denominator"],
            }

            value = evaluate_constant(
                hypothetical, symbols
            )

            if value.units != computed.units:
                raise ValueError(
                    "Probe changed equation dimensions"
                )

            return real(value.value)

        y1 = probe(1)
        y2 = probe(2)
        y3 = probe(3)

        slope = y2 - y1
        intercept = y1 - slope

        if slope == 0:
            raise ValueError(
                "External geometry has zero sensitivity"
            )

        def close(a, b):
            scale = max(
                abs(a),
                abs(b),
                abs(slope),
                mp.mpf("1e-150")
            )

            return (
                abs(a - b)
                <= scale * mp.mpf("1e-60")
            )

        if not close(y3, intercept + 3*slope):
            raise ValueError(
                "Nonlinear external geometry"
            )

        old_coefficient = real(
            fraction(
                variable["numerator"],
                variable["denominator"],
                symbols,
            ).value
        )

        reconstructed = (
            intercept + slope * old_coefficient
        )

        if not close(
            reconstructed,
            real(computed.value)
        ):
            raise ValueError(
                "Original prediction did not reconstruct"
            )

        reference = str(
            recipe["expected_value"]
        ).strip()

        match = _CODATA_RE.fullmatch(reference)

        if not match:
            raise ValueError(
                "Unsupported reference format"
            )

        mantissa = match.group("mant")

        exponent = int(
            match.group("exp")
            or match.group("exp2")
            or match.group("exp3")
            or "0"
        )

        center = (
            mp.mpf(mantissa)
            * mp.power(10, exponent)
        )

        uncertainty = match.group("unc")

        if uncertainty is not None:
            decimals = (
                len(mantissa.split(".", 1)[1])
                if "." in mantissa else 0
            )

            reference_sigma = (
                mp.mpf(uncertainty)
                * mp.power(10, exponent - decimals)
            )

            method = "CODATA 2022 propagated"

        elif expected_kind_of(recipe) == "exact":
            digits = "".join(
                ch for ch in str(
                    recipe.get("expected_digits", "")
                )
                if ch.isdigit()
            )

            if not digits or center == 0:
                raise ValueError(
                    "No exact digit convention available"
                )

            place = (
                int(mp.floor(mp.log10(abs(center))))
                - len(digits) + 1
            )

            reference_sigma = (
                2 * mp.power(10, place)
            )

            method = "exact digit convention"

        else:
            raise ValueError(
                "Reference uncertainty unavailable"
            )

        target = (center - intercept) / slope

        sigma = abs(
            reference_sigma / slope
        )

        if not (
            mp.isfinite(target)
            and mp.isfinite(sigma)
            and sigma > 0
        ):
            raise ValueError(
                "Invalid external geometry target"
            )

        return {
            "center": mp.nstr(target, 80),
            "sigma": mp.nstr(sigma, 80),
            "current": mp.nstr(old_coefficient, 80),
            "fixed_geometry": fixed,
            "uncertainty_method": method,
        }

    except Exception as exc:
        return {
            "error": str(exc),
        }


def export_explorer_numerical_results(
    recipes, built_records, symbols, source_sha256
):
    """
    Export one record per recipe from the current
    completed engine run.

    Never publish a partial 288-record snapshot.
    """
    expected_ids = {
        str(recipe["constant_id"])
        for recipe in recipes
    }

    if (
        len(recipes) != 288
        or len(expected_ids) != 288
        or set(built_records) != expected_ids
    ):
        raise RuntimeError(
            "Explorer numerical export aborted: "
            "the complete set of 288 unique constants "
            "was not built."
        )

    output = (
        ENGINE_ROOT.parent
        / "src/app/288-symmetry-explorer/numerical-results.json"
    )

    if not output.parent.is_dir():
        raise FileNotFoundError(
            f"Explorer directory missing: {output.parent}"
        )

    records = {}

    for recipe in recipes:
        cid = recipe["constant_id"]
        number = str(int(recipe["recipe_number"]))

        _, computed, dimension = built_records[cid]

        lines = verify_and_format(recipe, computed)

        def report_field(prefix):
            for line in lines:
                if line.startswith(prefix):
                    return line.split(":", 1)[1].strip()
            return None

        inversion, inversion_uncertainty, uncertainty_method = (
            required_inversion_number(recipe, symbols)
        )

        (
            inversion_2018,
            inversion_uncertainty_2018,
            uncertainty_method_2018
        ) = required_inversion_number(
            recipe, symbols, reference_year=2018
        )

        # Evaluate exactly the same root transform used
        # by the physical-constant evaluator.
        root_quantity = evaluate_root_transform(
            recipe, symbols
        )

        if root_quantity.units:
            raise ValueError(
                f"{cid}: root transform must be dimensionless"
            )

        root_value = mp.mpc(root_quantity.value)

        root_real = root_value.real
        root_imag = root_value.imag
        root_modulus = abs(root_value)

        if not (
            mp.isfinite(root_real)
            and mp.isfinite(root_imag)
        ):
            raise ValueError(
                f"{cid}: nonfinite root transform"
            )

        if root_modulus == 0:
            raise ZeroDivisionError(
                f"{cid}: zero root transform"
            )

        # Classify the root's axis without discarding its
        # complex components from the numerical export.
        root_axis_tolerance = root_modulus * mp.mpf("1e-60")

        if abs(root_imag) <= root_axis_tolerance:
            root_axis = "real"
        elif abs(root_real) <= root_axis_tolerance:
            root_axis = "imaginary"
        else:
            root_axis = "complex"

        # Required internal inversion geometry:
        # G = x / R
        internal_value = mp.mpc(inversion) / root_value

        internal_value_2018 = (
            mp.mpc(inversion_2018) / root_value
        )

        internal_uncertainty_2018 = (
            inversion_uncertainty_2018 / root_modulus
            if inversion_uncertainty_2018 is not None
            else None
        )

        internal_uncertainty = (
            inversion_uncertainty / root_modulus
            if inversion_uncertainty is not None
            else None
        )

        # Verify that internal normalization reconstructs
        # the original required inversion number.
        reconstructed = internal_value * root_value

        reconstruction_error = abs(
            reconstructed - inversion
        )

        reconstruction_tolerance = (
            max(mp.mpf("1"), abs(inversion))
            * mp.mpf("1e-60")
        )

        if reconstruction_error > reconstruction_tolerance:
            raise ValueError(
                f"{cid}: internal geometry reconstruction failed"
            )

        inversion_display = format_inversion_with_uncertainty(
            inversion, inversion_uncertainty
        )

        # Keep more than the book's four or five digits.
        inversion_text = mp.nstr(
            inversion, n=12, strip_zeros=False
        )

        sigma = report_field("sigma:")

        if (
            sigma is not None
            and not re.fullmatch(
                r"[+-]\d+(?:\.\d+)?", sigma
            )
        ):
            sigma = None

        records[cid] = {
            "external_geometry_target":
                missing_number_external_target(
                    recipe, symbols, computed
                ),
            "constant_id": cid,
            "recipe_number": int(number),
            "dimension": dimension,
            "computed": report_field("computed:"),
            "computed_precise": mp.nstr(
                as_display_real(cid, computed.value),
                n=80,
                strip_zeros=False
            ),
            "codata2022": report_field("expected:"),
            "codata2018": historical_reference_display(recipe),
            "sigma": sigma,
            "inversion_calculated": inversion_text,

            "inversion_calculated_2018": mp.nstr(
                inversion_2018, 30
            ),

            "inversion_uncertainty_2018": (
                mp.nstr(inversion_uncertainty_2018, 30)
                if inversion_uncertainty_2018 is not None
                else None
            ),

            "inversion_uncertainty_method_2018":
                uncertainty_method_2018,

            "inversion_display_2018":
                format_inversion_with_uncertainty(
                    inversion_2018,
                    inversion_uncertainty_2018
                ),

            "internal_real_2018": mp.nstr(
                internal_value_2018.real, 80
            ),

            "internal_imag_2018": mp.nstr(
                internal_value_2018.imag, 80
            ),

            "internal_uncertainty_2018": (
                mp.nstr(internal_uncertainty_2018, 80)
                if internal_uncertainty_2018 is not None
                else None
            ),
            "inversion_display": inversion_display,
            "inversion_reference": recipe.get("inversion_number"),
            "inversion_uncertainty": (
                mp.nstr(inversion_uncertainty, 15)
                if inversion_uncertainty is not None
                else None
            ),
            "inversion_uncertainty_method": uncertainty_method,

            "root_real": mp.nstr(root_real, 80),
            "root_imag": mp.nstr(root_imag, 80),
            "root_modulus": mp.nstr(root_modulus, 80),
            "root_axis": root_axis,

            "internal_real": mp.nstr(
                internal_value.real, 80
            ),
            "internal_imag": mp.nstr(
                internal_value.imag, 80
            ),
            "internal_uncertainty": (
                mp.nstr(internal_uncertainty, 80)
                if internal_uncertainty is not None
                else None
            ),
        }

    if set(records) != expected_ids:
        raise ValueError(
            "Explorer export has incorrect constant identities."
        )

    actual_numbers = {
        record["recipe_number"]
        for record in records.values()
    }

    if actual_numbers != set(range(1, 289)):
        raise ValueError(
            "Explorer export does not contain recipes 1–288."
        )

    missing_historical = [
        cid for cid, record in records.items()
        if not record.get("codata2018")
    ]

    if missing_historical:
        raise ValueError(
            "Missing CODATA 2018 references: "
            + ", ".join(missing_historical)
        )

    current_sha256 = hashlib.sha256(
        RECIPES_YAML.read_text(
            encoding="utf-8"
        ).encode("utf-8")
    ).hexdigest()

    if current_sha256 != source_sha256:
        raise RuntimeError(
            "Recipe source changed during numerical build. "
            "Numerical export aborted."
        )

    payload = {
        "schema": 2,
        "source": str(
            RECIPES_YAML.relative_to(
                ENGINE_ROOT.parent
            )
        ),
        "sha256": source_sha256,
        "count": len(records),
        "records": records,
    }

    import os
    import tempfile

    # Atomic replacement: an interrupted export cannot
    # leave a partially written JSON file.
    serialized = (
        json.dumps(payload, indent=2, ensure_ascii=False)
        + "\n"
    )

    temporary_name = None

    try:
        with tempfile.NamedTemporaryFile(
            mode="w",
            encoding="utf-8",
            dir=output.parent,
            prefix=".numerical-results-",
            suffix=".tmp",
            delete=False,
        ) as temporary:
            temporary.write(serialized)
            temporary_name = temporary.name

        os.replace(temporary_name, output)

    finally:
        if temporary_name and os.path.exists(temporary_name):
            os.unlink(temporary_name)

    print()
    print("PASS: 288 unique numerical constant identities.")
    print("PASS: Recipe positions verified.")
    print("PASS: 288 CODATA 2018 references exported.")
    print(f"PASS: Recipe source SHA-256: {source_sha256}")
    print(
        "SUCCESS: regenerated 288 Explorer numerical "
        "records indexed by constant identity."
    )

# END LIVE REQUIRED INVERSION EXPORT


# ------------------------------------------------------------
# Build loop
# ------------------------------------------------------------
def main() -> None:
    reset_generated_symbols_file()

    base_symbols = load_symbols(SYMBOLS_CSV)
    symbols: Dict[str, Quantity] = dict(base_symbols)

    source_sha256 = hashlib.sha256(
        RECIPES_YAML.read_text(
            encoding="utf-8"
        ).encode("utf-8")
    ).hexdigest()

    recipes = load_recipes(RECIPES_YAML)

    if hashlib.sha256(
        RECIPES_YAML.read_text(
            encoding="utf-8"
        ).encode("utf-8")
    ).hexdigest() != source_sha256:
        raise RuntimeError(
            "Recipe source changed during loading."
        )

    recipe_by_id: Dict[str, Dict[str, Any]] = {r["constant_id"]: r for r in recipes}

    unresolved = {r["constant_id"] for r in recipes}
    pass_number = 0
    total_built = 0

    built_exact = 0
    built_measured = 0
    passed_exact = 0
    failed_exact = 0
    passed_measured = 0
    failed_measured = 0

    failed_exact_ids: List[str] = []
    failed_measured_ids: List[str] = []

    build_errors: Dict[str, str] = {}   # <-- persist across passes
    built_records: Dict[str, Tuple[int, Quantity, str]] = {}

    while True:

        pass_number += 1
        built_this_pass: List[Tuple[str, Quantity, str]] = []
        blocked: Dict[str, List[str]] = {}


        print(f"\n=== Build pass {pass_number} ===")

        for recipe in recipes:
            cid = recipe["constant_id"]

            if cid in symbols:
                unresolved.discard(cid)
                continue

            _, deps_required = collect_dependencies(recipe)
            missing = [t for t in deps_required if t not in symbols]
            if missing:
                blocked[cid] = missing
                continue

            try:
                value_q = evaluate_constant(recipe, symbols, inversion_boundary_token="IB")

            except Exception as e:
                msg = f"{type(e).__name__}: {e}"
                build_errors[cid] = msg
                print(f"ERROR building {cid}: {msg}")
                continue

            dim = recipe.get("dimension", "-")

            # Force away tiny imaginary numerical residue at the source
            value_real = as_display_real(cid, value_q.value)
            if value_real is not value_q.value:
                value_q = Quantity(value_real, value_q.units)

            built_this_pass.append((cid, value_q, dim))
            built_records[cid] = (pass_number, value_q, dim)
            symbols[cid] = value_q
            unresolved.discard(cid)

            total_built += 1
            kind = expected_kind_of(recipe)
            ok = constant_passes(recipe, value_q)

            if kind == "exact":
                built_exact += 1
                if ok:
                    passed_exact += 1
                else:
                    failed_exact += 1
                    failed_exact_ids.append(cid)
            else:
                built_measured += 1
                if ok:
                    passed_measured += 1
                else:
                    failed_measured += 1
                    failed_measured_ids.append(cid)

        if not built_this_pass:
            unresolved_exact = 0
            unresolved_measured = 0
            for cid in unresolved:
                r = recipe_by_id.get(cid, {})
                kind = expected_kind_of(r)
                if kind == "exact":
                    unresolved_exact += 1
                else:
                    unresolved_measured += 1

            total_exact = built_exact + unresolved_exact
            total_measured = built_measured + unresolved_measured

            failed_exact_total = failed_exact + unresolved_exact
            failed_measured_total = failed_measured + unresolved_measured

            print(f"\n{total_built} constants built.")
            print(f"   {total_exact} exact, {GREEN}{passed_exact} passed{RESET}, {ORANGE}{failed_exact_total} failed{RESET}")
            print(f"   {total_measured} measured, {GREEN}{passed_measured} passed{RESET}, {ORANGE}{failed_measured_total} failed{RESET}")

            print("\nNo further constants can be built.")

            if unresolved:
                print("\nUnresolved constants:")
                for cid in sorted(unresolved):
                    if cid in build_errors:
                        print(f"  {cid}: build error: {build_errors[cid]}")
                        continue
                    miss = blocked.get(cid, [])
                    if miss:
                        print(f"  {cid}: missing {', '.join(miss)}")
                    else:
                        print(f"  {cid}: missing (unknown)")


            if failed_exact_ids or failed_measured_ids:
                print("\nFailed constants:")
                if failed_exact_ids:
                    print("  exact:")
                    for cid in failed_exact_ids:
                        r = recipe_by_id.get(cid, {})
                        name = r.get("display_name", cid)
                        print(f"    {cid} — {name}")
                if failed_measured_ids:
                    print("  measured:")
                    for cid in failed_measured_ids:
                        r = recipe_by_id.get(cid, {})
                        name = r.get("display_name", cid)
                        print(f"    {cid} — {name}")

            break

        append_generated_symbols(built_this_pass)

    print("\n=== Constants in official order ===")

    for recipe in recipes:
        cid = recipe["constant_id"]

        if cid not in built_records:
            continue

        pass_built, value, dim = built_records[cid]
        recipe_number = int(recipe.get("recipe_number", 0))
        name = recipe.get("display_name", cid)
        deps_display, _ = collect_dependencies(recipe)

        print(f"\n{recipe_number:03}. {cid}  —  {name}   [built on pass {pass_built}]")
        print(f"deps: {', '.join(deps_display)}")

        for line in verify_and_format(recipe, value):
            print(line)

    export_explorer_numerical_results(
        recipes, built_records, symbols, source_sha256
    )

    print("\nBuild complete.")


if __name__ == "__main__":
    main()
