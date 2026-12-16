from pathlib import Path
import re

root = Path('.stitch/admin-redesign/departments-11-redesigned')
for path in sorted(root.glob('*.html')):
    text = path.read_text(encoding='utf-8')
    titles = re.findall(r'<(h1|h2|h3)[^>]*>(.*?)</\1>', text, re.I | re.S)
    clean = [(tag, re.sub(r'<[^>]+>', '', body).strip()[:90]) for tag, body in titles][:10]
    classes = sorted(set(re.findall(r'class="([^"]+)"', text)))
    interesting = [
        cls for cls in classes
        if any(token in cls for token in ('panel', 'kpi', 'hero', 'tab', 'grid', 'card', 'pill', 'table', 'crumb'))
    ][:30]
    print('====', path.name, path.stat().st_size)
    print(' titles:', clean)
    print(' classes:', interesting)
