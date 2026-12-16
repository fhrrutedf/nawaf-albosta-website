#!/usr/bin/env python3
"""Generate article cover PNGs (1200x630) in the site identity.

Style matches assets/article-cover-ai-team-training.png: near-black ground,
red bar, soft-pink kicker, Cairo headline (white + red line), Almarai
subtitle, footer signature. Text is the article's own title — no stock
imagery, no claims.

Why lib/article-covers.js exists: the GitHub connector used to publish this
repo only transports UTF-8 text, so binary PNGs cannot be pushed through it.
The PNGs are therefore also stored base64-encoded in lib/article-covers.js
and build-content.js materialises them into dist/assets/ at build time.
The PNG files written to assets/ here are the same bytes for local use.

Fonts: Cairo (variable) + Almarai, the site fonts. Point CAIRO_FONT /
ALMARAI_FONT at TTF files if they are not in the default locations.
Requires Pillow built with libraqm for correct Arabic shaping.
"""
import base64
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFont, features

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
W, H = 1200, 630
BG = (17, 17, 19)          # near-black, matches existing cover
RED = (227, 30, 36)        # --red #E31E24
PINK = (242, 160, 165)     # soft pink kicker on black
WHITE = (255, 255, 255)
SOFT = (232, 232, 234)
GREY = (165, 165, 170)
RIGHT = W - 72             # RTL text anchor (right edge)

# slug -> (kicker, headline white line, headline red line, subtitle)
COVERS = {
    'ai-automation-where-to-start': (
        'أتمتة الأعمال بالذكاء الاصطناعي',
        'كيف تختار أول عملية',
        'دون إهدار الميزانية؟',
        'عملية واحدة متكررة، واضحة المدخلات، قابلة للتحقق',
    ),
    'ai-lesson-plan': (
        'للمعلمين · تحضير الدروس',
        'كيف تكتب برومبت',
        'يعطيك خطة درس واضحة؟',
        'مثال عملي من تحديد الهدف إلى النشاط والتقييم',
    ),
    'ai-lesson-prep-workflow': (
        'للمعلمين · التحضير اليومي',
        'كيف تختصر ساعتين',
        'من تحضيرك اليومي؟',
        'نظام يجعل المسودة الأولى جاهزة قبل أن تجلس',
    ),
    'ai-printable-exams': (
        'للمعلمين · التقييم',
        'اختبار جاهز للطباعة',
        'في عشر دقائق',
        'العدد، النوع، المستوى، ومفتاح إجابة منفصل',
    ),
    'ai-teacher-common-mistakes': (
        'أخطاء البداية مع الذكاء الاصطناعي',
        'خمسة أخطاء يقع فيها',
        'المبتدئ — وكيف تتجنبها',
        'اعتماد أعمى، طلب غامض، وبيانات حساسة',
    ),
    'ai-lesson-slides': (
        'للمعلمين · العروض التقديمية',
        'من نص الدرس',
        'إلى عرض تقديمي',
        'هيكل أولاً، تصميم لاحقاً',
    ),
}


def font_path(env, candidates):
    if os.environ.get(env):
        return os.environ[env]
    for c in candidates:
        p = os.path.expanduser(c)
        if os.path.exists(p):
            return p
    sys.exit(f'Font not found ({env}); set {env} to a TTF path. Tried: {candidates}')


def load(path, size, variation=None):
    f = ImageFont.truetype(path, size)
    if variation:
        try:
            f.set_variation_by_name(variation)
        except Exception:
            pass
    return f


def fit(draw, path, text, max_width, start, variation=None):
    size = start
    while size > 30:
        f = load(path, size, variation)
        if draw.textlength(text, font=f, direction='rtl') <= max_width:
            return f
        size -= 4
    return load(path, size, variation)


def render(slug, kicker, line1, line2, subtitle, cairo, almarai, almarai_bold):
    img = Image.new('RGB', (W, H), BG)
    d = ImageDraw.Draw(img)
    # subtle red side accent (left edge) + top bar above kicker
    d.rectangle([0, 0, 10, H], fill=RED)
    d.rounded_rectangle([RIGHT - 92, 64, RIGHT, 76], radius=6, fill=RED)
    d.text((RIGHT, 96), kicker, font=load(almarai_bold, 30), fill=PINK,
           anchor='ra', direction='rtl', language='ar')
    max_w = W - 170
    f1 = fit(d, cairo, line1, max_w, 88, 'ExtraBold')
    f2 = fit(d, cairo, line2, max_w, 88, 'ExtraBold')
    size = min(f1.size, f2.size)
    f1 = load(cairo, size, 'ExtraBold')
    f2 = load(cairo, size, 'ExtraBold')
    d.text((RIGHT, 168), line1, font=f1, fill=WHITE, anchor='ra',
           direction='rtl', language='ar')
    d.text((RIGHT, 168 + int(size * 1.32)), line2, font=f2, fill=RED,
           anchor='ra', direction='rtl', language='ar')
    sub_y = 168 + int(size * 2.64) + 34
    d.text((RIGHT, sub_y), subtitle,
           font=fit(d, almarai, subtitle, max_w, 34), fill=SOFT,
           anchor='ra', direction='rtl', language='ar')
    d.text((RIGHT, H - 62), 'manasadigital.com · نواف البوسطة',
           font=load(almarai, 26), fill=GREY, anchor='ra',
           direction='rtl', language='ar')
    out = os.path.join(ROOT, 'assets', f'article-cover-{slug}.png')
    img.save(out, 'PNG', optimize=True)
    return out


def main():
    if not features.check('raqm'):
        sys.exit('Pillow without libraqm cannot shape Arabic correctly.')
    cairo = font_path('CAIRO_FONT', [
        '~/workspace/html-anime/films/claude-edits-videos/fonts/Cairo.ttf',
        '~/.local/share/fonts/Cairo.ttf'])
    almarai = font_path('ALMARAI_FONT', [
        '~/workspace/html-anime/films/claude-edits-videos/fonts/Almarai-Regular.ttf'])
    almarai_bold = font_path('ALMARAI_BOLD_FONT', [
        '~/workspace/html-anime/films/claude-edits-videos/fonts/Almarai-Bold.ttf'])
    encoded = {}
    for slug, parts in COVERS.items():
        path = render(slug, *parts, cairo, almarai, almarai_bold)
        data = open(path, 'rb').read()
        encoded[f'article-cover-{slug}.png'] = base64.b64encode(data).decode()
        print(path, len(data), 'bytes')
    js = (
        "'use strict';\n"
        "/* Article cover PNGs (1200x630), base64-encoded.\n"
        "   Generated by scripts/generate-article-covers.py — do not edit by hand.\n"
        "   Stored as text because the publishing connector transports UTF-8 only;\n"
        "   build-content.js decodes these into dist/assets/ at build time. */\n"
        f"module.exports = {json.dumps(encoded, indent=1)};\n"
    )
    target = os.path.join(ROOT, 'lib', 'article-covers.js')
    with open(target, 'w', encoding='utf8') as fh:
        fh.write(js)
    print(target, len(js), 'bytes')


if __name__ == '__main__':
    main()
