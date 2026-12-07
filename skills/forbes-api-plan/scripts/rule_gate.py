#!/usr/bin/env python3
"""Inventory and validate a complete, evidence-bearing rule ledger. No scoring.

This validates declarations and bundle consistency, not source-code semantics,
truth of evidence, actual reading, or test execution. Python standard library only.
"""
import argparse
import hashlib
import json
import re
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
STATES = {"PASS", "FAIL", "NA", "UNKNOWN"}


def digest(text):
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def nonempty(value):
    return isinstance(value, str) and bool(value.strip())


def evidence(value):
    return isinstance(value, list) and bool(value) and all(nonempty(x) for x in value)


def inventory():
    skill_text = (ROOT / "SKILL.md").read_text(encoding="utf-8")
    match = re.search(r"^name:\s*([a-z0-9-]+)\s*$", skill_text, re.M)
    if not match:
        raise ValueError("Missing skill name")
    name = match[1]
    project = "forbes" if name.startswith("forbes-") else "ecb"
    mode = "plan" if name.endswith("api-plan") else "review"
    rules = []
    rule_files = sorted((ROOT / "references").glob("rules-*.md"))
    for path in rule_files:
        text = path.read_text(encoding="utf-8")
        starts = re.findall(r"<!-- rule:([^ >]+) -->", text)
        ends = re.findall(r"<!-- endrule:([^ >]+) -->", text)
        if not starts or starts != ends:
            raise ValueError("Missing or mismatched rule markers: " + path.name)
        for rule_id in starts:
            block = text.split("<!-- rule:" + rule_id + " -->", 1)[1].split(
                "<!-- endrule:" + rule_id + " -->", 1)[0]
            heading = re.search(r"^## " + re.escape(rule_id) + r" [—–-] (.+)$", block, re.M)
            if not heading:
                raise ValueError("Missing canonical heading: " + rule_id)
            for field in ("Applies when", "Sources", "Evidence"):
                if not re.search(r"\*\*" + field + r":\*\*\s*\S", block):
                    raise ValueError("Missing " + field + ": " + rule_id)
            aliases = re.search(r"\*\*Aliases:\*\*([^\n]*)", block)
            rules.append({"id": rule_id, "title": heading[1],
                          "reference": str(path.relative_to(ROOT)),
                          "aliases": re.findall(r"`([^`]+)`", aliases[1]) if aliases else []})
    ids = [r["id"] for r in rules]
    if len(ids) != len(set(ids)):
        raise ValueError("Duplicate canonical rule IDs")
    lookup = {}
    for rule in rules:
        for alias in [rule["id"]] + rule["aliases"]:
            if alias in lookup and lookup[alias] != rule["id"]:
                raise ValueError("Ambiguous rule alias: " + alias)
            lookup[alias] = rule["id"]
    index_text = (ROOT / "references/rule-index.md").read_text(encoding="utf-8")
    if "## Canonical rules\n" not in index_text:
        raise ValueError("Missing canonical index section")
    index_body = index_text.split("## Canonical rules\n", 1)[1].split("\n## ", 1)[0]
    index_rows = re.findall(r"^\| `([^`]+)` \| \[[^\]]+\]\((rules-[^)]+)\) \| ([^|]+) \| ([^|]*) \|$", index_body, re.M)
    if len(index_rows) != len(rules) or {r[0] for r in index_rows} != set(ids):
        raise ValueError("Canonical index and rule cards differ")
    by_id = {r["id"]: r for r in rules}
    for rule_id, file, title, aliases in index_rows:
        card = by_id[rule_id]
        if (card["reference"] != "references/" + file or card["title"] != title.strip()
                or set(card["aliases"]) != set(re.findall(r"`([^`]+)`", aliases))):
            raise ValueError("Stale canonical index row: " + rule_id)
    source_ids = {"ECB-R%03d" % i for i in range(1, 118)} | {"GANO-R%02d" % i for i in range(1, 39)}
    if source_ids - set(lookup):
        raise ValueError("Missing preserved source-rule routes: " + ",".join(sorted(source_ids - set(lookup))))
    required = ["SKILL.md", "references/authority.md", "references/project-scope.md",
                "references/profile-" + project + ".md", "references/source-catalog.md",
                "references/decisions.md", "references/rule-index.md",
                "references/coverage-protocol.md", "references/contract-context.md",
                "references/infrastructure-boundaries.md", "references/critical-checks.md"]
    required += ["references/review-procedure.md", "references/output-format.md"] if mode == "review" else [
        "references/planning-procedure.md", "references/spec-triage.md", "references/table-contract.md"]
    required += [str(p.relative_to(ROOT)) for p in rule_files]
    readings = [{"path": p, "sha256": digest((ROOT / p).read_text(encoding="utf-8"))} for p in required]
    fingerprint = digest(json.dumps(readings, sort_keys=True))
    return {"schema_version": 1, "skill": name, "mode": mode, "project": project,
            "fingerprint": fingerprint, "rule_count": len(rules),
            "by_reference": dict(sorted(Counter(r["reference"] for r in rules).items())),
            "rules": rules, "required_reading": readings}


