#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif (1100x640) com PIL.
Índigo vidro: índice lateral, páginas com selos e links quebrados.
Números reais da demo (lidos de `./bin/ara248 demo`)."""
import json, os, subprocess
from PIL import Image, ImageDraw, ImageFont
RAIZ = os.path.join(os.path.dirname(__file__), ".."); L, A = 1100, 640

def fonte(t, b=False):
    nome = "DejaVuSans-Bold.ttf" if b else "DejaVuSans.ttf"
    for pasta in ("/usr/share/fonts/truetype/dejavu/", "/usr/share/fonts/"):
        if os.path.exists(pasta + nome):
            return ImageFont.truetype(pasta + nome, t)
    return ImageFont.load_default()

def demo():
    saida = subprocess.run([os.path.join(RAIZ, "bin", "ara248"), "demo"],
                           capture_output=True, text=True, check=True)
    return json.loads(saida.stdout)

def cena(d, pulso):
    img = Image.new("RGB", (L, A), (18, 16, 42)); dr = ImageDraw.Draw(img, "RGBA")
    dr.ellipse([720, -300, 1300, 260], fill=(49, 46, 129, 150))
    dr.text((40, 28), "ARA 248 · Wikis Colaborativas", font=fonte(33, True),
            fill=(224, 231, 255))
    dr.text((42, 72), "páginas · revisões · links quebrados — 127.0.0.1:2480",
            font=fonte(17), fill=(165, 180, 252))
    # índice lateral
    dr.rounded_rectangle([40, 112, 340, 604], 24, fill=(165, 180, 252, 22),
                         outline=(129, 140, 248, 90))
    dr.text((66, 132), "SAÚDE DA WIKI", font=fonte(15, True),
            fill=(165, 180, 252))
    dr.text((62, 154), str(d["saude"]), font=fonte(88, True),
            fill=(129, 140, 248))
    dr.text((66, 256), f"{d['totalPaginas']} páginas · "
            f"{d['totalRevisoes']} revisões", font=fonte(16),
            fill=(199, 210, 254))
    dr.text((66, 292), "Categorias", font=fonte(19, True),
            fill=(255, 255, 255))
    y = 326
    for c in d["categorias"]:
        dr.rounded_rectangle([66, y, 314, y + 38], 19,
                             fill=(79, 70, 229) if y == 326 else (129, 140, 248, 36))
        dr.text((86, y + 8), c["nome"], font=fonte(16, True),
                fill=(255, 255, 255))
        dr.text((282, y + 8), str(c["paginas"]), font=fonte(16, True),
                fill=(224, 231, 255)); y += 50
    dr.text((66, y + 8), "Quem revisa", font=fonte(19, True),
            fill=(255, 255, 255)); y += 44
    for a in d["autores"]:
        dr.text((66, y), a["nome"], font=fonte(16), fill=(224, 231, 255))
        dr.text((252, y), f"{a['revisoes']} rev.", font=fonte(15, True),
                fill=(165, 180, 252)); y += 30
    # páginas
    y = 112
    for p in d["paginas"][:4]:
        alerta = p["orfa"] or p["desatualizada"] or p["linksQuebrados"]
        dr.rounded_rectangle([364, y, 1060, y + 112], 20,
                             fill=(255, 255, 255, 14),
                             outline=(255, 255, 255, 40))
        dr.rounded_rectangle([364, y, 372, y + 112], 4,
                             fill=(248, 113, 113) if alerta else (129, 140, 248))
        dr.text((392, y + 14), p["titulo"][:38], font=fonte(21, True),
                fill=(255, 255, 255))
        selo = ("ÓRFÃ" if p["orfa"] else
                f"{p['diasSemRevisao']}d SEM REVISÃO" if p["desatualizada"]
                else "")
        if selo:
            tw = dr.textlength(selo, font=fonte(13, True)) + 24
            dr.rounded_rectangle([1060 - tw - 18, y + 14, 1042, y + 42], 14,
                                 fill=(248, 113, 113) if p["desatualizada"]
                                 else (251, 191, 36))
            dr.text((1060 - tw - 6, y + 20), selo, font=fonte(13, True),
                    fill=(40, 8, 8))
        dr.text((392, y + 48), f"{p['categoria']} · {p['revisoes']} revisões "
                f"· {len(p['backlinks'])} backlinks", font=fonte(15),
                fill=(165, 180, 252))
        x = 392
        for link in p["links"][:3]:
            quebrado = link in p["linksQuebrados"]
            rotulo = f"[[{link}]]"
            tw = dr.textlength(rotulo, font=fonte(14)) + 22
            if x + tw > 1042:
                break
            dr.rounded_rectangle([x, y + 76, x + tw, y + 104], 14,
                                 fill=(248, 113, 113, 60) if quebrado
                                 else (129, 140, 248, 44),
                                 outline=(248, 113, 113) if quebrado
                                 else (129, 140, 248))
            dr.text((x + 11, y + 82), rotulo, font=fonte(14),
                    fill=(254, 202, 202) if quebrado else (199, 210, 254))
            x += tw + 10
        y += 126
    r = 4 + pulso
    dr.ellipse([1016 - r, 56 - r, 1016 + r, 56 + r], fill=(129, 140, 248))
    return img

def main():
    d = demo()
    os.makedirs(os.path.join(RAIZ, "assets"), exist_ok=True)
    cena(d, 2).save(os.path.join(RAIZ, "assets", "print.png"))
    quadros = [cena(d, i % 4) for i in range(12)]
    quadros[0].save(os.path.join(RAIZ, "assets", "demo.gif"), save_all=True,
                    append_images=quadros[1:], duration=140, loop=0)
    print("print.png e demo.gif gerados (1100x640, 12 quadros)")

if __name__ == "__main__":
    main()
