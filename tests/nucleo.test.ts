import { test } from "node:test";
import assert from "node:assert/strict";
import { analisar, demo, extrairLinks, ErroWiki } from "../src/nucleo.ts";
import { graficoSvg } from "../src/grafico.ts";

test("demo determinística e coerente", () => {
  assert.deepEqual(demo(), demo());
  const d = demo();
  assert.equal(d.totalPaginas, 6);
  assert.equal(d.totalRevisoes, 11);
  assert.equal(d.maisLinkada, "Página inicial");
});

test("links quebrados detectados", () => {
  const d = demo();
  const alvos = d.linksQuebrados.map((q) => q.para).sort();
  assert.deepEqual(alvos, ["Equipe de revisão", "Fotos antigas"]);
});

test("órfãs e desatualizadas", () => {
  const d = demo();
  assert.deepEqual(d.orfas, ["Receitas da festa junina"]);
  assert.ok(d.desatualizadas.includes("História do bairro"));
  assert.ok(d.desatualizadas.includes("Receitas da festa junina"));
});

test("extrairLinks com apelido e duplicados", () => {
  assert.deepEqual(
    extrairLinks("Veja [[Ata|a ata]] e [[Ata]] e [[Guia]]."),
    ["Ata", "Guia"],
  );
});

test("autores e categorias", () => {
  const d = demo();
  assert.equal(d.autores[0].nome, "Marina");
  assert.equal(d.autores[0].revisoes, 4);
  assert.ok(d.categorias.some((c) => c.nome === "Guia" && c.paginas === 2));
});

test("mascaramento de segredo e e-mail", () => {
  const r = analisar({
    paginas: [
      {
        titulo: "Acesso token=segredo123",
        categoria: "Guia",
        conteudo: "fale com ana@exemplo.com sobre [[Acesso]]",
        revisoes: [{ autor: "ana@exemplo.com", data: "2026-12-01", resumo: "x" }],
      },
    ],
  });
  const texto = JSON.stringify(r);
  assert.ok(!texto.includes("segredo123"));
  assert.ok(!texto.includes("ana@exemplo"));
  assert.ok(texto.includes("•••"));
});

test("entrada inválida e gráfico determinístico", () => {
  assert.throws(() => analisar([1, 2]), ErroWiki);
  assert.equal(graficoSvg(), graficoSvg());
  assert.ok(graficoSvg().includes("Página inicial"));
});
