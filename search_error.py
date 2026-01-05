import os
import sys

ROOT = os.path.dirname(__file__)
KEYWORDS = ["Timeout", "timeout", "handleError(", "handleError", "reCaptcha", "reCAPTCHA", "axios", "fetch", "bundle.js"]

def search():
    for dirpath, dirs, files in os.walk(ROOT):
        # skip common large dirs
        if any(skip in dirpath.lower() for skip in ["node_modules", ".git", "venv", "__pycache__"]):
            continue
        for fn in files:
            fp = os.path.join(dirpath, fn)
            try:
                with open(fp, "r", encoding="utf-8", errors="ignore") as f:
                    text = f.read()
            except Exception:
                continue
            for kw in KEYWORDS:
                if kw in text:
                    # print minimal context
                    print(f"Match: {kw} -> {fp}")
                    # print line numbers with matches
                    for i, line in enumerate(text.splitlines(), start=1):
                        if kw in line:
                            snippet = line.strip()
                            if len(snippet) > 200:
                                snippet = snippet[:197] + "..."
                            print(f"  {i}: {snippet}")
                    print()
if __name__ == "__main__":
    print("Searching repo for likely error tokens...")
    search()
    print("Done.")
