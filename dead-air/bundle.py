"""Bundle Mittens Is Watching as one offline HTML file using the Python standard library."""
from base64 import b64encode
from pathlib import Path


ROOT = Path(__file__).resolve().parent


def build():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    for portrait in ("assets/interruption.webp", "assets/crooked-smile.webp",
                     "assets/behind-glass.webp", "assets/bared-teeth.webp",
                     "assets/last-heart.webp", "assets/second-jaw.webp",
                     "assets/levy.webp", "assets/off-air.webp",
                     "assets/kitten.webp", "assets/doubles.webp", "assets/rescue.webp"):
        image = b64encode((ROOT / portrait).read_bytes()).decode("ascii")
        html = html.replace(portrait, "data:image/webp;base64," + image)
    styles = (ROOT / "style.css").read_text(encoding="utf-8")
    for font in ("jersey10", "vt323"):
        filename = f"assets/{font}.ttf"
        content = b64encode((ROOT / filename).read_bytes()).decode("ascii")
        styles = styles.replace(filename, "data:font/ttf;base64," + content)

    html = html.replace('<link rel="stylesheet" href="style.css">', f"<style>{styles}</style>")
    scripts = []
    for filename in ("vendor/chess-1.4.0.js", "art.js", "tapes.js", "signal.js", "score.js", "mittens-client.js", "pairing.js", "cameo.js", "game.js"):
        html = html.replace(f'  <script defer src="{filename}"></script>\n', "")
        script = (ROOT / filename).read_text(encoding="utf-8")
        scripts.append(f"<script>{script}</script>")
    for license_path in ("vendor/chess-LICENSE.txt", "assets/jersey10-OFL.txt",
                         "assets/vt323-OFL.txt", "../LICENSE"):
        license_text = (ROOT / license_path).read_text(encoding="utf-8")
        scripts.append(f"<!-- {license_path}\n{license_text} -->")
    output = ROOT / "downloads" / "Mittens.html"
    output.parent.mkdir(exist_ok=True)
    output.write_text(html.replace("</body>", "\n".join(scripts) + "\n</body>"), encoding="utf-8")
    print(output)


if __name__ == "__main__":
    build()
