#!/usr/bin/env python3
"""سرور توسعه امن برای داشبورد — جایگزین python -m http.server

بهبودهای امنیتی نسبت به http.server پیش‌فرض:
- فهرست‌کردن پوشه‌ها (directory listing) غیرفعال
- هدرهای امنیتی: nosniff، X-Frame-Options، Referrer-Policy، Permissions-Policy
- اجرا فقط روی 127.0.0.1 (نه شبکه)
اجرا:  python server.py [پورت]   (پیش‌فرض 8081)
"""
import http.server
import socketserver
import sys

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8081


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

    def log_message(self, fmt, *args):  # لاگ کوتاه‌تر
        sys.stderr.write("[server] %s\n" % (fmt % args))


class ThreadedTCPServer(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True


if __name__ == "__main__":
    with ThreadedTCPServer(("127.0.0.1", PORT), HardenedHandler) as httpd:
        print(f"✅ داشبورد: http://127.0.0.1:{PORT}/  (Ctrl+C برای توقف)")
        httpd.serve_forever()
