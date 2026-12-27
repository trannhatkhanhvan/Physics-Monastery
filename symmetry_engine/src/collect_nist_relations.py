#!/usr/bin/env python3

import hashlib
import json
import re
import time

from collections import Counter
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import (
    urlencode,
    urljoin,
    urlsplit,
    unquote,
)
from urllib.request import Request, urlopen


ROOT = Path(__file__).resolve().parents[2]

SOURCE_DIR = ROOT / "symmetry_engine/sources/nist"

CACHE_DIR = SOURCE_DIR / "cache"

OUTPUT = SOURCE_DIR / "relation-catalogue.json"

BASE = "https://physics.nist.gov"

DELAY = 1.0

CACHE_DIR.mkdir(parents=True, exist_ok=True)


# ============================================================
# Source retrieval and caching
# ============================================================

def atomic_json(path, data):

    temporary = path.with_suffix(".tmp")

    temporary.write_text(
        json.dumps(
            data,
            ensure_ascii=False,
            indent=2
        ) + "\n",
        encoding="utf-8"
    )

    temporary.replace(path)


def validate_response(source, url):

    token = identifier(url)

    if token is None:
        return

    page = NISTPage(source, url)

    if "CODATA Value:" not in page.title:

        raise ValueError(
            "Unexpected constant page title: "
            + page.title
        )

    if "Numerical value" not in page.text:

        raise ValueError(
            "Missing numerical value: " + url
        )

    if token.startswith("eq"):

        expected = token + ".gif"

        images = [
            image
            for image in page.images
            if Path(
                urlsplit(image["url"]).path
            ).name == expected
        ]

        if not any(
            image["alt"].strip()
            for image in images
        ):

            raise ValueError(
                "Missing equation description: " + url
            )


def fetch(url):

    key = hashlib.sha256(
        url.encode("utf-8")
    ).hexdigest()

    path = CACHE_DIR / f"{key}.html"
    metadata_path = CACHE_DIR / f"{key}.json"

    if path.exists() and metadata_path.exists():

        raw = path.read_bytes()

        metadata = json.loads(
            metadata_path.read_text(
                encoding="utf-8"
            )
        )

        if hashlib.sha256(raw).hexdigest() != (
            metadata["sha256"]
        ):
            raise ValueError(
                f"Invalid cached source: {url}"
            )

        source = raw.decode(
            "utf-8", errors="replace"
        )

        try:

            validate_response(
                source,
                metadata["final_url"]
            )

        except ValueError as exc:

            print(
                "REJECTED CACHE:",
                url,
                str(exc),
                flush=True
            )

        else:

            return source, metadata

    request = Request(
        url,
        headers={
            "User-Agent":
                "PhysicsMonastery-ConstantRelations/1.0"
        }
    )

    try:

        with urlopen(
            request,
            timeout=30
        ) as response:

            raw = response.read()

            final_url = response.geturl()

        source = raw.decode(
            "utf-8",
            errors="replace"
        )

        lower = source.lower()

        if any(
            phrase in lower
            for phrase in (
                "ill-formed request",
                "<title>just a moment",
                "<title>access denied",
                "<title>request rejected",
            )
        ):
            raise ValueError(
                "NIST returned an invalid or blocked page"
            )

        validate_response(source, final_url)

        metadata = {
            "requested_url": url,
            "final_url": final_url,
            "retrieved_at": datetime.now(
                timezone.utc
            ).isoformat(),
            "sha256": hashlib.sha256(raw).hexdigest(),
            "local_path": str(
                path.relative_to(ROOT)
            ),
        }

        path.write_bytes(raw)

        atomic_json(metadata_path, metadata)

        return source, metadata

    finally:

        time.sleep(DELAY)


# ============================================================
# HTML parsing
# ============================================================

class NISTPage(HTMLParser):

    def __init__(self, source, url):

        super().__init__()

        self.url = url
        self.links = []
        self.images = []
        self.text = []
        self.title = ""
        self.active_link = None
        self.ignored = None
        self.in_title = False

        self.feed(source)

    def handle_starttag(self, tag, attrs):

        attrs = dict(attrs)

        if tag in ("script", "style"):

            self.ignored = tag
            return

        if self.ignored:
            return

        if tag == "title":

            self.in_title = True

        elif tag == "a":

            href = attrs.get("href")

            if href:

                self.active_link = {
                    "url": urljoin(
                        self.url, href
                    ),
                    "text": "",
                }

        elif tag == "img":

            self.images.append({
                "url": urljoin(
                    self.url,
                    attrs.get("src", "")
                ),
                "alt": attrs.get("alt", ""),
            })

    def handle_endtag(self, tag):

        if tag == self.ignored:

            self.ignored = None
            return

        if tag == "title":

            self.in_title = False

        elif tag == "a" and self.active_link:

            self.active_link["text"] = " ".join(
                self.active_link["text"].split()
            )

            self.links.append(self.active_link)

            self.active_link = None

    def handle_data(self, data):

        if self.ignored:
            return

        text = " ".join(data.split())

        if not text:
            return

        self.text.append(text)

        if self.in_title:

            self.title += text

        if self.active_link:

            self.active_link["text"] += (
                text + " "
            )


