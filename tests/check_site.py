"""Static integrity checks for the built site. Does not claim rendered visual QA."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1] / "dist"


class Page(HTMLParser):
    def __init__(self, source):
        super().__init__()
        self.ids, self.links, self.errors, self.h1s, self.imgs_no_alt = set(), [], [], 0, []
        self.feed(source)

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if ident := attrs.get("id"):
            if ident in self.ids:
                self.errors.append(f"duplicate id: {ident}")
            self.ids.add(ident)
        if tag == "h1":
            self.h1s += 1
        if tag == "img" and "alt" not in attrs:
            self.imgs_no_alt.append(attrs.get("src", "?"))
        for attr in ("href", "src", "action"):
            if attrs.get(attr):
                self.links.append(attrs[attr])


pages = {p: Page(p.read_text()) for p in ROOT.rglob("*.html")}
errors = []
for path, page in pages.items():
    rel = path.relative_to(ROOT)
    errors.extend(f"{rel}: {e}" for e in page.errors)
    errors.extend(f"{rel}: img without alt -> {s}" for s in page.imgs_no_alt)
    # index.html renders its headline as SVG text on the plate, so it has no <h1>.
    expected_h1 = 0 if rel == Path("index.html") else 1
    if page.h1s != expected_h1:
        errors.append(f"{rel}: expected {expected_h1} h1, found {page.h1s}")
    for link in page.links:
        url = urlsplit(link)
        if url.scheme or url.netloc or link.startswith("#") or link.startswith("mailto:"):
            continue
        target = ROOT / unquote(url.path.lstrip("/")) if url.path.startswith("/") else path.parent / unquote(url.path)
        if url.path.endswith("/") or target.is_dir():
            target = target / "index.html"
        if not target.is_file():
            errors.append(f"{rel}: missing {link}")
        elif url.fragment and target in pages and unquote(url.fragment) not in pages[target].ids:
            errors.append(f"{rel}: missing fragment {link}")

index = (ROOT / "index.html").read_text()
book = (ROOT / "handbook" / "index.html").read_text()
for needle in ("HI, I AM LUKE", "agent evaluation", "my studio", "portfolio", "LUKE"):
    if needle not in index:
        errors.append(f"index.html: missing {needle}")
if 'href="/handbook/"' not in index:
    errors.append("index.html: no entry to /handbook/")
# Right-hand tags: "about me" opens the summary panel, "contacts" opens the email/phone panel.
for tag, panel, label in (("tag t3", "panel", "about me"), ("tag t4", "panelContact", "contacts")):
    if f'class="{tag} pre"' not in index:
        errors.append(f"index.html: missing {label} tag")
    if f'id="{panel}"' not in index:
        errors.append(f"index.html: missing #{panel}")
if "discuss a project" in index:
    errors.append("index.html: old discuss-a-project entry still present")
if "个人总结" not in index:
    errors.append("index.html: about-me panel has no 个人总结")
for contact in ("kk2804417203@163.com", "tel:15535787215"):
    if contact not in index:
        errors.append(f"index.html: contacts panel missing {contact}")
for landmark in ('href="/favicon.svg"', 'href="/assets/img/apple-touch-icon.png"'):
    if landmark not in index:
        errors.append(f"index.html: missing icon link {landmark}")
if (ROOT / "handbook.html").read_text() != book:
    errors.append("/handbook.html and /handbook/index.html differ")
for needle in ("CH. 01", "CH. 05", "我的思考"):
    if needle not in book:
        errors.append(f"handbook: missing {needle}")
# Filler copy was removed on request; keep it out.
for gone in ("这份手册不复述 SOP", "一份还在改的认知", "这份手册会一直改"):
    if gone in book:
        errors.append(f"handbook: leftover filler text {gone}")
diagrams = list((ROOT / "assets/handbook").glob("*.svg"))
if len(diagrams) != 16:
    errors.append(f"assets/handbook: expected 16 diagrams, found {len(diagrams)}")

if errors:
    raise SystemExit("\n".join(errors))
print(f"PASS: {len(pages)} pages, local links, fragments, alt text, unique ids, handbook integrity")
