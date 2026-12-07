# CAP-204 prototype server (round 7): serves the repository read-only on
# localhost:8090 (a separate origin from the app's 8080) and appends each
# POST /log body to results.jsonl next to this file. Synthetic data only.
import http.server, json, os, sys, time
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
LOG = os.environ.get("CAP204_LOG") or os.path.join(os.path.dirname(os.path.abspath(__file__)), "results.jsonl")
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".mjs": "text/javascript", ".js": "text/javascript"}
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()
    def do_POST(self):
        if self.path != "/log":
            self.send_error(404); return
        body = self.rfile.read(int(self.headers.get("content-length") or 0))[:20000]
        try:
            rec = json.loads(body); rec["host_t"] = time.time()
            with open(LOG, "a") as f: f.write(json.dumps(rec) + "\n")
        except Exception:
            pass
        self.send_response(204); self.end_headers()
    def log_message(self, *a):
        pass
port = int(sys.argv[1]) if len(sys.argv) > 1 else 8090
http.server.ThreadingHTTPServer(("127.0.0.1", port), H).serve_forever()
