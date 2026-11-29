#!/usr/bin/env python3
"""Validate a Forbes review assessment and calculate its fixed-rubric result.

This read-only, standard-library CLI validates structure and arithmetic, not
the truth of review evidence. See references/scoring.md before setting PASS,
NA, severity, or scope.complete. It performs no network or approval actions.
"""

import argparse
import json
import sys
from pathlib import Path


RUBRIC_PATH = Path(__file__).resolve().parent.parent / "assets" / "review-rubric.json"
STATUSES = ("PASS", "FAIL", "NA", "UNKNOWN")
SEVERITIES = ("P0", "P1", "P2", "P3")
SCOPE_MODES = ("changeset", "snapshot", "snippet", "layer")
PLACEHOLDERS = {"todo", "tbd", "n/a", "na", "none", "unknown", "pending", "pass", "fail"}


class AssessmentError(ValueError):
    """An assessment or rubric is structurally inconsistent."""


def require(condition, message):
    if not condition:
        raise AssessmentError(message)


def text_value(value, name, meaningful=False):
    require(isinstance(value, str) and bool(value.strip()), f"{name} must be nonempty text")
    if meaningful:
        require(value.strip().lower() not in PLACEHOLDERS, f"{name} must not be placeholder text")
    return value


def text_list(value, name, nonempty=False, meaningful=False):
    require(isinstance(value, list), f"{name} must be an array of strings")
    require(not nonempty or bool(value), f"{name} requires at least one item")
    for index, item in enumerate(value):
        text_value(item, f"{name}[{index}]", meaningful=meaningful)
    return value


def unique_object(pairs):
    result = {}
    for key, value in pairs:
        require(key not in result, f"duplicate JSON key: {key}")
        result[key] = value
    return result


def reject_constant(value):
    raise AssessmentError(f"non-finite JSON constant is not allowed: {value}")


def read_json(source):
    return json.loads(source, object_pairs_hook=unique_object, parse_constant=reject_constant)


def load_rubric():
    rubric = read_json(RUBRIC_PATH.read_text(encoding="utf-8"))
    require(isinstance(rubric, dict), "rubric must be an object")
    text_value(rubric.get("version"), "rubric.version")
    require(rubric.get("total_weight") == 100, "rubric total must be 100")
    groups = rubric.get("groups")
    require(isinstance(groups, list) and len(groups) == 11, "rubric must contain 11 groups")
    group_ids = set()
    criteria = []
    for group in groups:
        require(isinstance(group, dict), "rubric group must be an object")
        group_id = text_value(group.get("id"), "group.id")
        require(group_id not in group_ids, f"duplicate rubric group: {group_id}")
        group_ids.add(group_id)
        text_value(group.get("name"), f"{group_id}.name")
        require(type(group.get("weight")) is int and group["weight"] > 0, f"{group_id} has invalid weight")
        items = group.get("criteria")
        require(isinstance(items, list) and bool(items), f"{group_id} has no criteria")
        for item in items:
            require(isinstance(item, dict), f"{group_id} criterion must be an object")
            text_value(item.get("id"), "criterion.id")
            text_value(item.get("label"), f"{item['id']}.label")
            require(type(item.get("weight")) is int and item["weight"] > 0, f"{item['id']} has invalid weight")
            criteria.append(item)
        require(sum(c["weight"] for c in items) == group["weight"], f"{group_id} weights do not sum to its group weight")
    ids = [item["id"] for item in criteria]
    require(len(ids) == 38 and len(set(ids)) == 38, "rubric must contain 38 distinct criteria")
    require(sum(item["weight"] for item in criteria) == 100, "criterion weights must sum to 100")
    return rubric, criteria


def template(rubric, criteria):
    return {
        "rubric_version": rubric["version"],
        "scope": {
            "id": "unassessed-scope",
            "mode": "changeset",
            "base": None,
            "head": None,
            "complete": False,
            "files": [],
            "limitations": ["Source inventory, required evidence, and review are not yet complete."],
        },
        "checks": [
            {"id": c["id"], "status": "UNKNOWN", "reason": "Not yet assessed.", "evidence": [], "findings": []}
            for c in criteria
        ],
        "findings": [],
    }


def validate_scope(scope):
    require(isinstance(scope, dict), "scope must be an object")
    text_value(scope.get("id"), "scope.id")
    text_value(scope.get("mode"), "scope.mode")
    require(scope["mode"] in SCOPE_MODES, "scope.mode must be one of: " + ", ".join(SCOPE_MODES))
    require(type(scope.get("complete")) is bool, "scope.complete must be a boolean")
    files = text_list(scope.get("files"), "scope.files")
    require(len(files) == len(set(files)), "scope.files must not contain duplicates")
    limitations = text_list(scope.get("limitations"), "scope.limitations")
    for name in ("base", "head"):
        if scope.get(name) is not None:
            text_value(scope[name], f"scope.{name}")
    if scope["complete"]:
        require(bool(files), "a complete scope requires its agreed source/file inventory")
        require(not limitations, "scope.complete cannot be true while limitations remain")
        if scope["mode"] == "changeset":
            text_value(scope.get("base"), "complete changeset scope.base")
            text_value(scope.get("head"), "complete changeset scope.head")


