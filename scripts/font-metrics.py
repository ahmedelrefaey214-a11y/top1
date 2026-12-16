from fontTools.ttLib import TTFont

for name in [
    "public/fonts/tajawal-400-arabic.woff2",
    "public/fonts/tajawal-700-arabic.woff2",
    "public/fonts/tajawal-400-latin.woff2",
]:
    font = TTFont(name)
    h = font["hhea"]
    os2 = font["OS/2"]
    upem = font["head"].unitsPerEm
    print(name)
    print("  upem", upem)
    print("  ascent", h.ascent, "descent", h.descent, "lineGap", h.lineGap)
    print("  os2 typo", os2.sTypoAscender, os2.sTypoDescender, os2.sTypoLineGap)
    print("  win", os2.usWinAscent, os2.usWinDescent)
    # average latin/arabic width proxy: width of space + some glyphs
