"""Live AI redraw for stop 5, on this computer only.

Runs the two open-source models here and serves the site, so that stop 5 can describe and
redraw whatever photo is loaded. The photo goes from the browser to this program on the
same machine and nowhere else.

    pip install -r scripts/requirements-ai.txt
    npm run build
    python scripts/ai-server.py

Then open http://127.0.0.1:8765 in a browser on this computer.

Safety:
  - It listens on 127.0.0.1 only, so other devices on the network cannot reach it.
  - It only answers pages opened from this computer, not other websites.
  - Nothing is saved to disk. Each picture is held in memory for one round.
"""

import argparse
import base64
import io
import json
import mimetypes
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

from PIL import Image, ImageOps

from ai_models import DESCRIBER, DRAWER, Models, working_size

SITE = Path(__file__).resolve().parent.parent / "dist"
MAX_BODY = 12 * 1024 * 1024
LOCAL_HOSTS = {"127.0.0.1", "localhost"}

parser = argparse.ArgumentParser(description=__doc__.split("\n")[0])
parser.add_argument("--port", type=int, default=8765)
parser.add_argument("--steps", type=int, default=2, help="drawing steps; more is slower and a little cleaner")
args = parser.parse_args()

print("Loading the models. The first run downloads a few GB.", flush=True)
models = Models(steps=args.steps)
one_at_a_time = threading.Lock()

# The first use of each model is slow, so do one small practice round before anyone is waiting.
print("Warming up.", flush=True)
models.draw(models.describe(Image.new("RGB", (384, 384), "gray")), 512, 512, seed=0)


def is_local(origin: str | None) -> bool:
    """True for a page opened from this computer. Requests with no Origin come from the page we serve."""
    if not origin:
        return True
    return urlparse(origin).hostname in LOCAL_HOSTS


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *_):  # keep the terminal quiet; rounds are printed below
        pass

    def send_json(self, status: int, payload: dict):
        body = json.dumps(payload).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        origin = self.headers.get("Origin")
        if origin and is_local(origin):
            self.send_header("Access-Control-Allow-Origin", origin)
            self.send_header("Vary", "Origin")
        self.end_headers()
        self.wfile.write(body)

    def refuse_strangers(self) -> bool:
        host = (self.headers.get("Host") or "").rsplit(":", 1)[0]
        if host not in LOCAL_HOSTS or not is_local(self.headers.get("Origin")):
            self.send_json(403, {"error": "This program only answers pages opened on this computer."})
            return True
        return False

    def do_OPTIONS(self):
        if self.refuse_strangers():
            return
        self.send_response(204)
        origin = self.headers.get("Origin")
        if origin:
            self.send_header("Access-Control-Allow-Origin", origin)
            self.send_header("Access-Control-Allow-Methods", "POST, GET")
            self.send_header("Access-Control-Allow-Headers", "Content-Type")
            self.send_header("Vary", "Origin")
        self.end_headers()

    def do_GET(self):
        if self.refuse_strangers():
            return
        path = urlparse(self.path).path
        if path == "/live/health":
            return self.send_json(200, {"ok": True, "describe": DESCRIBER, "draw": DRAWER, "device": models.device})

        file = (SITE / path.lstrip("/")).resolve()
        if file.is_dir():
            file = file / "index.html"
        if SITE.resolve() not in file.parents or not file.is_file():
            if not SITE.is_dir():
                return self.send_json(404, {"error": "The site has not been built yet. Run: npm run build"})
            return self.send_json(404, {"error": "Not found"})
        body = file.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", mimetypes.guess_type(file.name)[0] or "application/octet-stream")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        if self.refuse_strangers():
            return
        if urlparse(self.path).path != "/live/round":
            return self.send_json(404, {"error": "Not found"})
        length = int(self.headers.get("Content-Length") or 0)
        if length <= 0 or length > MAX_BODY:
            return self.send_json(413, {"error": "That picture is too large to send."})
        try:
            request = json.loads(self.rfile.read(length))
            data = request["image"].split(",", 1)[-1]
            image = ImageOps.exif_transpose(Image.open(io.BytesIO(base64.b64decode(data)))).convert("RGB")
            seed = int(request.get("seed", 1))
        except Exception:
            return self.send_json(400, {"error": "That could not be read as a picture."})

        began = time.time()
        with one_at_a_time:
            width, height = working_size(image)
            words = models.describe(image)
            drawn = models.draw(words, width, height, seed)
        out = io.BytesIO()
        drawn.save(out, format="JPEG", quality=88)
        print(f"round ({time.time() - began:.0f}s): {words}", flush=True)
        self.send_json(200, {"words": words, "image": "data:image/jpeg;base64," + base64.b64encode(out.getvalue()).decode()})


server = ThreadingHTTPServer(("127.0.0.1", args.port), Handler)
print(f"\nReady. Open http://127.0.0.1:{args.port} in a browser on this computer. Press Ctrl+C to stop.", flush=True)
try:
    server.serve_forever()
except KeyboardInterrupt:
    print("\nStopped.")