def identifier(url):

    parts = urlsplit(url)

    if parts.hostname != "physics.nist.gov":
        return None

    if parts.path != "/cgi-bin/cuu/Value":
        return None

    query = unquote(parts.query)

    token = query.split("|", 1)[0]

    if not re.fullmatch(
        r"[A-Za-z0-9_-]+",
        token
    ):
        return None

    return token


def value_links(page):

    found = {}

    for link in page.links:

        token = identifier(link["url"])

        if not token:
            continue

        if token.startswith("eq"):
            continue

        if not link["text"]:
            continue

        found[token] = {
            "nist_id": token,
            "name": link["text"],
            "url": link["url"],
        }

    return found


# ============================================================
# Discover the complete NIST index
# ============================================================

def discover_index():

    query = urlencode({
        "view": "html",
        "All values.x": "1",
        "All values.y": "1",
    })

    url = (
        BASE
        + "/cgi-bin/cuu/Category?"
        + query
    )

    print("\n=== DISCOVER NIST CONSTANTS ===", flush=True)

    print("Index:", url, flush=True)

    source, metadata = fetch(url)

    page = NISTPage(
        source,
        metadata["final_url"]
    )

    entries = value_links(page)

    print("Index title:", page.title)

    print("Discovered entries:", len(entries))

    # Do not proceed silently with an incomplete
    # or incorrectly formatted index response.

    if len(entries) < 250:

        print("\nINDEX RESPONSE TEXT:")

        for item in page.text[:100]:
            print(item)

        raise RuntimeError(
            "The All values index did not return "
            "the expected large constant catalogue."
        )

    atomic_json(
        SOURCE_DIR / "constant-index.json",
        {
            "source": metadata,
            "count": len(entries),
            "entries": list(entries.values()),
        }
    )

    return entries


# ============================================================
# Constant and equation collection
# ============================================================

def extract_symbol(page, token):

    filename = token + ".gif"

    for image in page.images:

        if Path(
            urlsplit(image["url"]).path
        ).name == filename:

            return image["alt"]

    return None


def collect_constant(entry):

    token = entry["nist_id"]

    direct_url = (
        BASE + "/cgi-bin/cuu/Value?" + token
    )

    source, metadata = fetch(direct_url)

    page = NISTPage(
        source,
        metadata["final_url"]
    )

    if "CODATA Value:" not in page.title:

        raise ValueError(
            "Unexpected constant page title: "
            + page.title
        )

    record = {
        **entry,
        "retrieval_url": direct_url,
        "value_source": metadata,
        "page_title": page.title,
        "symbol_latex": extract_symbol(
            page, token
        ),
        "equation_links": [],
        "equations": [],
        "errors": [],
    }

    for link in page.links:

        target = identifier(link["url"])

        if target == "eq" + token:

            if link["url"] not in (
                record["equation_links"]
            ):

                record["equation_links"].append(
                    link["url"]
                )

    if not record["equation_links"]:

        record["status"] = "no-equation-link"

        return record

    for equation_url in record["equation_links"]:

        try:

            direct_equation_url = (
                BASE + "/cgi-bin/cuu/Value?eq"
                + token
            )

            equation_source, equation_metadata = (
                fetch(direct_equation_url)
            )

            equation_page = NISTPage(
                equation_source,
                equation_metadata["final_url"]
            )

            found = []

            for image in equation_page.images:

                filename = Path(
                    urlsplit(image["url"]).path
                ).name

                if filename != (
                    "eq" + token + ".gif"
                ):
                    continue

                latex = image["alt"]

                found.append({
                    "latex_raw": latex,
                    "latex": latex.strip().strip(
                        "$"
                    ).strip(),
                    "image_url": image["url"],
                    "source": equation_metadata,
                    "interpretation":
                        "external-only",
                    "target_digits": 7,
                    "mapping_status":
                        "unmapped",
                })

            if not found:

                raise ValueError(
                    "Equation image was not found"
                )

            record["equations"].extend(found)

        except Exception as exc:

            record["errors"].append({
                "url": equation_url,
                "error": str(exc),
            })

    if record["errors"]:

        record["status"] = (
            "partial"
            if record["equations"]
            else "equation-error"
        )

    else:

        record["status"] = "equation-collected"

    return record


