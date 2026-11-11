#!/usr/bin/env python3
"""POST /api/chat — 318 站点的网页 AI 客服代理（标准库，无依赖）。

浏览器 → 这个代理 → AstrBot Open API（SSE 流式）。
存在的理由：AstrBot 的 API Key 必须留在服务端，绝不能出现在网页源码里。

    ASTRBOT_URL   http://127.0.0.1:6185
    ASTRBOT_KEY   从文件读（ASTRBOT_KEY_FILE=/home/ubuntu/318-key.txt）
    ASTRBOT_CONFIG_ID  318 专属配置档（人格 + DeepSeek）
    BIND          127.0.0.1
    PORT          8098
    PER_HOUR      每 IP 每小时条数
    PER_DAY       全站每日上限
"""
import json
import os
import re
import threading
import time
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

BIND = os.environ.get("BIND", "127.0.0.1")
PORT = int(os.environ.get("PORT", "8098"))
UPSTREAM = os.environ.get("ASTRBOT_URL", "http://127.0.0.1:6185").rstrip("/")
CONFIG_ID = os.environ.get("ASTRBOT_CONFIG_ID", "")
USERNAME = os.environ.get("ASTRBOT_USERNAME", "web-318")
KEY_FILE = os.environ.get("ASTRBOT_KEY_FILE", "/home/ubuntu/318-key.txt")
PER_HOUR = int(os.environ.get("PER_HOUR", "12"))
PER_DAY = int(os.environ.get("PER_DAY", "300"))
MAX_CHARS = int(os.environ.get("MAX_CHARS", "600"))
TIMEOUT = int(os.environ.get("TIMEOUT", "90"))

SESSION_RE = re.compile(r"^[a-zA-Z0-9-]{8,64}$")
LOCK = threading.Lock()
HITS = {}          # ip -> [timestamps]
DAY_HITS = [0, 0]  # [count, day-of-year]


def read_key():
    try:
        with open(KEY_FILE, encoding="utf-8") as fh:
            return fh.read().strip()
    except OSError:
        return os.environ.get("ASTRBOT_KEY", "")


KEY = read_key()


def allowed(ip):
    now = time.time()
    with LOCK:
        day = time.localtime(now).tm_yday
        if DAY_HITS[1] != day:
            DAY_HITS[0], DAY_HITS[1] = 0, day
        if DAY_HITS[0] >= PER_DAY:
            return False, "今天的咨询量太大了，请直接用 WhatsApp 或微信联系前台。"
        recent = [t for t in HITS.get(ip, []) if now - t < 3600]
        if len(recent) >= PER_HOUR:
            HITS[ip] = recent
            return False, "消息有点密集，休息一下再来，或者直接点 WhatsApp。"
        recent.append(now)
        HITS[ip] = recent
        DAY_HITS[0] += 1
        return True, ""


def upstream_reply(session_id, message):
    """把 AstrBot 的 SSE 流逐块吐出来。"""
    payload = {
        "username": USERNAME,
        "session_id": session_id,
        "message": message,
    }
    if CONFIG_ID:
        payload["config_id"] = CONFIG_ID
    req = urllib.request.Request(
        f"{UPSTREAM}/api/v1/chat",
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {KEY}",
            "Content-Type": "application/json",
            "Accept": "text/event-stream",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=TIMEOUT) as resp:
        for raw in resp:
            line = raw.decode("utf-8", "replace").strip()
            if not line.startswith("data:"):
                continue
            body = line[5:].strip()
            if not body:
                continue
            try:
                event = json.loads(body)
            except json.JSONDecodeError:
                continue
            if event.get("type") == "plain" and isinstance(event.get("data"), str):
                yield event["data"]


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, *args):  # 不把访客消息写进日志
        return

    def _json(self, code, obj):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path.split("?")[0] == "/api/health":
            self._json(200, {"ok": bool(KEY), "config": bool(CONFIG_ID)})
            return
        self._json(404, {"error": "not found"})

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Allow", "POST, OPTIONS")
        self.send_header("Content-Length", "0")
        self.end_headers()

    def do_POST(self):
        if self.path.split("?")[0] != "/api/chat":
            self._json(404, {"error": "not found"})
            return
        if not KEY:
            self._json(503, {"error": "assistant unavailable"})
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if length <= 0 or length > 8192:
                raise ValueError("bad length")
            body = json.loads(self.rfile.read(length).decode("utf-8"))
        except (ValueError, json.JSONDecodeError):
            self._json(400, {"error": "bad request"})
            return

        message = (body.get("message") or "").strip()
        session_id = (body.get("session_id") or "").strip()
        if not message or not SESSION_RE.match(session_id) or len(message) > MAX_CHARS:
            self._json(400, {"error": "bad request"})
            return

        ip = self.headers.get("X-Forwarded-For", self.client_address[0]).split(",")[0].strip()
        ok, reason = allowed(ip)
        if not ok:
            self._json(429, {"error": reason})
            return

        self.send_response(200)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Accel-Buffering", "no")
        self.send_header("Transfer-Encoding", "chunked")
        self.end_headers()

        def write(chunk):
            data = chunk.encode("utf-8")
            self.wfile.write(b"%x\r\n%s\r\n" % (len(data), data))
            self.wfile.flush()

        sent = False
        try:
            for piece in upstream_reply(session_id, message):
                # AstrBot 的原始报错不能透给访客
                if not sent and ("LLM 响应错误" in piece or "All available chat models" in piece):
                    break
                sent = True
                write(piece)
        except urllib.error.HTTPError as exc:
            if not sent:
                write(
                    "客服暂时不可用，请点 WhatsApp 或微信找前台。"
                    if exc.code >= 500
                    else "这条我接不住，请直接点 WhatsApp 找前台。"
                )
                sent = True
        except Exception:
            if not sent:
                write("网络不太稳定，请重试一次，或者直接点 WhatsApp 找前台。")
                sent = True
        if not sent:
            write("我这边没接到回复，请再问一次，或点 WhatsApp 找真人。")
        self.wfile.write(b"0\r\n\r\n")
        self.wfile.flush()


if __name__ == "__main__":
    ThreadingHTTPServer((BIND, PORT), Handler).serve_forever()
