"""앱(index.html)에 쓰인 글자만 남긴 Noto Sans CJK JP 웹폰트(woff2)를 assets/fonts 에 만듭니다.

필요: pip install fonttools brotli, Noto Sans CJK(.ttc) 폰트 (Ubuntu: apt install fonts-noto-cjk fonts-noto-cjk-extra)
실행: python3 tools/subset_fonts.py
"""
import sys, re
from fontTools.ttLib import TTCollection
from fontTools import subset

import os
repo = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONT_DIR = os.environ.get('NOTO_CJK_DIR', '/usr/share/fonts/opentype/noto')
html = open(f'{repo}/index.html', encoding='utf-8').read()
chars = set(html)
# 앱에 쓰인 글자 + 히라가나/가타카나 전체 + 기본 문장부호 (안전 여유분)
chars |= {chr(c) for c in range(0x20, 0x7F)}
chars |= {chr(c) for c in range(0x3000, 0x3040)}   # CJK 문장부호
chars |= {chr(c) for c in range(0x3040, 0x30A0)}   # 히라가나
chars |= {chr(c) for c in range(0x30A0, 0x3100)}   # 가타카나
chars |= {chr(c) for c in range(0xFF01, 0xFF5F)}   # 전각 문자
text = ''.join(sorted(c for c in chars if ord(c) >= 0x20))
hangul = sum(1 for c in text if 0xAC00 <= ord(c) <= 0xD7A3)
kanji = sum(1 for c in text if 0x4E00 <= ord(c) <= 0x9FFF)
print(f'chars={len(text)} hangul={hangul} kanji={kanji}')

for weight, fname in [(400, 'Regular'), (500, 'Medium'), (700, 'Bold'), (900, 'Black')]:
    ttc = TTCollection(f'{FONT_DIR}/NotoSansCJK-{fname}.ttc')
    font = next(f for f in ttc.fonts if f['name'].getDebugName(1).startswith('Noto Sans CJK JP'))
    opts = subset.Options()
    opts.flavor = 'woff2'
    opts.layout_features = ['*']
    opts.name_IDs = ['*']
    opts.notdef_outline = True
    sub = subset.Subsetter(opts)
    sub.populate(text=text)
    sub.subset(font)
    out = f'{repo}/assets/fonts/noto-sans-cjk-jp-{weight}.woff2'
    font.flavor = 'woff2'
    font.save(out)
    import os
    print(out.split('/')[-1], os.path.getsize(out) // 1024, 'KB')
