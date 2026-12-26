"""Pack the existing Vite build into one HTML file for opening from disk."""
import base64
import re
import sys
from pathlib import Path

project = Path(__file__).resolve().parents[1]
dist = project / "dist"


def data_url(path, media_type):
    payload = base64.b64encode((dist / path.lstrip("/")).read_bytes()).decode("ascii")
    return f"data:{media_type};base64,{payload}"


def inline_font(match):
    path = match[1]
    extension = Path(path).suffix.lstrip(".")
    return f'url("{data_url(path, f"font/{extension}")}")'


def inline_styles(match):
    styles = (dist / match[1].lstrip("/")).read_text()
    styles = re.sub(r"url\((/assets/[^)]+)\)", inline_font, styles)
    return f"<style>{styles}</style>"


mark = data_url("mark.svg", "image/svg+xml")


def inline_module(match):
    module = (dist / match[1].lstrip("/")).read_text()
    asset_types = {
        "/hull.bin": "application/octet-stream",
        "/finishes.bin": "application/octet-stream",
        "/light.png": "image/png",
        "/probes.png": "image/png",
        "/manifest.json": "application/json",
    }
    for path, media_type in asset_types.items():
        quoted = f'"{path}"'
        if quoted not in module:
            raise ValueError(f"{path} is missing from the built application")
        module = module.replace(quoted, f'"{data_url(path, media_type)}"')
    module = module.replace('"/mark.svg"', f'"{mark}"')
    module = re.sub(r"</script", lambda m: "<\\/" + m[0][2:], module, flags=re.I)
    return f'<script type="module">\n{module}\n</script>'


html = (dist / "index.html").read_text()
html, styles_found = re.subn(r'<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>', inline_styles, html)
html, modules_found = re.subn(r'<script type="module"[^>]*src="([^"]+)"[^>]*></script>', inline_module, html)
if styles_found != 1 or modules_found != 1:
    raise ValueError("Expected one CSS file and one JavaScript module in the build")
html = html.replace('"/mark.svg"', f'"{mark}"')
licenses = "\n\n".join(p.read_text() for p in sorted((project / "licenses").glob("*.txt")))
html += "\n<!-- Third-party licenses\n" + licenses.replace("--", "—") + "\n-->\n"
output = Path(sys.argv[1]) if len(sys.argv) > 1 else project / "rocinante.html"
output.write_text(html, encoding="utf-8")
print(f"{output} ({output.stat().st_size:,} bytes)")