def initial_ledger(inv):
    return {"schema_version": 1, "skill": inv["skill"], "mode": inv["mode"],
            "fingerprint": inv["fingerprint"], "project": inv["project"],
            "source": "", "revision_or_snapshot": "", "scope": "", "scope_complete": False,
            "spec_status": "NOT_PROVIDED", "spec_note": "Not assessed.",
            "reading": [dict(r, status="UNREAD") for r in inv["required_reading"]],
            "files": [], "requirements": [], "findings": [], "checks": [], "open_items": [],
            "rules": [{"id": r["id"], "status": "UNKNOWN", "evidence": [],
                       "reason": "Not assessed.", "finding_ids": []} for r in inv["rules"]]}


def validate(data, inv):
    errors, pending, failures = [], [], []
    if not isinstance(data, dict):
        return {"result": "INVALID", "eligible": False, "errors": ["Ledger must be an object"]}
    for key in ("schema_version", "skill", "mode", "fingerprint", "project"):
        if data.get(key) != inv[key]:
            errors.append("Wrong or stale " + key)
    for key in ("source", "revision_or_snapshot", "scope"):
        if not nonempty(data.get(key)):
            pending.append("Missing " + key)
    if not isinstance(data.get("scope_complete"), bool):
        errors.append("scope_complete must be boolean")
    if data.get("scope_complete") is not True:
        pending.append("Agreed scope is not complete")

    def rows(key):
        value = data.get(key)
        if not isinstance(value, list) or any(not isinstance(r, dict) for r in value):
            errors.append(key + " must be a list of objects")
            return []
        return value

    def keyed(values, key, label):
        result = {}
        for r in values:
            k = r.get(key)
            if not nonempty(k):
                errors.append(label + " has missing " + key)
            elif k in result:
                errors.append("Duplicate " + label + ": " + k)
            else:
                result[k] = r
        return result

    reading = keyed(rows("reading"), "path", "reading")
    expected_reading = {r["path"]: r for r in inv["required_reading"]}
    if set(reading) != set(expected_reading):
        errors.append("Reading list differs from the complete required-reading inventory")
    for path, row in reading.items():
        if path not in expected_reading:
            continue
        if row.get("sha256") != expected_reading[path]["sha256"]:
            errors.append("Stale reading: " + path)
        if row.get("status") not in {"READ", "UNREAD", "PARTIAL"}:
            errors.append("Invalid reading status: " + path)
        if row.get("status") != "READ":
            pending.append("Required reference not fully read: " + path)

    files = keyed(rows("files"), "path", "file")
    if not files:
        pending.append("No code/contract file coverage recorded")
    for path, row in files.items():
        status = row.get("status")
        if status not in {"FULL_READ", "PARTIAL", "UNAVAILABLE", "PROPOSED"}:
            errors.append("Invalid file coverage status: " + path)
        if status == "PROPOSED" and inv["mode"] != "plan":
            errors.append("A review cannot treat a proposed file as read: " + path)
        if status not in {"FULL_READ", "PROPOSED"}:
            pending.append("Incomplete file coverage: " + path)
        if not evidence(row.get("evidence")):
            errors.append("File needs exact source or verified parent/pattern evidence: " + path)

    findings = keyed(rows("findings"), "id", "finding")
    rule_rows = keyed(rows("rules"), "id", "rule")
    expected_ids = {r["id"] for r in inv["rules"]}
    if set(rule_rows) != expected_ids:
        errors.append("Rule ledger must contain every canonical rule exactly once; missing=" +
                      ",".join(sorted(expected_ids - set(rule_rows))) + "; unexpected=" +
                      ",".join(sorted(set(rule_rows) - expected_ids)))

    def check_state(row, label):
        state = row.get("status")
        if state not in STATES:
            errors.append("Invalid status: " + label)
        if state in {"PASS", "FAIL", "NA"} and not evidence(row.get("evidence")):
            errors.append("Evidence required: " + label)
        if state in {"NA", "UNKNOWN"} and not nonempty(row.get("reason")):
            errors.append("Specific reason required: " + label)
        if state == "UNKNOWN":
            pending.append("Unresolved: " + label)
        if state == "FAIL":
            failures.append(label)

    for rule_id, row in rule_rows.items():
        check_state(row, rule_id)
        links = row.get("finding_ids")
        if not isinstance(links, list) or any(not nonempty(x) for x in links):
            errors.append("finding_ids must be a string list: " + rule_id)
            links = []
        if row.get("status") == "FAIL" and not links:
            errors.append("FAIL requires a finding: " + rule_id)
        if row.get("status") != "FAIL" and links:
            errors.append("Only FAIL rules link findings: " + rule_id)
        for fid in links:
            if fid not in findings:
                errors.append("Unknown finding: " + fid)
            elif rule_id not in findings[fid].get("rule_ids", []):
                errors.append("Finding must link back to rule: " + fid + "/" + rule_id)
    if rule_rows and all(r.get("status") == "NA" for r in rule_rows.values()):
        errors.append("An entirely inapplicable ledger cannot certify a review or plan")

    for fid, row in findings.items():
        for key in ("location", "violation", "impact", "correction"):
            if not nonempty(row.get(key)):
                errors.append("Finding missing " + key + ": " + fid)
        ids = row.get("rule_ids")
        if not isinstance(ids, list) or not ids or any(not isinstance(x, str) for x in ids):
            errors.append("Finding needs canonical rule_ids: " + fid)
            ids = []
        for rule_id in ids:
            if rule_id not in expected_ids:
                errors.append("Finding references unknown rule: " + rule_id)
            elif rule_rows.get(rule_id, {}).get("status") != "FAIL":
                errors.append("Finding's rule must FAIL: " + fid + "/" + rule_id)
            elif fid not in rule_rows[rule_id].get("finding_ids", []):
                errors.append("Rule must link back to finding: " + fid + "/" + rule_id)
        failures.append("finding:" + fid)

    requirements = keyed(rows("requirements"), "id", "requirement")
    spec_status = data.get("spec_status")
    if spec_status not in {"PROVIDED", "NOT_PROVIDED", "NOT_APPLICABLE"}:
        errors.append("Invalid spec_status")
    if spec_status != "PROVIDED" and not nonempty(data.get("spec_note")):
        errors.append("Missing spec_note")
    if (spec_status == "PROVIDED" or inv["mode"] == "plan") and not requirements:
        pending.append("Requirements from the supplied task/spec have not been mapped")
    for req_id, row in requirements.items():
        check_state(row, "requirement:" + req_id)
        if not evidence(row.get("source")):
            errors.append("Requirement needs source locators: " + req_id)

    for row in rows("checks"):
        if not nonempty(row.get("name")) or not isinstance(row.get("required"), bool):
            errors.append("Check needs name and boolean required")
        if row.get("status") not in {"PASSED", "FAILED", "NOT_RUN", "UNAVAILABLE", "PLANNED"}:
            errors.append("Invalid check status")
        if row.get("status") in {"PASSED", "FAILED"} and not evidence(row.get("evidence")):
            errors.append("Executed check needs actual command/ref/output evidence")
        if row.get("required"):
            if row.get("status") == "FAILED":
                failures.append("check:" + str(row.get("name")))
            elif row.get("status") != "PASSED" and not (inv["mode"] == "plan" and row.get("status") == "PLANNED"):
                pending.append("Required check unresolved: " + str(row.get("name")))
        if row.get("status") == "PLANNED" and inv["mode"] == "review":
            pending.append("Planned work is not review evidence: " + str(row.get("name")))
    for row in rows("open_items"):
        if not nonempty(row.get("detail")):
            errors.append("Open item needs a specific detail")
        pending.append("Material open item: " + str(row.get("detail", "")))
    result = "INVALID" if errors else "NON_COMPLIANT" if failures else "INCONCLUSIVE" if pending else "COMPLIANT"
    return {"result": result, "eligible": result == "COMPLIANT", "mode": inv["mode"],
            "readiness": ("READY" if result == "COMPLIANT" else "BLOCKED") if inv["mode"] == "plan" else None,
            "rule_count": inv["rule_count"], "states": dict(Counter(r.get("status", "INVALID") for r in rule_rows.values())),
            "errors": errors, "failures": failures, "unresolved": pending,
            "limit": "Checks declarations and completeness only; does not prove reading, evidence truth, code semantics or test execution."}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="command", required=True)
    sub.add_parser("inventory")
    init = sub.add_parser("init")
    init.add_argument("--output", type=Path, required=True)
    val = sub.add_parser("validate")
    val.add_argument("ledger", type=Path)
    args = parser.parse_args()
    try:
        inv = inventory()
        if args.command == "inventory":
            print(json.dumps(inv, ensure_ascii=False, indent=2))
            return 0
        if args.command == "init":
            # Do not overwrite a filled ledger or write task evidence into this skill.
            target = args.output.resolve()
            if target == ROOT or ROOT in target.parents:
                raise ValueError("Write task ledgers in the task workspace, outside the installed skill")
            with target.open("x", encoding="utf-8") as f:
                json.dump(initial_ledger(inv), f, ensure_ascii=False, indent=2)
                f.write("\n")
            print(json.dumps({"created": str(target), "rules": inv["rule_count"], "initial_state": "UNKNOWN"}))
            return 0
        data = json.loads(args.ledger.read_text(encoding="utf-8"))
        result = validate(data, inv)
        print(json.dumps(result, ensure_ascii=False, indent=2))
        return 0 if result["eligible"] else 1
    except (OSError, ValueError, TypeError, KeyError) as exc:
        print(json.dumps({"result": "INVALID", "eligible": False, "error": str(exc)}))
        return 2


if __name__ == "__main__":
    sys.exit(main())