# ============================================================
# Validate known source examples
# ============================================================

def test_known_examples():

    examples = [
        {
            "nist_id": "mvolsil",
            "name": "molar volume of silicon",
            "url": (
                BASE
                + "/cgi-bin/cuu/Value?"
                + "mvolsil|search_for=molar"
            ),
        },
        {
            "nist_id": "r",
            "name": "molar gas constant",
            "url": (
                BASE
                + "/cgi-bin/cuu/Value?"
                + "r|search_for=molar"
            ),
        },
    ]

    results = []

    print("\n=== KNOWN EQUATION TESTS ===")

    for entry in examples:

        result = collect_constant(entry)

        assert result["status"] == (
            "equation-collected"
        ), result

        equation = result["equations"][0]["latex"]

        print(entry["nist_id"], ":", equation)

        results.append(
            re.sub(r"\s+", "", equation)
        )

    assert "a^3/8" in results[0]

    assert "N_" in results[0]
    assert "N_" in results[1]
    assert "R=" in results[1]

    print("PASS: Silicon relation extracted.")
    print("PASS: Gas constant relation extracted.")
    print("PASS: Original LaTeX preserved.")


# ============================================================
# Main collector
# ============================================================

def main():

    test_known_examples()

    entries = discover_index()

    print("\n=== DIRECT URL PREFLIGHT ===")

    for token in (
        "mal", "me", "na", "mvolsil", "r"
    ):

        result = collect_constant(entries[token])

        assert result["status"] in (
            "equation-collected",
            "no-equation-link",
        ), result

        if token in ("mvolsil", "r"):

            assert result["status"] == (
                "equation-collected"
            ), result

            assert result["equations"]

        print(
            "PASS:",
            token,
            result["status"],
            flush=True
        )

    print("PASS: All five direct URL tests.")

    records = []

    print("\n=== COLLECT PHYSICAL RELATIONS ===")

    for position, entry in enumerate(
        entries.values(), 1
    ):

        try:

            result = collect_constant(entry)

        except Exception as exc:

            result = {
                **entry,
                "status": "value-error",
                "equations": [],
                "errors": [
                    {"error": str(exc)}
                ],
            }

        records.append(result)

        print(
            f"[{position:03d}/{len(entries)}] "
            f"{entry['nist_id']:16} | "
            f"{result['status']:20} | "
            f"{entry['name']}",
            flush=True
        )

        for equation in result["equations"]:

            print(
                "    " + equation["latex"],
                flush=True
            )

        # Save progress after each constant.

        atomic_json(
            OUTPUT,
            {
                "schema_version": 1,
                "source": "NIST CODATA 2022",
                "collection_complete": (
                    position == len(entries)
                ),
                "interpretation": {
                    "layer": "external-only",
                    "target_digits": 7,
                    "exact_closure_required": False,
                    "include_internal_geometry": False,
                    "include_root_actions": False,
                    "include_inversion_boundary": False,
                },
                "index_count": len(entries),
                "processed_count": len(records),
                "records": records,
            }
        )

    counts = Counter(
        record["status"]
        for record in records
    )

    assert len(records) == len(entries)

    assert len({
        record["nist_id"]
        for record in records
    }) == len(entries)

    print("\n=== COLLECTION SUMMARY ===")

    print("Indexed constants:", len(entries))
    print("Processed constants:", len(records))

    for status, count in sorted(counts.items()):

        print(f"{status}: {count}")

    equation_count = sum(
        len(record["equations"])
        for record in records
    )

    print(
        "Collected equation expressions:",
        equation_count
    )

    errors = [
        record for record in records
        if record["errors"]
    ]

    print("\n=== UNRESOLVED RETRIEVALS ===")

    for record in errors:

        print(
            record["nist_id"],
            record["errors"]
        )

    print("\n=== RELATION CATALOGUE ===")

    for record in records:

        for equation in record["equations"]:

            print(
                f"{record['nist_id']} | "
                f"{record['name']} | "
                f"{equation['latex']}"
            )

    print("\nPASS: Unique NIST constant identifiers.")
    print("PASS: Original source metadata retained.")
    print("PASS: External-only interpretation recorded.")
    print("PASS: No numerical filtering applied.")
    print("PASS: No canonical recipes modified.")
    print("SAVED:", OUTPUT)

    if errors:

        print(
            "WARNING: Collection contains unresolved "
            "retrievals."
        )

    else:

        print(
            "PASS: Every discovered entry "
            "processed without retrieval errors."
        )


if __name__ == "__main__":
    main()

