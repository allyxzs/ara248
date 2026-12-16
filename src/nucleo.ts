// nucleo.ts — ARA 248 Wikis Colaborativas.
// Conhecimento editado e revisado em conjunto, 100% local: links
// [[assim]] entre páginas, links quebrados, páginas órfãs, revisões por
// autor e o que está desatualizado. Nenhuma wiki externa é acessada —
// só os dados que você colar ou o arquivo JSON que indicar.
// Segredos são mascarados na saída.

export const VERSAO = "1.0.0";
export const PORTA_PADRAO = 2480;
export const REFERENCIA = "2026-12-16";

export class ErroWiki extends Error {}

const RE_SEGREDO =
  /\b(senha|token|chave|api[_-]?key|segredo|password)\s*[:=]\s*\S+/gi;
const RE_EMAIL = /[\w.+-]+@[\w-]+\.[\w.]+/g;
const RE_LINK = /\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g;

export function mascarar(texto: unknown): string {
  return String(texto ?? "")
    .replace(RE_SEGREDO, "$1=•••")
    .replace(RE_EMAIL, (m) => m[0] + "•••@" + m.split("@")[1]);
}

export function extrairLinks(conteudo: string): string[] {
  const links = new Set<string>();
  for (const m of conteudo.matchAll(RE_LINK)) {
    links.add(m[1].trim());
  }
  return [...links].sort();
}

function diasEntre(de: string, ate: string): number {
  const ms = Date.parse(ate + "T00:00:00Z") - Date.parse(de + "T00:00:00Z");
  return Number.isNaN(ms) ? 999 : Math.round(ms / 86400000);
}

export interface Revisao {
  autor: string;
  data: string;
  resumo: string;
}

export interface Pagina {
  titulo: string;
  categoria: string;
  palavras: number;
  links: string[];
  linksQuebrados: string[];
  backlinks: string[];
  revisoes: number;
  autores: string[];
  ultimaRevisao: string;
  diasSemRevisao: number;
  desatualizada: boolean;
  orfa: boolean;
}

export interface Resultado {
  agente: string;
  referencia: string;
  totalPaginas: number;
  totalRevisoes: number;
  totalLinks: number;
  paginas: Pagina[];
  linksQuebrados: { de: string; para: string }[];
  orfas: string[];
  desatualizadas: string[];
  categorias: { nome: string; paginas: number }[];
  autores: { nome: string; revisoes: number }[];
  maisLinkada: string;
  saude: number;
  recomendacoes: string[];
}

interface PaginaEntrada {
  titulo?: string;
  categoria?: string;
  conteudo?: string;
  revisoes?: Revisao[];
}

export function analisar(dados: unknown): Resultado {
  if (typeof dados !== "object" || dados === null || Array.isArray(dados)) {
    throw new ErroWiki("entrada deve ser um objeto JSON");
  }
  const entrada = dados as { referencia?: string; paginas?: PaginaEntrada[] };
  const referencia = entrada.referencia || REFERENCIA;
  const brutas = Array.isArray(entrada.paginas) ? entrada.paginas : [];
  const titulos = new Set(brutas.map((p) => String(p.titulo ?? "")));

  const backlinks = new Map<string, Set<string>>();
  const linksQuebrados: { de: string; para: string }[] = [];
  const revisoesPorAutor = new Map<string, number>();
  const paginasPorCategoria = new Map<string, number>();
  let totalLinks = 0;
  let totalRevisoes = 0;

  const paginas: Pagina[] = brutas.map((bruta) => {
    const titulo = mascarar(bruta.titulo ?? "Sem título");
    const categoria = mascarar(bruta.categoria ?? "Geral");
    const conteudo = String(bruta.conteudo ?? "");
    const links = extrairLinks(conteudo).filter((l) => l !== bruta.titulo);
    const quebrados = links.filter((l) => !titulos.has(l));
    totalLinks += links.length;
    for (const alvo of links) {
      if (titulos.has(alvo)) {
        if (!backlinks.has(alvo)) backlinks.set(alvo, new Set());
        backlinks.get(alvo)!.add(String(bruta.titulo ?? ""));
      } else {
        linksQuebrados.push({ de: titulo, para: mascarar(alvo) });
      }
    }
    const revisoes = Array.isArray(bruta.revisoes) ? bruta.revisoes : [];
    totalRevisoes += revisoes.length;
    const autores = new Set<string>();
    let ultima = "";
    for (const r of revisoes) {
      const autor = mascarar(r.autor ?? "anônimo");
      autores.add(autor);
      revisoesPorAutor.set(autor, (revisoesPorAutor.get(autor) ?? 0) + 1);
      if (String(r.data ?? "") > ultima) ultima = String(r.data ?? "");
    }
    paginasPorCategoria.set(
      categoria,
      (paginasPorCategoria.get(categoria) ?? 0) + 1,
    );
    const dias = ultima ? diasEntre(ultima, referencia) : 999;
    return {
      titulo,
      categoria,
      palavras: conteudo.split(/\s+/).filter(Boolean).length,
      links: links.map(mascarar),
      linksQuebrados: quebrados.map(mascarar),
      backlinks: [],
      revisoes: revisoes.length,
      autores: [...autores].sort(),
      ultimaRevisao: ultima,
      diasSemRevisao: dias,
      desatualizada: dias > 90,
      orfa: false,
    };
  });

  for (const pagina of paginas) {
    pagina.backlinks = [...(backlinks.get(pagina.titulo) ?? [])]
      .map(mascarar)
      .sort();
    pagina.orfa = pagina.backlinks.length === 0;
  }
  paginas.sort((a, b) => a.titulo.localeCompare(b.titulo, "pt-BR"));
  linksQuebrados.sort(
    (a, b) => a.de.localeCompare(b.de) || a.para.localeCompare(b.para),
  );

  const orfas = paginas.filter((p) => p.orfa).map((p) => p.titulo);
  const desatualizadas = paginas
    .filter((p) => p.desatualizada)
    .map((p) => p.titulo);
  const categorias = [...paginasPorCategoria.entries()]
    .map(([nome, n]) => ({ nome, paginas: n }))
    .sort((a, b) => b.paginas - a.paginas || a.nome.localeCompare(b.nome));
  const autores = [...revisoesPorAutor.entries()]
    .map(([nome, n]) => ({ nome, revisoes: n }))
    .sort((a, b) => b.revisoes - a.revisoes || a.nome.localeCompare(b.nome));
  const maisLinkada =
    [...paginas].sort((a, b) => b.backlinks.length - a.backlinks.length)[0]
      ?.titulo ?? "";

  const total = paginas.length || 1;
  const saude = Math.max(
    0,
    Math.min(
      100,
      Math.round(
        100 -
          linksQuebrados.length * 9 -
          (orfas.length / total) * 35 -
          (desatualizadas.length / total) * 30,
      ),
    ),
  );

  const recomendacoes: string[] = [];
  for (const q of linksQuebrados) {
    recomendacoes.push(
      `Link quebrado em “${q.de}” → [[${q.para}]]: crie a página ou corrija o nome.`,
    );
  }
  for (const titulo of orfas) {
    recomendacoes.push(
      `“${titulo}” é órfã: nenhuma página linka para ela — ligue-a a partir de uma página-mãe.`,
    );
  }
  for (const p of paginas) {
    if (p.desatualizada) {
      recomendacoes.push(
        `“${p.titulo}” sem revisão há ${p.diasSemRevisao} dias: confira se ainda vale.`,
      );
    }
    if (p.autores.length === 1 && p.revisoes >= 3) {
      recomendacoes.push(
        `“${p.titulo}” só tem revisões de ${p.autores[0]}: peça uma segunda leitura.`,
      );
    }
  }

  return {
    agente: "ara248",
    referencia,
    totalPaginas: paginas.length,
    totalRevisoes,
    totalLinks,
    paginas,
    linksQuebrados,
    orfas,
    desatualizadas,
    categorias,
    autores,
    maisLinkada,
    saude,
    recomendacoes,
  };
}