def validate_assessment(data, rubric, criteria):
    require(isinstance(data, dict), "assessment must be an object")
    require(data.get("rubric_version") == rubric["version"], "rubric_version must match the bundled rubric")
    validate_scope(data.get("scope"))
    known_ids = {c["id"] for c in criteria}
    checks = data.get("checks")
    require(isinstance(checks, list), "checks must be an array")
    by_id = {}
    for check in checks:
        require(isinstance(check, dict), "each check must be an object")
        criterion_id = text_value(check.get("id"), "check.id")
        require(criterion_id in known_ids, f"unknown criterion: {criterion_id}")
        require(criterion_id not in by_id, f"duplicate criterion: {criterion_id}")
        require(not (set(check) - {"id", "status", "reason", "evidence", "findings"}), f"{criterion_id} has unsupported fields; weights come only from the rubric")
        status = check.get("status")
        require(isinstance(status, str) and status in STATUSES, f"{criterion_id} has invalid status")
        text_value(check.get("reason"), f"{criterion_id}.reason", meaningful=status != "UNKNOWN")
        text_list(check.get("evidence"), f"{criterion_id}.evidence", nonempty=status != "UNKNOWN", meaningful=status != "UNKNOWN")
        refs = text_list(check.get("findings", []), f"{criterion_id}.findings")
        require(len(refs) == len(set(refs)), f"{criterion_id} repeats a finding reference")
        require(bool(refs) == (status == "FAIL"), f"{criterion_id}: only FAIL must reference one or more findings")
        by_id[criterion_id] = check
    missing = sorted(known_ids - set(by_id))
    require(not missing, "missing criteria: " + ", ".join(missing))
    require(
        not (data["scope"]["complete"] and all(check["status"] == "NA" for check in by_id.values())),
        "a complete assessment cannot mark all criteria NA; assess at least one applicable criterion as PASS or FAIL",
    )

    findings = data.get("findings")
    require(isinstance(findings, list), "findings must be an array")
    finding_by_id = {}
    for finding in findings:
        require(isinstance(finding, dict), "each finding must be an object")
        finding_id = text_value(finding.get("id"), "finding.id")
        require(finding_id not in finding_by_id, f"duplicate finding: {finding_id}")
        severity = finding.get("severity")
        require(isinstance(severity, str) and severity in SEVERITIES, f"{finding_id} has invalid severity")
        criterion_id = text_value(finding.get("criterion"), f"{finding_id}.criterion")
        require(criterion_id in known_ids, f"{finding_id} has unknown primary criterion")
        text_list(finding.get("rules"), f"{finding_id}.rules", nonempty=True, meaningful=True)
        text_value(finding.get("location"), f"{finding_id}.location", meaningful=True)
        text_value(finding.get("summary"), f"{finding_id}.summary", meaningful=True)
        finding_by_id[finding_id] = finding

    referenced = set()
    for criterion_id, check in by_id.items():
        for finding_id in check.get("findings", []):
            require(finding_id in finding_by_id, f"{criterion_id} references missing finding {finding_id}")
            require(finding_id not in referenced, f"finding {finding_id} may be scored against only one primary criterion")
            require(finding_by_id[finding_id]["criterion"] == criterion_id, f"{finding_id} does not match its primary criterion")
            referenced.add(finding_id)
    unreferenced = sorted(set(finding_by_id) - referenced)
    require(not unreferenced, "unreferenced findings: " + ", ".join(unreferenced))
    return by_id, finding_by_id


