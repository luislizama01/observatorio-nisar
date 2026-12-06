"""Validate relative page links and anchors including case-sensitive asset paths."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote

root = Path(__file__).resolve().parents[1] / 'dist'
class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids, self.links = set(), []
    def handle_starttag(self, name, attrs):
        attrs = dict(attrs)
        if 'id' in attrs:
            assert attrs['id'] not in self.ids, attrs['id']
            self.ids.add(attrs['id'])
        self.links.extend(attrs[key] for key in ('href','src') if key in attrs)
pages = {}
for path in root.glob('*.html'):
    pages[path] = page = Page()
    page.feed(path.read_text())
for path, page in pages.items():
    for link in page.links:
        url = urlsplit(link)
        if url.scheme or url.netloc: continue
        dest = (path.parent/unquote(url.path)).resolve() if url.path else path
        assert dest.is_file() and dest.is_relative_to(root), (path,link)
        if url.fragment and dest in pages:
            assert unquote(url.fragment) in pages[dest].ids, (path,link)
print(f'{len(pages)} páginas con rutas y anclas verificadas')
