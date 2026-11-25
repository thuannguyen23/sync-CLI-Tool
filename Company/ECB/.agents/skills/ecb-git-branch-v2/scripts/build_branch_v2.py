#!/usr/bin/env python3
import argparse
import shutil
import subprocess
import sys
import tempfile
from dataclasses import dataclass, field
from pathlib import Path
from typing import List, Optional, Sequence, Tuple


@dataclass
class ActionLog:
    added: List[str] = field(default_factory=list)
    merged: List[str] = field(default_factory=list)
    deleted: List[str] = field(default_factory=list)
    kept_original: List[str] = field(default_factory=list)
    skipped: List[str] = field(default_factory=list)


def run_git(args: Sequence[str], *, check: bool = True, text: bool = True) -> subprocess.CompletedProcess:
    return subprocess.run(
        ["git", *args],
        check=check,
        text=text,
        capture_output=True,
    )


def git_stdout(args: Sequence[str]) -> str:
    return run_git(args).stdout.strip()


def ensure_git_repo() -> None:
    inside = git_stdout(["rev-parse", "--is-inside-work-tree"])
    if inside != "true":
        raise SystemExit("Not inside a git work tree.")


def ensure_clean_worktree() -> None:
    status = git_stdout(["status", "--porcelain"])
    if status:
        raise SystemExit("Worktree is dirty. Commit/stash changes first or run in a clean repo.")


def ensure_ref_exists(ref: str) -> None:
    try:
        run_git(["rev-parse", "--verify", ref])
    except subprocess.CalledProcessError as exc:
        raise SystemExit(f"Branch or ref not found: {ref}") from exc


def branch_exists(branch: str) -> bool:
    result = run_git(["show-ref", "--verify", "--quiet", f"refs/heads/{branch}"], check=False)
    return result.returncode == 0


def merge_base(original_branch: str, derived_branch: str) -> str:
    return git_stdout(["merge-base", original_branch, derived_branch])


def list_changed_entries(base: str, derived_branch: str) -> List[Tuple[str, List[str]]]:
    raw = run_git(
        ["diff", "--name-status", "--find-renames", "-z", f"{base}..{derived_branch}"],
        text=False,
    ).stdout
    if not raw:
        return []

    parts = raw.split(b"\x00")
    entries: List[Tuple[str, List[str]]] = []
    index = 0
    while index < len(parts) - 1:
        if not parts[index]:
            index += 1
            continue
        status = parts[index].decode()
        if status.startswith(("R", "C")):
            old_path = parts[index + 1].decode()
            new_path = parts[index + 2].decode()
            entries.append((status, [old_path, new_path]))
            index += 3
            continue
        path = parts[index + 1].decode()
        entries.append((status, [path]))
        index += 2
    return entries


def path_changed_between(base: str, ref: str, path: str) -> bool:
    result = run_git(["diff", "--quiet", base, ref, "--", path], check=False)
    return result.returncode == 1


def cat_file(ref: str, path: str) -> Optional[bytes]:
    result = run_git(["show", f"{ref}:{path}"], check=False, text=False)
    if result.returncode != 0:
        return None
    return result.stdout


def is_binary(data: Optional[bytes]) -> bool:
    return data is not None and b"\x00" in data


def write_bytes(path: Path, data: bytes) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)


def remove_path(path: Path) -> None:
    if path.is_dir() and not path.is_symlink():
        shutil.rmtree(path)
        return
    if path.exists() or path.is_symlink():
        path.unlink()


def merge_text_file(base_data: bytes, ours_data: bytes, theirs_data: bytes) -> Tuple[bool, bytes]:
    with tempfile.TemporaryDirectory(prefix="git-branch-v2-") as temporary_directory:
        temporary_path = Path(temporary_directory)
        ours_path = temporary_path / "ours"
        base_path = temporary_path / "base"
        theirs_path = temporary_path / "theirs"
        ours_path.write_bytes(ours_data)
        base_path.write_bytes(base_data)
        theirs_path.write_bytes(theirs_data)

        result = subprocess.run(
            [
                "git",
                "merge-file",
                "--stdout",
                "--ours",
                str(ours_path),
                str(base_path),
                str(theirs_path),
            ],
            check=False,
            capture_output=True,
        )
        if result.returncode in (0, 1):
            return True, result.stdout
        return False, b""


