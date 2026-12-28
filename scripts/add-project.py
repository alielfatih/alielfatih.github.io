#!/usr/bin/env python3
"""Quick CLI helper to add a project or front-end design entry to data/data.json.

Examples:
  python scripts/add-project.py --kind project --title "My App" --category "Web Apps" \
      --summary "Short description" --tags "Python,Django" \
      --live "https://alielfatih.github.io/my-app/" --repo "https://github.com/alielfatih/my-app" --featured

  python scripts/add-project.py --kind design --title "Card UI" \
      --summary "Responsive card design" --tags "HTML,CSS" \
      --live "https://alielfatih.github.io/card-ui/" --repo "https://github.com/alielfatih/card-ui"
"""
import argparse
import json
import re
from pathlib import Path

DATA_PATH = Path(__file__).resolve().parent.parent / "data" / "data.json"


def slugify(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-") or "item"


def main() -> None:
    parser = argparse.ArgumentParser(description="Add a project or front-end design to data/data.json")
    parser.add_argument("--kind", choices=["project", "design"], required=True)
    parser.add_argument("--title", required=True)
    parser.add_argument("--summary", required=True)
    parser.add_argument("--category", default="Tools")
    parser.add_argument("--status", default="Live")
    parser.add_argument("--year", default="2026")
    parser.add_argument("--tags", default="", help="Comma-separated tags")
    parser.add_argument("--live", default="")
    parser.add_argument("--repo", default="")
    parser.add_argument("--featured", action="store_true")
    args = parser.parse_args()

    data = json.loads(DATA_PATH.read_text(encoding="utf-8"))
    tags = [t.strip() for t in args.tags.split(",") if t.strip()]

    if args.kind == "design":
        entry = {
            "id": f"fe-{slugify(args.title)}",
            "title": args.title,
            "summary": args.summary,
            "tags": tags,
            "liveUrl": args.live,
            "repoUrl": args.repo,
            "year": args.year,
        }
        data.setdefault("frontendDesigns", []).append(entry)
        target = "frontendDesigns"
    else:
        entry = {
            "id": f"proj-{slugify(args.title)}",
            "title": args.title,
            "category": args.category,
            "status": args.status,
            "year": args.year,
            "summary": args.summary,
            "problem": "",
            "approach": "",
            "outcomes": [],
            "tags": tags,
            "liveUrl": args.live,
            "repoUrl": args.repo,
            "featured": args.featured,
        }
        data.setdefault("projects", []).append(entry)
        target = "projects"

    DATA_PATH.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Added '{args.title}' to {target} in {DATA_PATH}")


if __name__ == "__main__":
    main()
