"""Lightweight static server with clean page endpoints and /home fallback redirect."""
import http.server
import os
import urllib.parse

PAGE_ROUTES = {
    "/home": "index.html",
    "/shop": "shop.html",
    "/our-story": "about.html",
    "/contact": "contact.html",
    "/product": "product.html",
    "/basket": "checkout.html",
}

ASSET_PREFIXES = ("/css/", "/js/", "/images/", "/data/")
ASSET_FILES = {"/favicon.ico", "/robots.txt", "/sitemap.xml"}


class CleanRouteHandler(http.server.SimpleHTTPRequestHandler):
    def redirect_to_home(self):
        self.send_response(302)
        self.send_header("Location", "/home")
        self.end_headers()

    def do_GET(self):
        parsed = urllib.parse.urlsplit(self.path)
        raw_path = parsed.path
        clean_path = raw_path.rstrip("/") or "/"

        # Valid static assets (CSS, JS, images, JSON data, favicon)
        if raw_path.startswith(ASSET_PREFIXES) or raw_path in ASSET_FILES:
            fs_path = raw_path.lstrip("/")
            if os.path.isfile(fs_path):
                return super().do_GET()
            return self.redirect_to_home()

        # Valid clean page routes
        if clean_path in PAGE_ROUTES:
            target = "/" + PAGE_ROUTES[clean_path]
            if parsed.query:
                target += "?" + parsed.query
            self.path = target
            return super().do_GET()

        # Any other path (/, /index.html, /unknown, /shop/foo, etc.) redirects to /home
        return self.redirect_to_home()


if __name__ == "__main__":
    port = 8080
    server = http.server.ThreadingHTTPServer(("", port), CleanRouteHandler)
    print(f"Serving Uday Masale at http://localhost:{port}/home")
    server.serve_forever()