def checkout_output_branch(original_branch: str, output_branch: str, force_output_branch: bool) -> None:
    if branch_exists(output_branch):
        if not force_output_branch:
            raise SystemExit(
                f"Output branch already exists: {output_branch}. Use --force-output-branch to reset it."
            )
        run_git(["checkout", "-B", output_branch, original_branch])
        return
    run_git(["checkout", "-b", output_branch, original_branch])


def apply_entry(
    base: str,
    original_branch: str,
    derived_branch: str,
    status: str,
    paths: List[str],
    action_log: ActionLog,
) -> None:
    worktree = Path.cwd()

    def keep_original(path: str, reason: str = "") -> None:
        label = f"{path} ({reason})" if reason else path
        action_log.kept_original.append(label)

    def skip(path: str, reason: str) -> None:
        action_log.skipped.append(f"{path} ({reason})")

    code = status[0]
    if code in ("R", "C"):
        old_path, new_path = paths
        apply_entry(base, original_branch, derived_branch, "D", [old_path], action_log)
        apply_entry(base, original_branch, derived_branch, "A", [new_path], action_log)
        return

    path = paths[0]
    target = worktree / path
    base_data = cat_file(base, path)
    ours_data = cat_file(original_branch, path)
    theirs_data = cat_file(derived_branch, path)
    changed_in_original = path_changed_between(base, original_branch, path)

    if code == "D":
        if changed_in_original:
            keep_original(path, "deleted on derived, changed on original")
            return
        remove_path(target)
        action_log.deleted.append(path)
        return

    if theirs_data is None:
        skip(path, "missing on derived branch")
        return

    if base_data is None and ours_data is None:
        write_bytes(target, theirs_data)
        action_log.added.append(path)
        return

    if base_data is None and ours_data is not None:
        keep_original(path, "added independently on original")
        return

    if base_data is not None and ours_data is None:
        keep_original(path, "removed on original")
        return

    if not changed_in_original:
        write_bytes(target, theirs_data)
        action_log.merged.append(path)
        return

    if is_binary(base_data) or is_binary(ours_data) or is_binary(theirs_data):
        keep_original(path, "binary conflict favored original")
        return

    merged_ok, merged_data = merge_text_file(base_data, ours_data, theirs_data)
    if not merged_ok:
        skip(path, "git merge-file failed")
        return

    write_bytes(target, merged_data)
    action_log.merged.append(path)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Create a clean v2 branch from an original branch and a long-lived derived branch."
    )
    parser.add_argument("--original-branch", required=True)
    parser.add_argument("--derived-branch", required=True)
    parser.add_argument("--output-branch")
    parser.add_argument("--force-output-branch", action="store_true")
    parser.add_argument("--dry-run", action="store_true")
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    ensure_git_repo()
    ensure_clean_worktree()
    ensure_ref_exists(args.original_branch)
    ensure_ref_exists(args.derived_branch)

    output_branch = args.output_branch or f"{args.derived_branch}-v2"
    base = merge_base(args.original_branch, args.derived_branch)
    entries = list_changed_entries(base, args.derived_branch)

    print(f"original_branch={args.original_branch}")
    print(f"derived_branch={args.derived_branch}")
    print(f"output_branch={output_branch}")
    print(f"merge_base={base}")
    print(f"changed_entries={len(entries)}")

    if args.dry_run:
        for status, paths in entries:
            if status.startswith(("R", "C")):
                print(f"{status}\t{paths[0]}\t{paths[1]}")
                continue
            print(f"{status}\t{paths[0]}")
        return 0

    checkout_output_branch(args.original_branch, output_branch, args.force_output_branch)

    action_log = ActionLog()
    for status, paths in entries:
        apply_entry(base, args.original_branch, args.derived_branch, status, paths, action_log)

    run_git(["add", "-A"])

    print(f"added={len(action_log.added)}")
    print(f"merged={len(action_log.merged)}")
    print(f"deleted={len(action_log.deleted)}")
    print(f"kept_original={len(action_log.kept_original)}")
    print(f"skipped={len(action_log.skipped)}")

    for label, items in (
        ("ADDED", action_log.added),
        ("MERGED", action_log.merged),
        ("DELETED", action_log.deleted),
        ("KEPT_ORIGINAL", action_log.kept_original),
        ("SKIPPED", action_log.skipped),
    ):
        if not items:
            continue
        print(f"[{label}]")
        for item in items:
            print(item)

    return 0


if __name__ == "__main__":
    sys.exit(main())
