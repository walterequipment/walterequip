"""Run python tools/set-us-sales.py 13802776610 before deploying a new US number."""
import re
import sys
from pathlib import Path

number = re.sub(r'[+ ()-]', '', sys.argv[1])
if not re.fullmatch(r'1[2-9]\d{2}[2-9]\d{6}', number):
    sys.exit('Expected US number with country code 1')
formatted = f'+1 ({number[1:4]}) {number[4:7]}-{number[7:]}'
for page in Path(__file__).resolve().parents[1].glob('*.html'):
    source = page.read_text(encoding='utf8')
    def replace(match):
        link = match.group()
        link = re.sub(r'(?<=wa.me/)1\d{10}|(?<=tel:\+)1\d{10}', number, link)
        return re.sub(r'\+1 \(\d{3}\) \d{3}-\d{4}', formatted, link)
    result = re.sub(r'<a data-us-sales\b[^>]*>.*?</a>', replace, source)
    if result != source:
        page.write_text(result, encoding='utf8')
