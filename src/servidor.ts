// servidor.ts — HTTP local do ARA 248, só em 127.0.0.1:2480.
import { createServer } from "node:http";
import type { IncomingMessage, Server, ServerResponse } from "node:http";
import { analisar, demo, ErroWiki, PORTA_PADRAO, VERSAO } from "./nucleo.ts";
import { PAGINA } from "./pagina.ts";

export { PORTA_PADRAO, VERSAO };
const LIMITE_CORPO = 1024 * 1024;

function responderJson(
  res: ServerResponse,
  status: number,
  dados: unknown,
): void {
  const corpo = JSON.stringify(dados);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(corpo),
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
  });
  res.end(corpo);
}

async function lerJson(req: IncomingMessage): Promise<unknown> {
  const pedacos: Buffer[] = [];
  let total = 0;
  for await (const pedaco of req) {
    const buffer = pedaco as Buffer;
    total += buffer.length;
    if (total > LIMITE_CORPO) throw new ErroWiki("corpo grande demais");
    pedacos.push(buffer);
  }
  try {
    return JSON.parse(Buffer.concat(pedacos).toString("utf8"));
  } catch {
    throw new ErroWiki("corpo não é JSON válido");
  }
}

export function criarServidor(): Server {
  return createServer(async (req, res) => {
    try {
      const rota = (req.url ?? "/").split("?")[0];
      if (req.method === "GET" && rota === "/") {
        res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
        res.end(PAGINA);
      } else if (req.method === "GET" && rota === "/api/health") {
        responderJson(res, 200, { ok: true, agente: "ara248", porta: 2480 });
      } else if (req.method === "GET" && rota === "/api/demo") {
        responderJson(res, 200, demo());
      } else if (req.method === "POST" && rota === "/api/analisar") {
        responderJson(res, 200, analisar(await lerJson(req)));
      } else {
        responderJson(res, 404, { erro: "rota não encontrada" });
      }
    } catch (erro) {
      const mensagem =
        erro instanceof Error ? erro.message : "erro inesperado";
      responderJson(res, 400, { erro: mensagem });
    }
  });
}

export function serve(porta: number = PORTA_PADRAO): Server {
  const servidor = criarServidor();
  servidor.listen(porta, "127.0.0.1", () => {
    console.log(`ARA 248 em http://127.0.0.1:${porta} (Ctrl+C para parar)`);
  });
  return servidor;
}
