// grafico.ts — SVG determinístico: revisões por página.
import { demo, type Resultado } from "./nucleo.ts";

function escapar(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function graficoSvg(resultado: Resultado = demo()): string {
  const paginas = [...resultado.paginas].sort(
    (a, b) => b.revisoes - a.revisoes || a.titulo.localeCompare(b.titulo),
  );
  const altura = 110 + paginas.length * 58;
  const maximo = Math.max(1, ...paginas.map((p) => p.revisoes));
  let y = 96;
  const linhas = paginas
    .map((p) => {
      const largura = Math.round((420 * p.revisoes) / maximo);
      const cor = p.desatualizada ? "#f87171" : "#818cf8";
      const linha =
        `<text x="36" y="${y}" class="rot">${escapar(p.titulo)}</text>` +
        `<rect x="36" y="${y + 10}" width="420" height="18" rx="9" fill="#232046"/>` +
        `<rect x="36" y="${y + 10}" width="${largura}" height="18" rx="9" fill="${cor}"/>` +
        `<text x="470" y="${y + 25}" class="num">${p.revisoes}</text>`;
      y += 58;
      return linha;
    })
    .join("");
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="${altura}" viewBox="0 0 640 ${altura}">` +
    `<style>.tit{font:700 24px sans-serif;fill:#e0e7ff}.sub{font:14px sans-serif;fill:#a5b4fc}` +
    `.rot{font:600 16px sans-serif;fill:#e0e7ff}.num{font:700 18px sans-serif;fill:#818cf8}</style>` +
    `<rect width="640" height="${altura}" rx="24" fill="#12102a"/>` +
    `<text x="36" y="44" class="tit">ARA 248 · Wikis Colaborativas</text>` +
    `<text x="36" y="68" class="sub">Revisões por página (vermelho = desatualizada)</text>` +
    linhas +
    `</svg>\n`
  );
}
