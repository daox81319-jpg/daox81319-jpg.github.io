"""Static integrity checks; this does not claim rendered visual QA."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]


class Page(HTMLParser):
    def __init__(self, source):
        super().__init__()
        self.ids = set()
        self.links = []
        self.errors = []
        self.h1s = 0
        self.feed(source)

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if identifier := attrs.get("id"):
            if identifier in self.ids:
                self.errors.append(f"Duplicate id: {identifier}")
            self.ids.add(identifier)
        if tag == "h1":
            self.h1s += 1
        if tag == "img" and "alt" not in attrs:
            self.errors.append("Image without alternative text")
        for attr in ("href", "src"):
            if attrs.get(attr):
                self.links.append(attrs[attr])


pages = {path: Page(path.read_text()) for path in ROOT.rglob("*.html")}
errors = []
homepage = (ROOT / "index.html").read_text()
for section in ("capabilities", "projects", "experience"):
    if f'id="{section}"' not in homepage:
        errors.append(f"index.html: missing required section {section}")
if "data-question" in homepage or "decision-options" in homepage:
    errors.append("index.html: removed interview/decision UI is still present")
if 'class="project reveal"' in homepage or "visual-orbit" in homepage or "scan-line" in homepage:
    errors.append("index.html: project cards must remain static and unobscured")
for required_copy in ("降低万 Case 成本", "AI 工具提效", "评测底座", "核心成果"):
    if required_copy not in homepage:
        errors.append(f"index.html: incomplete work experience, missing {required_copy}")
for path, page in pages.items():
    errors.extend(f"{path.relative_to(ROOT)}: {item}" for item in page.errors)
    if page.h1s != 1:
        errors.append(f"{path.name}: expected one main heading, found {page.h1s}")
    for link in page.links:
        url = urlsplit(link)
        if url.scheme or url.netloc:
            continue
        target = (ROOT / unquote(url.path.lstrip("/"))) if url.path.startswith("/") else (path.parent / unquote(url.path)) if url.path else path
        target = target.resolve()
        if target.is_dir():
            target /= "index.html"
        if not target.is_file():
            errors.append(f"{path.name}: missing {link}")
        elif url.fragment and target in pages and unquote(url.fragment) not in pages[target].ids:
            errors.append(f"{path.name}: missing fragment {link}")
if errors:
    raise SystemExit("\n".join(errors))
print(f"PASS: {len(pages)} pages, local links, fragment anchors, image alt text and unique IDs")