export const DEMO_ENTRADA = {
  referencia: "2026-12-16",
  paginas: [
    {
      titulo: "Página inicial",
      categoria: "Guia",
      conteudo:
        "Bem-vindo à wiki da comunidade. Comece por [[Como contribuir]], " +
        "veja o [[Calendário de encontros]] e conheça a [[História do bairro]].",
      revisoes: [
        { autor: "Marina", data: "2026-12-10", resumo: "novo calendário" },
        { autor: "Rui", data: "2026-11-02", resumo: "links iniciais" },
      ],
    },
    {
      titulo: "Como contribuir",
      categoria: "Guia",
      conteudo:
        "Edite com calma, cite fontes e linke para [[Página inicial]]. " +
        "Dúvidas: fale com a [[Equipe de revisão]].",
      revisoes: [
        { autor: "Marina", data: "2026-12-01", resumo: "passo a passo" },
        { autor: "Lia", data: "2026-10-18", resumo: "exemplos" },
        { autor: "Marina", data: "2026-09-30", resumo: "criação" },
      ],
    },
    {
      titulo: "Calendário de encontros",
      categoria: "Comunidade",
      conteudo:
        "Encontros toda primeira terça. Ata em [[Ata de novembro]] e " +
        "pauta em [[Página inicial]].",
      revisoes: [
        { autor: "Rui", data: "2026-12-05", resumo: "dezembro" },
        { autor: "Rui", data: "2026-11-04", resumo: "novembro" },
      ],
    },
    {
      titulo: "História do bairro",
      categoria: "Memória",
      conteudo:
        "Da padaria de 1962 ao cinema fechado. Veja [[Fotos antigas]] " +
        "e volte à [[Página inicial]].",
      revisoes: [
        { autor: "Lia", data: "2026-08-20", resumo: "linha do tempo" },
        { autor: "Lia", data: "2026-07-11", resumo: "criação" },
      ],
    },
    {
      titulo: "Ata de novembro",
      categoria: "Comunidade",
      conteudo:
        "Decidimos o mutirão de limpeza. Próxima pauta no " +
        "[[Calendário de encontros]].",
      revisoes: [
        { autor: "Marina", data: "2026-11-06", resumo: "ata completa" },
      ],
    },
    {
      titulo: "Receitas da festa junina",
      categoria: "Memória",
      conteudo:
        "Bolo de milho, canjica e o quentão sem álcool. " +
        "Tradição desde 1998.",
      revisoes: [
        { autor: "Rui", data: "2026-06-15", resumo: "receitas do ano" },
      ],
    },
  ],
};

export function demo(): Resultado {
  return analisar(DEMO_ENTRADA);
}
