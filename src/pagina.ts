// pagina.ts — página do ARA 248: índigo vidro, índice de categorias à
// esquerda, páginas com revisões e links quebrados em vermelho.

export const PAGINA = `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>ARA 248 · Wikis Colaborativas</title><style>
*{box-sizing:border-box}body{margin:0;font-family:system-ui,sans-serif;color:#e0e7ff;
background:radial-gradient(900px 500px at 85% -10%,#312e81,transparent 60%),
radial-gradient(720px 440px at 0 0,#1e1b4b,transparent 55%),#12102a;
min-height:100vh;padding:28px}
.wrap{max-width:1180px;margin:auto}
header.top{display:flex;gap:16px;align-items:center;flex-wrap:wrap}
h1{margin:0;font-size:34px}h1 em{color:#818cf8;font-style:normal}
.sub{color:#a5b4fc}.pill{border:1px solid #818cf866;border-radius:999px;
padding:6px 14px;color:#c7d2fe;background:#818cf814;font-size:14px}
.grade{display:grid;grid-template-columns:290px 1fr;gap:18px;margin-top:20px}
@media(max-width:840px){.grade{grid-template-columns:1fr}}
.vidro{background:rgba(165,180,252,.08);border:1px solid #818cf83d;
border-radius:24px;padding:20px;backdrop-filter:blur(10px)}
.grande{font-size:72px;font-weight:800;color:#818cf8;line-height:1}
nav button{display:block;width:100%;text-align:left;cursor:pointer;margin:6px 0;
border:1px solid #818cf855;background:transparent;color:#e0e7ff;border-radius:999px;
padding:8px 16px;font:inherit}nav button.on{background:#4f46e5;border-color:transparent}
.categoria{display:flex;justify-content:space-between;padding:9px 0;
border-bottom:1px dashed #818cf833}.autor{display:flex;justify-content:space-between;
padding:7px 0;border-bottom:1px solid #ffffff12}
.pagina{background:rgba(255,255,255,.05);border:1px solid #ffffff1f;
border-left:5px solid #818cf8;border-radius:20px;padding:18px;margin-bottom:14px}
.pagina.alerta{border-left-color:#f87171}
.pagina h3{margin:0 0 4px;font-size:20px}
.meta{color:#a5b4fc;font-size:14px}
.link{display:inline-block;padding:2px 11px;border-radius:999px;font-size:13px;
margin:5px 5px 0 0;background:#818cf81f;border:1px solid #818cf866;color:#c7d2fe}
.link.quebrado{background:#f8717122;border-color:#f87171;color:#fecaca;font-weight:700}
.selo{display:inline-block;padding:2px 11px;border-radius:999px;font-size:12px;
font-weight:800;margin-left:8px;vertical-align:middle}
.selo.orfa{background:#fbbf24;color:#451a03}.selo.velha{background:#f87171;color:#450a0a}
input.busca{width:100%;border-radius:999px;border:1px solid #818cf866;
background:#00000044;color:#e0e7ff;padding:11px 18px;font:inherit;margin-bottom:16px}
textarea{width:100%;min-height:150px;border-radius:16px;border:1px solid #818cf855;
background:#00000044;color:#e0e7ff;padding:12px;font-family:monospace}
.acao{margin-top:10px;background:#4f46e5;color:#fff;border:0;border-radius:999px;
padding:10px 22px;font:inherit;font-weight:800;cursor:pointer}
li{margin:7px 0;color:#c7d2fe}pre{white-space:pre-wrap;color:#a5b4fc;font-size:13px}
</style></head><body><div class="wrap">
<header class="top"><div><h1>ARA 248 · Wikis <em>Colaborativas</em></h1>
<div class="sub">Conhecimento editado e revisado em conjunto — links, órfãs, revisões e o que envelheceu.</div></div>
<span class="pill">local · 127.0.0.1:2480</span><span class="pill" id="resumo">…</span></header>
<div class="grade"><aside class="vidro">
<div>SAÚDE DA WIKI</div><div class="grande" id="saude">–</div>
<p class="meta" id="mais-linkada"></p>
<h3>Índice</h3><nav id="indice"></nav>
<h3>Categorias</h3><div id="categorias"></div>
<h3>Quem revisa</h3><div id="autores"></div>
</aside><main>
<input class="busca" id="busca" placeholder="buscar página, categoria ou autor…">
<div id="paginas"></div>
<section class="vidro"><h3>Fila de revisão</h3><ul id="recs"></ul></section>
<section class="vidro" style="margin-top:18px"><h3>Analisar sua wiki</h3>
<p>Cole um JSON com <code>paginas</code> (conteúdo com <code>[[links]]</code> e <code>revisoes</code>).
Nada sai desta máquina.</p>
<textarea id="entrada"></textarea>
<button class="acao" id="enviar">Analisar</button><pre id="saida"></pre></section>
</main></div></div>
<script>
const $=id=>document.getElementById(id);
let dados=null, filtro='todas';
function desenhar(){
 const termo=$('busca').value.toLowerCase();
 $('paginas').innerHTML=dados.paginas
  .filter(p=>(filtro==='todas'||p.categoria===filtro)
   &&(p.titulo+' '+p.categoria+' '+p.autores.join(' ')).toLowerCase().includes(termo))
  .map(p=>'<article class="pagina'+((p.orfa||p.desatualizada||p.linksQuebrados.length)?' alerta':'')+'">'
   +'<h3>'+p.titulo
   +(p.orfa?'<span class="selo orfa">órfã</span>':'')
   +(p.desatualizada?'<span class="selo velha">'+p.diasSemRevisao+'d sem revisão</span>':'')
   +'</h3><div class="meta">'+p.categoria+' · '+p.palavras+' palavras · '
   +p.revisoes+' revisão(ões) de '+p.autores.join(', ')
   +' · última em '+p.ultimaRevisao+' · '+p.backlinks.length+' backlink(s)</div>'
   +'<div>'+p.links.map(l=>'<span class="link'+(p.linksQuebrados.includes(l)?' quebrado':'')+'">[['+l+']]</span>').join('')
   +'</div></article>').join('')||'<p class="meta">Nenhuma página neste filtro.</p>';
}
async function carregar(){
 dados=await (await fetch('/api/demo')).json();
 $('resumo').textContent=dados.totalPaginas+' páginas · '+dados.totalRevisoes+' revisões · '+dados.totalLinks+' links';
 $('saude').textContent=dados.saude;
 $('mais-linkada').textContent='Página mais linkada: '+dados.maisLinkada;
 $('indice').innerHTML='<button class="on" data-f="todas">Todas as páginas</button>'
  +dados.categorias.map(c=>'<button data-f="'+c.nome+'">'+c.nome+'</button>').join('');
 document.querySelectorAll('#indice button').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('#indice button').forEach(x=>x.classList.remove('on'));
  b.classList.add('on');filtro=b.dataset.f;desenhar();});
 $('categorias').innerHTML=dados.categorias.map(c=>'<div class="categoria"><span>'
  +c.nome+'</span><b>'+c.paginas+'</b></div>').join('');
 $('autores').innerHTML=dados.autores.map(a=>'<div class="autor"><span>'
  +a.nome+'</span><b>'+a.revisoes+' rev.</b></div>').join('');
 $('recs').innerHTML=dados.recomendacoes.map(x=>'<li>'+x+'</li>').join('')
  ||'<li>Wiki em dia.</li>';
 desenhar();
}
$('busca').oninput=desenhar;
carregar();
$('enviar').onclick=async()=>{
 const r=await fetch('/api/analisar',{method:'POST',
  headers:{'Content-Type':'application/json'},body:$('entrada').value});
 $('saida').textContent=JSON.stringify(await r.json(),null,1);};
</script></body></html>`;
