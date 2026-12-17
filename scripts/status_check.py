"""Daily status check for BobyNet.

Checks that the live site is up and that every resource link in app.js
still works, then writes the results to STATUS.md.
"""
import datetime, re, urllib.request, urllib.error, pathlib, concurrent.futures

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = "https://temphiss.github.io/bobynet/"
UA = {"User-Agent": "Mozilla/5.0 (BobyNet status check)"}

def check(url):
    for method in ("HEAD", "GET"):
        try:
            req = urllib.request.Request(url, headers=UA, method=method)
            with urllib.request.urlopen(req, timeout=20) as r:
                return url, r.status
        except urllib.error.HTTPError as e:
            if method == "GET":
                return url, e.code  # HEAD failed: try a normal GET before calling it broken
        except Exception as e:
            if method == "GET":
                return url, type(e).__name__
    return url, "unknown"

links = re.findall(r'"(https?://[^"]+)"\]', (ROOT / "app.js").read_text())
urls = [SITE] + links
with concurrent.futures.ThreadPoolExecutor(8) as ex:
    results = list(ex.map(check, urls))

ok = lambda s: isinstance(s, int) and s < 400 or s in (401, 403, 429)  # some sites block bots
bad = [(u, s) for u, s in results if not ok(s)]
now = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d %H:%M UTC")

lines = [
    "# BobyNet status", "",
    f"Last checked: **{now}** (runs automatically every day)", "",
    f"- Site: {'🟢 up' if ok(results[0][1]) else '🔴 down'} ({results[0][1]})",
    f"- Resource links working: **{len(links) - sum(1 for u, _ in bad if u != SITE)} / {len(links)}**", "",
]
if bad:
    lines += ["## Needs attention", ""] + [f"- {u} → {s}" for u, s in bad]
else:
    lines += ["All links are working. ✅"]
(ROOT / "STATUS.md").write_text("\n".join(lines) + "\n")
print("\n".join(lines))
