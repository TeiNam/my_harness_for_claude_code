---
name: pdf
description: Generate, fill, merge, split, and extract from PDF files programmatically. Use when the user wants to create a PDF report/invoice/certificate, fill a PDF form, merge or split PDFs, extract text or tables, or convert to/from PDF. Covers which tool fits the job, HTML→PDF, and Korean text that comes out as boxes or question marks.
origin: harness
workloads: [core]
---

# PDF

| Job | Tool |
|---|---|
| Report, invoice, anything with a layout | HTML/CSS, printed with Playwright |
| Merge, split, rotate, read text, fill a form | `pypdf` |
| Exact coordinates — labels, certificates, tickets | `reportlab` |
| Tables out of a PDF | `pdfplumber` |
| Scanned pages (`extract_text()` returns nothing) | `ocrmypdf -l kor+eng in.pdf out.pdf` first |

One-off scripts: `uv run --no-project --with pypdf python …`. Keep the original file and write to a new name.

## HTML → PDF

```python
# uv run --no-project --with playwright python to_pdf.py report.html report.pdf
# first time: uv run --no-project --with playwright playwright install chromium
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

src, out = sys.argv[1:3]
with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page()
    page.goto(Path(src).resolve().as_uri())
    page.evaluate("document.fonts.ready")
    page.pdf(path=out, prefer_css_page_size=True, print_background=True)
    browser.close()
```

- Paper size comes from CSS: `@page { size: A4; margin: 20mm }`. Without `prefer_css_page_size` it is ignored; without `print_background` colors disappear.
- Long tables: `thead { display: table-header-group }` repeats the header row, `tr { break-inside: avoid }` keeps rows whole.
- Load the font the document names (`@font-face` or a CDN stylesheet). A font that is only installed on this machine changes the layout elsewhere.
- Korean: Pretendard, `word-break: keep-all`.

## Korean text

**reportlab** — the built-in fonts print boxes for Hangul. Register a TrueType file:

```python
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

pdfmetrics.registerFont(TTFont("KR", "Pretendard-Regular.ttf"))   # .ttf only
canvas.setFont("KR", 12)
```

`.otf` files and `AppleSDGothicNeo.ttc` fail with "postscript outlines are not supported". On macOS `/System/Library/Fonts/Supplemental/AppleGothic.ttf` works.

**pypdf forms** — with `auto_regenerate=False`, Korean values show as `???` in Chrome although the field value is right:

```python
writer = PdfWriter()
writer.append(PdfReader("form.pdf"))
writer.update_page_form_field_values(writer.pages[0], {"full_name": "홍길동"}, auto_regenerate=True)
writer.write("filled.pdf")
```

`auto_regenerate=True` lets the viewer redraw the field. For print, or when every viewer must match, draw the text over the field's `/Rect` with reportlab and remove the widget. Field names are internal — list them with `reader.get_fields()`.

## Check the result by looking at it

Text extraction does not show clipped text, overlaps, or wrong glyphs. Render pages to images and open them before delivering:

```python
# uv run --no-project --with pypdfium2 --with pillow python -c …
import pypdfium2
pdf = pypdfium2.PdfDocument("report.pdf")
for i, page in enumerate(pdf):
    page.render(scale=1.5).to_pil().save(f"page-{i + 1}.png")
```

Slides: `ppt-authoring` or `frontend-slides`.
