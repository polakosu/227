import json, os, re, time, uuid, tempfile
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

DATA = os.environ.get("SAVE_DIR", "/data/saves")
HERE = os.path.dirname(os.path.abspath(__file__))
os.makedirs(DATA, exist_ok=True)
ID = re.compile(r"^[0-9a-f]{32}$")

def path(i): return os.path.join(DATA, i + ".json")
def read(i):
    with open(path(i), encoding="utf-8") as f: return json.load(f)
def write(i, obj):
    fd, tmp = tempfile.mkstemp(dir=DATA, suffix=".tmp")
    with os.fdopen(fd, "w", encoding="utf-8") as f: json.dump(obj, f)
    os.replace(tmp, path(i))

class H(BaseHTTPRequestHandler):
    def send(self, obj, code=200, ctype="application/json", raw=None):
        b = raw if raw is not None else json.dumps(obj).encode()
        self.send_response(code); self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(b))); self.send_header("Cache-Control", "no-store")
        self.end_headers(); self.wfile.write(b)
    def body(self):
        n = int(self.headers.get("Content-Length") or 0)
        if n > 20_000_000: raise ValueError
        return json.loads(self.rfile.read(n) or b"{}")
    def sid(self):
        m = re.match(r"^/api/saves/([0-9a-f]{32})$", self.path.split("?")[0]); return m.group(1) if m else None
    def do_GET(self):
        p = self.path.split("?")[0]
        if p in ("/", "/index.html"):
            with open(os.path.join(HERE, "index.html"), "rb") as f: return self.send(None, ctype="text/html; charset=utf-8", raw=f.read())
        if p == "/api/saves":
            out = []
            for fn in os.listdir(DATA):
                if fn.endswith(".json"):
                    try: s = read(fn[:-5]); out.append({k: s[k] for k in ("id", "name", "created", "updated")})
                    except Exception: pass
            return self.send(sorted(out, key=lambda s: -s["updated"]))
        i = self.sid()
        if i and os.path.exists(path(i)): return self.send(read(i))
        self.send({"error": "not found"}, 404)
    def do_POST(self):
        if self.path.split("?")[0] != "/api/saves": return self.send({"error": "bad"}, 404)
        try: b = self.body()
        except Exception: return self.send({"error": "bad body"}, 400)
        now = int(time.time()); i = uuid.uuid4().hex
        write(i, {"id": i, "name": str(b.get("name") or "Untitled")[:80], "created": now, "updated": now, "data": b.get("data")})
        self.send({"id": i})
    def do_PUT(self):
        i = self.sid()
        if not i or not os.path.exists(path(i)): return self.send({"error": "not found"}, 404)
        try: b = self.body()
        except Exception: return self.send({"error": "bad body"}, 400)
        s = read(i)
        if b.get("name"): s["name"] = str(b["name"])[:80]
        if "data" in b: s["data"] = b["data"]
        s["updated"] = int(time.time()); write(i, s); self.send({"ok": True})
    def do_DELETE(self):
        i = self.sid()
        if i and os.path.exists(path(i)): os.remove(path(i)); return self.send({"ok": True})
        self.send({"error": "not found"}, 404)
    def log_message(self, *a): pass

ThreadingHTTPServer(("0.0.0.0", 5060), H).serve_forever()