def evaluate(data, rubric, criteria):
    checks, findings = validate_assessment(data, rubric, criteria)
    weights = {status: 0 for status in STATUSES}
    counts = {status: 0 for status in STATUSES}
    groups = []
    deductions = []
    ordered_checks = []
    for group in rubric["groups"]:
        group_weights = {status: 0 for status in STATUSES}
        for criterion in group["criteria"]:
            check = checks[criterion["id"]]
            status, weight = check["status"], criterion["weight"]
            weights[status] += weight
            counts[status] += 1
            group_weights[status] += weight
            ordered_checks.append({**check, "weight": weight, "group": group["id"], "label": criterion["label"]})
            if status == "FAIL":
                deductions.append({"criterion": criterion["id"], "weight": weight, "findings": check["findings"], "reason": check["reason"]})
        groups.append({"id": group["id"], "name": group["name"], "weight": group["weight"], "status_weights": group_weights})

    complete = data["scope"]["complete"] and weights["UNKNOWN"] == 0
    blockers = sorted(fid for fid, finding in findings.items() if finding["severity"] in ("P0", "P1"))
    verdict = "FAIL" if blockers else "INCONCLUSIVE" if not complete else "NEEDS_CHANGES" if weights["FAIL"] else "PASS"
    return {
        "rubric_version": rubric["version"],
        "scope": data["scope"],
        "score": 100 - weights["FAIL"] if complete else None,
        "maximum": 100,
        "bounds": {"lower": 100 - weights["FAIL"] - weights["UNKNOWN"], "upper": 100 - weights["FAIL"]},
        "verdict": verdict,
        "blocking_findings": blockers,
        "verified_weight": weights["PASS"],
        "failed_weight": weights["FAIL"],
        "exempt_weight": weights["NA"],
        "unknown_weight": weights["UNKNOWN"],
        "status_counts": counts,
        "groups": groups,
        "deductions": deductions,
        "checks": ordered_checks,
        "findings": [findings[fid] for fid in sorted(findings)],
        "notice": "Arithmetic for the declared scope only. Evidence truth and scope completeness require review. Exempt points are not verified. This result does not authorize a PR, merge, deployment, or external action.",
    }


def markdown(result):
    def cell(value):
        return str(value).replace("\\", "\\\\").replace("|", "\\|").replace("\r", " ").replace("\n", " ")

    score = "WITHHELD (incomplete scope or UNKNOWN criteria)" if result["score"] is None else f"{result['score']}/100"
    bounds = result["bounds"]
    lines = [
        "# Forbes review score", "", f"**Verdict: {result['verdict']}**", "",
        f"**Final score: {score}**", "",
        f"Declared-scope arithmetic bounds: **{bounds['lower']}–{bounds['upper']}/100**. These do not score an unavailable full PR.", "",
        f"Scope: {cell(result['scope']['id'])}; complete declaration: {str(result['scope']['complete']).lower()}.", "",
        "| Coverage measure | Weight |", "|---|---:|",
        f"| Verified PASS | {result['verified_weight']} |", f"| Failed | {result['failed_weight']} |",
        f"| Exempt NA (not verified) | {result['exempt_weight']} |", f"| UNKNOWN | {result['unknown_weight']} |", "",
        "## File/layer groups", "",
        "| Group | Budget | PASS | FAIL | NA | UNKNOWN |", "|---|---:|---:|---:|---:|---:|",
    ]
    for group in result["groups"]:
        values = [group["name"], group["weight"]] + [group["status_weights"][s] for s in STATUSES]
        lines.append("| " + " | ".join(cell(v) for v in values) + " |")
    lines += ["", "## Criterion assessments", "", "| ID | Weight | Status | Reason | Evidence | Findings |", "|---|---:|---|---|---|---|"]
    for check in result["checks"]:
        values = [check["id"], check["weight"], check["status"], check["reason"], "; ".join(check["evidence"]), ", ".join(check.get("findings", []))]
        lines.append("| " + " | ".join(cell(v) for v in values) + " |")
    if result["findings"]:
        lines += ["", "## Findings", ""]
        for finding in result["findings"]:
            lines.append(f"- {cell(finding['id'])} — {finding['severity']} — {cell(finding['criterion'])} — {cell(finding['location'])}: {cell(finding['summary'])} (rules: {cell(', '.join(finding['rules']))}).")
    if result["blocking_findings"]:
        lines += ["", "**BLOCK:** " + ", ".join(result["blocking_findings"]) + ". Severity blocks independently of score."]
    if result["scope"]["limitations"]:
        lines += ["", "## Scope limitations", ""]
        lines += ["- " + cell(item) for item in result["scope"]["limitations"]]
    lines += ["", result["notice"]]
    return "\n".join(lines)


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", nargs="?", help="assessment JSON file, or - for stdin")
    parser.add_argument("--init", action="store_true", help="print an all-UNKNOWN JSON assessment template")
    parser.add_argument("--markdown", action="store_true", help="print a Markdown score/coverage report instead of JSON")
    args = parser.parse_args(argv)
    if args.init and (args.source is not None or args.markdown):
        parser.error("--init is used alone and always emits JSON")
    if not args.init and args.source is None:
        parser.error("provide an assessment file, - for stdin, or --init")
    try:
        rubric, criteria = load_rubric()
        if args.init:
            output = template(rubric, criteria)
        else:
            source = sys.stdin.read() if args.source == "-" else Path(args.source).read_text(encoding="utf-8")
            output = evaluate(read_json(source), rubric, criteria)
        print(markdown(output) if args.markdown else json.dumps(output, ensure_ascii=False, indent=2, allow_nan=False))
        return 0
    except (AssessmentError, OSError, UnicodeError, json.JSONDecodeError) as error:
        print(f"error: {error}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main())
