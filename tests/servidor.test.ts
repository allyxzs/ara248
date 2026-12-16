import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import { criarServidor } from "../src/servidor.ts";
import { DEMO_ENTRADA, demo } from "../src/nucleo.ts";

let servidor: Server;
let base = "";

before(async () => {
  servidor = criarServidor();
  await new Promise<void>((resolve) =>
    servidor.listen(0, "127.0.0.1", resolve),
  );
  const endereco = servidor.address();
  if (typeof endereco === "object" && endereco) {
    base = `http://127.0.0.1:${endereco.port}`;
  }
});

after(() => servidor.close());

test("health, demo e página", async () => {
  const health = await (await fetch(base + "/api/health")).json();
  assert.deepEqual(health, { ok: true, agente: "ara248", porta: 2480 });
  const demoJson = await (await fetch(base + "/api/demo")).json();
  assert.equal(demoJson.saude, demo().saude);
  const pagina = await (await fetch(base + "/")).text();
  assert.ok(pagina.includes("Wikis"));
  assert.ok(pagina.includes("Fila de revisão"));
});

test("POST /api/analisar", async () => {
  const resp = await fetch(base + "/api/analisar", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(DEMO_ENTRADA),
  });
  const r = await resp.json();
  assert.equal(r.totalPaginas, 6);
  assert.equal(r.saude, demo().saude);
});
