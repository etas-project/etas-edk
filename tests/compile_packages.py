#!/usr/bin/env python3
"""Compile workspace entries for Agent Runtime with an ABC-enabled SDK (Python 3.11+)."""

import argparse
import hashlib
import json
import os
import shutil
import subprocess
import tempfile
import tomllib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ETAS = os.environ.get("ETAS", "etas")


def build(root: Path, member: str, verifier: str | None, run: bool) -> list[str]:
    passed = []
    work = root / member
    artifact = work / "entry.abc"
    env = dict(os.environ, XDG_STATE_HOME=str(root / "state"), XDG_CACHE_HOME=str(root / "cache"))
    cli = [ETAS, "--no-config", "--cache", "off"]

    def command(*args, stdin="", timeout=None):
        return subprocess.run(
            args, cwd=work, env=env, input=stdin, capture_output=True, text=True,
            check=True, timeout=timeout,
        ).stdout

    try:
        command(*cli, "pkg", "update", ".")
        passed.append("update")
        command(*cli, "check", "--all", ".")
        passed.append("check --all")
        output = command(*cli, "--format", "json", "compile", "--target", "abc",
                         "-O2", "-o", artifact, ".")
        info = json.loads(output)
        for suffix in (".abc", ".abc.map", ".abc.manifest.json"):
            if not artifact.with_suffix(suffix).stat().st_size:
                raise ValueError(f"Empty output {suffix}")
        sha256 = hashlib.sha256(artifact.read_bytes()).hexdigest()
        if info["target"] != "abc" or info["sha256"] != sha256 or not info["digest"]:
            raise ValueError("Invalid ABC compilation report or mismatched module")
        passed.append("compile ABC")

        if verifier:
            result = command(verifier, "verify", artifact)
            if f"ModuleID={sha256}" not in result.split() or "CodeViewID=" not in result:
                raise ValueError(f"Unexpected ABC verification result: {result}")
            passed.append("abc verify")
        if run:
            report = work / "execution.json"
            args = [*cli, "--quiet", "exec", artifact, "--digest", info["digest"],
                    "--backend", "abc", "--engine", "interp", "--volatile",
                    "--abc-report-out", report]
            if work.name == "edk-json":
                policy = work / "console.json"
                policy.write_text('{"console":true}')
                args.extend(["--policy", policy, "--args", "smoke"])
                command(*args, stdin='{"ok":true}\n', timeout=120)
            elif work.name == "edk-browser":
                policy = work / "offline-browser.json"
                policy.write_text(json.dumps({"browser_replay": {
                    "profile": "default", "headless": True, "exchanges": []
                }}))
                command(*args, "--policy", policy, timeout=120)
            else:
                command(*args, timeout=120)
            execution = json.loads(report.read_text())
            if (execution["status"] != "Quiescent" or execution["result"] != 0
                    or execution["error"] is not None or execution["in_doubt"]):
                raise ValueError(f"Smoke failure: {execution}")
            passed.append("exec ABC")
    except subprocess.CalledProcessError as error:
        print(error.stdout, error.stderr, sep="")
    except (OSError, ValueError, KeyError, subprocess.TimeoutExpired) as error:
        print(error)
    return passed


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--verify-with", metavar="ABC", help="verify and link with the abc executable")
    parser.add_argument("--run", action="store_true", help="also run smoke entries on ABC interp")
    options = parser.parse_args()
    stages = ["update", "check --all", "compile ABC"]
    if options.verify_with:
        verifier = shutil.which(options.verify_with)
        if not verifier:
            parser.error(f"Cannot find {options.verify_with}")
        options.verify_with = str(Path(verifier).resolve())
        stages.append("abc verify")
    if options.run:
        stages.append("exec ABC")
    subprocess.run([ETAS, "--version"], check=True)
    help_text = subprocess.check_output([ETAS, "--no-config", "compile", "--help"], text=True)
    if "--target" not in help_text or "abc" not in help_text.lower():
        parser.error("An ABC-enabled Etas SDK is required (compile --target abc)")
    with (ROOT / "etas.toml").open("rb") as manifest:
        members = tomllib.load(manifest)["workspace"]["members"]
    if not members or len(set(members)) != len(members):
        raise SystemExit("Expected a nonempty list of distinct workspace members")

    results = []
    with tempfile.TemporaryDirectory(prefix="edk-build-") as directory:
        root = Path(directory).resolve()
        shutil.copy2(ROOT / "etas.toml", root)
        for member in members:
            shutil.copytree(
                ROOT / member, root / member,
                ignore=shutil.ignore_patterns(".etas", "target", "etas.lock", "tmp"),
            )
        for member in members:
            print(member, flush=True)
            passed = build(root, member, options.verify_with, options.run)
            results.append(passed)
            print("  pass" if passed == stages else f"  failed at {stages[len(passed)]}", flush=True)

    total = len(members)
    for stage in stages:
        count = sum(stage in passed for passed in results)
        print(f"{stage:15}{count}/{total} ({count/total:.1%})")
    return int(any(passed != stages for passed in results))


if __name__ == "__main__":
    raise SystemExit(main())
