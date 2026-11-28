#!/usr/bin/env python3
"""سرور توسعه مقاوم برای داشبورد — نسخه ضدگلوله

امنیت:
- directory listing غیرفعال (403)
- هدرهای امنیتی: nosniff، X-Frame-Options DENY، Referrer-Policy، Permissions-Policy
- bind فقط روی 127.0.0.1
پایداری:
- لاگ در server.log (نه stderr — تا pipe بسته، پروسه را نکشد)
- هر استثنای درخواست جداگانه بلعیده می‌شود؛ حلقه بیرونی serve را دوباره بالا می‌آورد
اجرا:  python server.py [پورت]   (پیش‌فرض 8081)
"""
import http.server
import socketserver
import sys
import time
import os
import traceback

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8081
LOG_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "server.log")


def log(msg):
    try:
        with open(LOG_PATH, "a", encoding="utf-8") as f:
            f.write(time.strftime("[%H:%M:%S] ") + msg + "\n")
    except Exception:
        pass


class HardenedHandler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".js": "text/javascript",
        ".mjs": "text/javascript",
        ".json": "application/json",
        ".md": "text/plain; charset=utf-8",
        ".webmanifest": "application/manifest+json",
    }

    def list_directory(self, path):
        self.send_error(403, "Directory listing disabled")
        return None

    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
        super().end_headers()

    def log_message(self, fmt, *args):
        log(fmt % args)

    def handle_one_request(self):
        try:
            super().handle_one_request()
        except Exception as e:  # هیچ درخواستی نباید سرور را بیندازد
            log(f"HANDLER ERROR: {e}")

    def handle_error(self, request, client_address):
        exc = traceback.format_exc().splitlines()[-1] if traceback.format_exc() else ""
        log(f"CONNECTION ERROR ({client_address}): {exc}")


class ThreadedTCPServer(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True


def serve_once():
    with ThreadedTCPServer(("127.0.0.1", PORT), HardenedHandler) as httpd:
        log(f"SERVER UP on {PORT}")
        httpd.serve_forever(poll_interval=0.5)


def main():
    log("=" * 40)
    log(f"STARTING on port {PORT}")
    while True:  # حلقه بازراه‌اندازی — سرور هرگز نمی‌میرد
        try:
            serve_once()
        except Exception as e:
            log(f"SERVER CRASH: {e}")
            log(traceback.format_exc())
            time.sleep(2)


if __name__ == "__main__":
    main()
