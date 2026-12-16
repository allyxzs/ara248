// main.ts — CLI do ARA 248 Wikis Colaborativas.
import { readFileSync, writeFileSync } from "node:fs";
import { analisar, demo, VERSAO } from "./nucleo.ts";
import { graficoSvg } from "./grafico.ts";
import { serve } from "./servidor.ts";

const AJUDA = `ARA 248 · Wikis Colaborativas — conhecimento editado em conjunto.

Uso:
  ara248 demo                     demonstração offline (JSON)
  ara248 analisar <arquivo.json>  links, órfãs e revisões (JSON)
  ara248 grafico [saida.svg]      revisões por página
  ara248 serve                    página em 127.0.0.1:2480
  ara248 --version                versão

Nenhuma wiki externa é acessada. Segredos sempre mascarados (•••).
`;

function main(): number {
  const [comando = "ajuda", argumento] = process.argv.slice(2);
  try {
    switch (comando) {
      case "ajuda":
      case "-h":
      case "--help":
        console.log(AJUDA);
        return 0;
      case "--version":
        console.log(`ara248 ${VERSAO}`);
        return 0;
      case "demo":
        console.log(JSON.stringify(demo(), null, 1));
        return 0;
      case "analisar": {
        if (!argumento) throw new Error("uso: ara248 analisar <arquivo.json>");
        const dados = JSON.parse(readFileSync(argumento, "utf8"));
        console.log(JSON.stringify(analisar(dados), null, 1));
        return 0;
      }
      case "grafico": {
        const destino = argumento ?? "assets/grafico.svg";
        writeFileSync(destino, graficoSvg());
        console.log(`gráfico gravado em ${destino}`);
        return 0;
      }
      case "serve":
        serve();
        return 0;
      default:
        console.error(`comando desconhecido: ${comando}\n\n${AJUDA}`);
        return 2;
    }
  } catch (erro) {
    console.error(erro instanceof Error ? erro.message : String(erro));
    return 1;
  }
}

process.exitCode = main();
