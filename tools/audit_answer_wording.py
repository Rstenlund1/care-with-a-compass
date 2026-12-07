"""Count visible wording cues in the exported question banks; grading quality requires item review."""
import argparse
import csv
import re
from collections import defaultdict
from pathlib import Path
from statistics import median

ROOT = Path(__file__).resolve().parents[1]
WORDS = re.compile(r"[^\W_]+(?:[’'-][^\W_]+)*")
LINKERS = {"and", "also", "then"}


def applied(path, archived=False):
    groups = defaultdict(list)
    with path.open(encoding="utf-8-sig", newline="") as stream:
        for row in csv.DictReader(stream):
            if archived:
                if row["Facility mode"] != "preschool":
                    continue
                key = f'{row["Scenario ID"]}/D{row["Decision"]}'
                answer, full = row["Answer text"], int(row["Answer score (0–3)"]) == 3
            else:
                if row["Profile"] != "preschool-18":
                    continue
                key = f'{row["Scenario"]}/D{row["Decision"]}'
                answer, full = row["Answer"], int(row["Points"]) == 3
            groups[key].append((answer, full))
    return groups


def foundation(path):
    groups, multiple = defaultdict(list), set()
    with path.open(encoding="utf-8-sig", newline="") as stream:
        for row in csv.DictReader(stream):
            key = row["question_id"]
            if row["selection_mode"] == "multiple":
                multiple.add(key)
            else:
                groups[key].append((row["choice_text"], row["quality_if_chosen_alone_0_to_2"] == "2"))
    return groups, multiple


def fraction(n, d):
    return f"{n}/{d} ({100*n/d:.1f}%)" if d else "0/0"


def report(title, groups, multiple, list_items):
    print(f"\n{title}: {len(groups) + multiple} prompts; {multiple} multi-select.")
    counts = {kind: [0, 0] for kind in ("sole full-credit option", "several full-credit options")}
    word_counts = [[], []]  # Other displayed options; full-credit displayed options.
    link_counts = [0, 0]
    cues = []
    for key, options in groups.items():
        if len(options) != 5 or not any(full for _, full in options):
            raise ValueError(f"Expected five options and at least one full-credit response in {key}")
        lengths = []
        for answer, full in options:
            words = WORDS.findall(answer.casefold())
            lengths.append(len(words))
            word_counts[full].append(len(words))
            link_counts[full] += sum(w in LINKERS for w in words) >= 2
        kind = "sole full-credit option" if sum(full for _, full in options) == 1 else "several full-credit options"
        counts[kind][1] += 1
        ordered = sorted(lengths, reverse=True)
        gap = ordered[0] - ordered[1]
        if gap and options[lengths.index(ordered[0])][1]:
            counts[kind][0] += 1
            cues.append((gap, key, ordered[0], ordered[1]))
    for kind, (hits, total) in counts.items():
        print(f"  Unique longest earns full credit ({kind}): {fraction(hits, total)}")
    for idx, label in ((1, "Full-credit options"), (0, "Other options")):
        print(f"  {label}: median {median(word_counts[idx]):g} words; two or more literal and/also/then tokens in "
              f"{fraction(link_counts[idx], len(word_counts[idx]))}")
    if list_items:
        for gap, key, longest, second in sorted(cues, key=lambda row: (-row[0], row[1])):
            print(f"    {key}: {longest} vs {second} words (gap {gap})")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--audit-dir", type=Path, default=ROOT / "docs/audit")
    parser.add_argument("--previous-atlas", type=Path, help="Optional archived v10.9.1-format applied CSV")
    parser.add_argument("--list", action="store_true", help="Show unique-longest full-credit item IDs and word gaps")
    args = parser.parse_args()
    current = applied(args.audit_dir / "scenario-answer-matrix.csv")
    if args.previous_atlas:
        prior = applied(args.previous_atlas, archived=True)
        if set(prior) != set(current):
            raise ValueError("Applied comparison requires matching preschool scenario and decision IDs.")
        report("Previous applied preschool atlas", prior, 0, args.list)
    report("Current applied preschool baseline", current, 0, args.list)
    questions, multi = foundation(args.audit_dir / "foundation-question-matrix.csv")
    report("Current foundation bank", questions, len(multi), args.list)
    print("\nSingle-select options only. Equal longest lengths do not count as unique. "
          "Hyphenated words and contractions count once. Connector counts describe wording, not distinct actions.")


if __name__ == "__main__":
    main()
