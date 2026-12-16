# ARA 248 — Wikis Colaborativas

![Demonstração do ARA 248](assets/demo.gif)

<img src="assets/logo.svg" width="96" alt="Logo: livro aberto índigo com revisão aprovada e link quebrado">

> **Conhecimento editado e revisado em conjunto — links, órfãs, revisões
> e o que envelheceu.**

O ARA 248 lê as páginas da sua wiki (conteúdo com `[[links]]` e histórico
de revisões) e monta a **fila de revisão**: **links quebrados** em
vermelho, **páginas órfãs** que ninguém alcança, páginas **sem revisão há
90+ dias**, quem está revisando o quê e quais categorias sustentam o
acervo. Tudo na sua máquina: nenhuma wiki externa é acessada.

![Página índigo-vidro do ARA 248](assets/print.png)

## O que ele faz

- **Links `[[assim]]`** — extrai do conteúdo (com apelido `[[Alvo|texto]]`),
  monta backlinks e marca os **quebrados** (alvo inexistente).
- **Órfãs** — páginas sem nenhum backlink: existem, mas ninguém chega nelas.
- **Revisões** — total, por autor e por página; última revisão e dias sem
  mexer, com selo de desatualizada após 90 dias.
- **Categorias e índice** — filtro por pílulas no índice lateral + busca
  por título, categoria ou autor.
- **Fila de revisão** — recomendações concretas: criar a página que falta,
  ligar a órfã a uma página-mãe, reler o que envelheceu, pedir segunda
  leitura onde só uma pessoa revisa.
- **Privacidade** — segredos (`token=...`) e e-mails são mascarados.

## Demo conferida (offline, dados fictícios)

```console
$ ./bin/ara248 demo
{
 "agente": "ara248",
 "referencia": "2026-12-16",
 "totalPaginas": 6,
 "totalRevisoes": 11,
 "totalLinks": 10,
 "linksQuebrados": [
  {"de": "Como contribuir", "para": "Equipe de revisão"},
  {"de": "História do bairro", "para": "Fotos antigas"}
 ],
 "orfas": ["Receitas da festa junina"],
 "desatualizadas": ["História do bairro", "Receitas da festa junina"],
 "maisLinkada": "Página inicial",
 "saude": 66,
 ...
}
```

A wiki da comunidade vai bem de revisões, mas dois links apontam para
páginas que não existem e as receitas da festa junina estão órfãs e sem
revisão desde junho — a fila de revisão já sai pronta.

![Revisões por página](assets/grafico.svg)

## Como rodar

Requer Node 22+ (type stripping nativo, zero dependências).

```bash
./bin/ara248 demo                               # demonstração
./bin/ara248 analisar exemplo/wiki-exemplo.json
./bin/ara248 grafico assets/grafico.svg
./bin/ara248 serve                              # http://127.0.0.1:2480
make check                                      # testes + diff do gráfico
```

## Formato de entrada

```json
{
  "referencia": "2026-12-16",
  "paginas": [{
    "titulo": "Página inicial", "categoria": "Guia",
    "conteudo": "Comece por [[Como contribuir]] e veja [[História do bairro]].",
    "revisoes": [
      {"autor": "Marina", "data": "2026-12-10", "resumo": "novo calendário"}
    ]
  }]
}
```

## API local

| Rota | O que devolve |
|---|---|
| `GET /api/health` | `{"ok":true,"agente":"ara248","porta":2480}` |
| `GET /api/demo` | análise da demonstração |
| `POST /api/analisar` | análise do JSON enviado no corpo |

O servidor escuta só em `127.0.0.1:2480`.

## Testes

```bash
node --test tests/*.test.ts   # 9 testes
```

Cobrem núcleo (links quebrados, órfãs, desatualizadas, autores,
mascaramento, determinismo) e servidor (health, demo, POST, página).

## Privacidade

Local e privado por desenho: sem rede externa, sem CDN, sem telemetria.
O agente analisa os dados que você colar ou o arquivo que indicar —
nenhuma wiki é visitada.

## Licença

MIT © 2026 allyxzs
