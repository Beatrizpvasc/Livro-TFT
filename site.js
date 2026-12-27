// Monta o Livro do TFT a partir de data.js (dados do jogo) e book.js (texto).
{
  const B = window.BOOK_DATA, T = window.BOOK;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  const champById = Object.fromEntries(B.champions.map((c) => [c.id, c]));
  const traitByName = Object.fromEntries(B.traits.map((t) => [t.name, t]));
  const compById = Object.fromEntries(B.comps.map((c) => [c.id, c]));
  const recipeOf = Object.fromEntries(B.items.recipes.map((r) => [r.item, r]));
  const ptT = (n) => (B.pt.traits[n] && B.pt.traits[n].pt) || n;
  const ptI = (n) => B.pt.items[n] || n;
  const tIcon = (n) => (B.pt.traits[n] ? `img/traits/${B.pt.traits[n].icon}` : "");
  const iIcon = (n) => (B.items.icons[n] ? `img/items/${B.items.icons[n]}.png` : "");
  const costVar = (c) => `var(--c${c})`;
  const compName = (c) => c.name.split(" (")[0];
  const byCost = (a, b) => champById[a].cost - champById[b].cost || champById[a].name.localeCompare(champById[b].name);
  const PRISM = ["K/DA", "Pentakill", "True Damage", "Heartsteel", "Ionic Spark"];
  const BAND_COLOR = { "K/DA": "#ff5c9a", "Pentakill": "#b8c0cc", "True Damage": "#f0b43a", "Heartsteel": "#e2455b", "Ionic Spark": "#38e1ea", "Hyperpop": "#ff8de0", "Illbeats": "#9d7bff", "Beach Pop": "#ffd36e", "Classical": "#e9d7b0", "Rock": "#ff7a3d", "Jazz": "#c99a5b", "Gu Feng": "#e05a4f", "EDM": "#5cf0a8", "R&B": "#c86bff", "Collab": "#7cc7ff" };
  const bandColor = (n) => BAND_COLOR[n] || "#38e1ea";

  // ---------- peças ----------
  const ti = (n) => (tIcon(n) ? `<span class="ti" title="${esc(ptT(n))}"><img src="${tIcon(n)}" alt=""></span>` : "");
  const tag = (n) => `<span class="tag">${ti(n)}${esc(ptT(n))}</span>`;
  function pt(id, opts = {}) {
    const c = champById[id];
    if (!c) return "";
    return `<button class="pt" data-c="${esc(id)}" style="--cc:${costVar(c.cost)}" ${opts.pressed != null ? `aria-pressed="${opts.pressed}"` : ""} title="${esc(c.name)} · custo ${c.cost}">
      ${opts.stars ? `<span class="st">${"★".repeat(opts.stars)}</span>` : ""}<img src="img/champions/${esc(id)}.png" alt="" loading="lazy">${c.locked ? `<span class="lk" title="Desbloqueável">🔒</span>` : ""}<span>${esc(opts.label ?? c.name)}</span></button>`;
  }
  const itemImg = (n, cls = "ic") => (iIcon(n) ? `<img class="${cls}" src="${iIcon(n)}" alt="" loading="lazy">` : "");
  const recipeHtml = (n) => {
    const r = recipeOf[n];
    return r ? `<span class="rec">${itemImg(r.from[0], "")}${esc(T.short[r.from[0]])} + ${itemImg(r.from[1], "")}${esc(T.short[r.from[1]])}</span>` : "";
  };

  // ---------- capa ----------
  const bands = B.traits.filter((t) => t.kind === "band");
  const classes = B.traits.filter((t) => t.kind === "class");
  const solos = B.traits.filter((t) => t.kind === "unique");
  $("#subtitle").textContent = `Set 19 · ${B.set} · patch ${B.patch}`;
  $("#fpatch").textContent = `${B.patch}, dados gerados em ${B.built}`;
  $("#figs").innerHTML = [[B.champions.length, "campeões"], [bands.length, "bandas"], [classes.length, "classes"], [solos.length, "artistas solo"], [B.champions.filter((c) => c.locked).length, "desbloqueáveis"]]
    .map(([n, l]) => `<div><b>${n}</b>${l}</div>`).join("");
  const LINE = [["DA_19_Ahri", "K/DA"], ["DA_Karthus19", "Pentakill"], ["DA_Ekko19", "True Damage"], ["DA_Sett19", "Heartsteel"], ["DA_Jinx19", "Ionic Spark"]];
  $("#lineup").innerHTML = LINE.map(([id, band]) => `<button class="star" data-c="${id}" style="--glow:${bandColor(band)}"><span class="hex"><img src="img/champions/${id}.png" alt=""></span><span>${esc(champById[id].name)}<small>${esc(ptT(band))}</small></span></button>`).join("");

  // palco: tabuleiro de hexágonos em perspectiva e luzes da frente
  {
    const g = $("#hexes"), cx = 800;
    let svg = "";
    for (let r = 0; r < 4; r++) {
      const t = r / 3, y = 668 + t * 122, s = 0.62 + t * 0.38, R = 52 * s, ry = R * 0.42;
      for (let c = 0; c < 7; c++) {
        const x = cx + (c - 3 + (r % 2 ? 0.5 : 0) - 0.25) * R * 1.75;
        const pts = [0, 1, 2, 3, 4, 5].map((k) => { const a = Math.PI / 3 * k + Math.PI / 6; return `${(x + R * Math.cos(a)).toFixed(1)},${(y + ry * Math.sin(a)).toFixed(1)}`; }).join(" ");
        svg += `<polygon points="${pts}"/>`;
      }
    }
    g.innerHTML = svg;
    $("#lights").innerHTML = Array.from({ length: 27 }, (_, i) => `<circle cx="${290 + i * 39}" cy="832" r="4" opacity="${0.4 + (i % 3) * 0.2}"/>`).join("");
  }

  // ---------- capítulo 1: fundamentos ----------
  {
    const ODDS = { 1: [100, 0, 0, 0, 0], 2: [100, 0, 0, 0, 0], 3: [75, 25, 0, 0, 0], 4: [55, 30, 15, 0, 0], 5: [45, 33, 20, 2, 0], 6: [30, 40, 25, 5, 0], 7: [16, 30, 43, 10, 1], 8: [15, 20, 32, 30, 3], 9: [10, 17, 25, 33, 15], 10: [5, 10, 20, 40, 25], 11: [1, 2, 12, 50, 35] };
    const COPIES = [[1, 30], [2, 25], [3, 18], [4, 10], [5, 9]];
    const oddsRows = Object.entries(ODDS).map(([lv, p]) => `<div class="row"><span class="lab">Nível ${lv}</span><div class="stack">${p.map((v, i) => v ? `<i style="width:${v}%;background:${costVar(i + 1)}" title="Custo ${i + 1}: ${v}%">${v >= 8 ? v + "%" : ""}</i>` : "").join("")}</div></div>`).join("");
    const legend = `<div class="legend">${[1, 2, 3, 4, 5].map((c) => `<span style="--k:${costVar(c)}">Custo ${c}</span>`).join("")}</div>`;
    const interest = [10, 20, 30, 40, 50].map((g, i) => `<div class="row"><span class="lab">${g} de ouro</span><div><div class="one" style="width:${(i + 1) * 20}%">+${i + 1}</div></div></div>`).join("");
    const copies = COPIES.map(([c, n]) => `<div class="row"><span class="lab">Custo ${c}</span><div><div class="one" style="width:${n / 30 * 100}%;background:${costVar(c)}">${n} cópias</div></div></div>`).join("");
    // XP por nível do Set 19 (TFT Analytics, TFT Flow e op.gg concordam)
    const XP = [[2, 2], [3, 2], [4, 6], [5, 10], [6, 20], [7, 36], [8, 60], [9, 68], [10, 68]];
    let acc = 0;
    const xpTable = `<table class="xp"><thead><tr><th>Subir para</th><th>XP</th><th>Cliques de 4</th><th>Ouro</th><th>Total desde o 1</th></tr></thead><tbody>${XP.map(([lv, xp]) => { acc += xp; const k = Math.ceil(xp / 4); return `<tr class="${lv === 8 ? "hi" : ""}"><td>Nível ${lv}</td><td>${xp}</td><td>${k}</td><td>${k * 4}</td><td>${acc}</td></tr>`; }).join("")}</tbody></table>`;
    const streak = `<div class="streak">${[[1, 0], [2, 1], [3, 1], [4, 1], [5, 2], ["6+", 3]].map(([n, g]) => `<div><b>+${g}</b>${n === 1 ? "1 só" : `${n} seguidas`}</div>`).join("")}</div>`;
    const P = (id, s) => pt(id, { stars: s, label: "" });
    const byStyle = (s) => B.comps.filter((c) => c.playstyle && c.playstyle.startsWith(s)).slice(0, 3).map((c) => `<span class="nm">${esc(compName(c))}</span>`).join("");
    const cards = [
      ["Como se ganha", `<p>Oito jogadores, e cada rodada você enfrenta um deles. Quem perde a luta perde vida, mais quanto mais campeões do adversário sobraram vivos. O último que sobrar vence.</p><p>Terminar entre os <b>4 primeiros (top 4)</b> já conta como um bom resultado: no ranqueado, dá pontos.</p>`],
      ["Os dois botões da loja", `<p>Ao lado da loja ficam dois botões que fazem coisas bem diferentes. É fácil confundir:</p>
        <div class="shopbtns"><div class="sbtn" style="--k:var(--accent)"><b>Atualizar</b><span class="gold">2 de ouro</span><p>Troca os 5 campeões da loja por outros 5. É o "rolar". <b>Não dá XP</b> e não muda o seu nível.</p></div>
        <div class="sbtn" style="--k:var(--spot)"><b>Comprar EXP</b><span class="gold">4 de ouro</span><p>Dá <b>4 de XP</b>. Clicando várias vezes você sobe de nível e cabe mais um campeão no tabuleiro.</p></div></div>
        <p class="dim">Na conta, 1 de ouro = 1 de XP. Algumas cartas mudam isso: Mobilidade Crescente deixa a EXP por 3 de ouro, e Novo Nível! dá 6 de XP a cada clique.</p>`],
      ["Nível e XP", `<p>O seu nível é o número de campeões que cabem no tabuleiro: nível 7 = 7 campeões. Você ganha <b>2 de XP de graça por rodada</b>; o resto vem do botão Comprar EXP. A XP que falta para cada nível:</p>${xpTable}<p class="dim">Do 7 para o 8 são 60 de XP: 15 cliques, 60 de ouro (menos os 2 de graça por rodada). Por isso quem nunca passa de 60 de ouro guardado precisa gastar quase tudo de uma vez para chegar no 8. Ter <b>um campeão a menos</b> que os outros é uma das derrotas mais comuns.</p>`],
      ["Ouro, juros e sequências", `<p>Toda rodada você ganha uma renda fixa: <b>5 de ouro</b> a partir do 2-2 (2, 2 e 3 nas rodadas do estágio 1 e 4 no 2-1). Mais os <b>juros</b>: 1 para cada 10 guardados, até 5.</p><div class="rows">${interest}</div><p>Vencer ou perder várias seguidas também dá ouro extra por rodada:</p>${streak}<p class="dim">Acima de 50 não rende mais nada: o que passar de 50 é para gastar.</p>`],
      ["A loja", `<p>Cada loja mostra 5 campeões. O seu nível decide a chance de cada custo aparecer:</p>${legend}<div class="rows">${oddsRows}</div><p class="dim">Por isso o Fast 8 existe: no nível 8, 30% da loja é custo 4.</p>`],
      ["Estrelas e cópias", `<div class="starsdemo">${P("DA_Neeko19", 1)}${P("DA_Neeko19", 1)}${P("DA_Neeko19", 1)} = ${P("DA_Neeko19", 2)}</div><div class="starsdemo">${P("DA_Neeko19", 2)}${P("DA_Neeko19", 2)}${P("DA_Neeko19", 2)} = ${P("DA_Neeko19", 3)}</div><p>3 cópias iguais = 2★; 9 cópias = 3★. As cópias são <b>compartilhadas</b> entre os 8 jogadores:</p><div class="rows">${copies}</div><p class="dim">Se outras pessoas compram o mesmo campeão (comp contestada), sobram poucas cópias. Um custo 4 com 3★ precisa de 9 das 10 cópias: quase impossível.</p>`],
      ["Traits: bandas e classes", `<p>Cada campeão tem uma <b>banda</b> (a origem) e uma ou duas <b>classes</b>. Juntando campeões do mesmo trait você passa dos <b>breakpoints</b> e ganha bônus. Exemplo: Pentakill ativa com 3, 5 e 7.</p><p>Os artistas solo têm um trait só deles, que já vale com um campeão. O K/DA é a exceção: conta níveis de estrela.</p>`],
      ["Itens", `<p>Os componentes vêm dos monstros, do carrossel e dos Augments. Dois componentes viram um item completo, e cada campeão carrega até 3. Dê os itens primeiro para o <b>carry</b> (quem causa o dano) e depois para os tanques.</p><p class="dim">No capítulo 6 está a tabela de receitas.</p>`],
      ["Campeões desbloqueáveis", `<p>${B.champions.filter((c) => c.locked).length} dos ${B.champions.length} campeões não aparecem na loja até você cumprir uma condição na partida. Depois disso, aparecem no último espaço da loja.</p><p class="dim">Exemplo: a Jinx precisa de 3 itens em um campeão Ionic Spark ou Hitmaker. A condição de cada um está na ficha do campeão.</p>`],
      ["Os três jeitos de jogar", `<ul class="list"><li><b>Reroll:</b> para no nível 5, 6 ou 7 e rola até deixar campeões baratos 3★. Forte no meio do jogo. Ex.: ${byStyle("reroll")}</li><li><b>Fast 8:</b> guarda ouro, sobe para o 8 e procura campeões de custo 4. Forte no fim. Ex.: ${byStyle("fast")}</li><li><b>Flexível:</b> joga com o que a loja dá e escolhe a comp no caminho.</li></ul>`],
      ["Erros comuns de quem está começando", `<ul class="list"><li>Ficar um nível atrás dos outros: um campeão a menos perde muitas lutas.</li><li>Guardar mais de 50 de ouro: o que passa de 50 não rende juros.</li><li>Rolar tudo só quando a vida já está baixa.</li><li>Perseguir 3★ de campeões de custo 4 ou 5.</li><li>Espalhar componentes em vários campeões em vez de fechar os itens do carry.</li><li>Pegar carta de ouro quando o que falta são itens.</li><li>Confundir os botões: Atualizar (2 de ouro) troca a loja; Comprar EXP (4 de ouro) é o que sobe de nível.</li></ul>`],
    ];
    $("#basics").innerHTML = cards.map(([h, body]) => `<article class="card"><h3>${esc(h)}</h3>${body}</article>`).join("");
  }

  // ---------- capítulo 1: rodada por rodada ----------
  {
    const K = { pvp: ["Luta contra jogador", "var(--accent)"], aug: ["Luta + escolha de carta", "#ff5c9a"], car: ["Carrossel", "var(--spot)"], pve: ["Monstros", "#9d7bff"], enc: ["Encontro", "#5cf0a8"] };
    const rd = (k, n, t) => `<div class="rd" style="--k:${K[k][1]}"><b>${n}</b>${t}</div>`;
    const dmg = T.stageDamage.map(([s, d]) => `<div><b>${d}</b>estágio ${s}</div>`).join("");
    $("#rounds").innerHTML = `<h3>A partida, rodada por rodada</h3>
      <p>"3-2" quer dizer estágio 3, rodada 2. Cada cor é um tipo de rodada:</p>
      <div class="rdl">${Object.values(K).map(([l, c]) => `<span style="--k:${c}">${l}</span>`).join("")}</div>
      <div class="tlrow"><b>Estágio 1</b><div class="tl">${rd("enc", "1-1", "Encontro de abertura e o primeiro campeão")}${rd("pve", "1-2", "Monstrinhos")}${rd("pve", "1-3", "Monstrinhos")}${rd("pve", "1-4", "Monstrinhos")}</div></div>
      <div class="tlrow"><b>Estágio 2 em diante</b><div class="tl">${rd("aug", "x-1", "Luta · no 2-1 tem carta")}${rd("aug", "x-2", "Luta · no 3-2 e 4-2 tem carta")}${rd("pvp", "x-3", "Luta")}${rd("car", "x-4", "Carrossel")}${rd("pvp", "x-5", "Luta")}${rd("pvp", "x-6", "Luta")}${rd("pve", "x-7", "Monstros")}</div></div>
      <div class="cols2">
        <div><h4>As rodadas de monstros</h4><p>No estágio 1 são 3 rodadas de monstrinhos seguidas (1-2, 1-3 e 1-4). Depois, a última rodada de cada estágio (2-7, 3-7, 4-7…) é contra monstros. Nos sets anteriores eram os Krugs, as "pedrinhas", no 2-7, os Lobos no 3-7, os Raptores no 4-7 e depois Dragão e Arauto. As fontes do Set 19 confirmam as rodadas, mas não os nomes dos monstros.</p>
          <p>Os monstros soltam <b>orbes</b>: cinza (o mais simples), azul, dourado e prismático (o mais valioso). Todo mundo recebe o mesmo tipo e a mesma quantidade de orbes; muda só o que tem dentro (campeões, ouro, componentes).</p></div>
        <div><h4>O carrossel: a rodada de escolher itens</h4><p>Todos andam numa roda de campeões, e cada um carrega um item. Quem tem <b>menos vida entra primeiro</b>. No 2-4 os itens são componentes básicos (às vezes Espátula ou Frigideira); do estágio 5 em diante aparecem itens completos e emblemas.</p>
          <h4>Quantos itens você ganha</h4><p>Somando monstros e carrosséis, cada jogador recebe de <b>14 a 18 componentes</b> na partida (o mais comum é 15). Como cada item usa 2, dá uns 7 a 9 itens no jogo todo: por isso feche os 3 do carry primeiro.</p></div>
      </div>
      <h4>Quanto de vida você perde numa derrota</h4><p>Dano do estágio mais 1 por campeão do adversário que sobrou vivo. Perder no estágio 4 para um time com 5 vivos tira 7 + 5 = 12 de vida.</p><div class="streak">${dmg}</div>`;
  }

  // ---------- capítulo 1: encontros ----------
  {
    const G = { todos: "Todos", campeoes: "Dão campeões", cartas: "Mudam as cartas", ouro: "Ouro e XP", itens: "Itens" };
    const byName = (n) => B.champions.find((c) => norm(c.name).startsWith(norm(n.split(" ")[0])));
    let g = "todos";
    const render = () => {
      $("#encf").innerHTML = Object.entries(G).map(([k, l]) => `<button class="chip" data-encf="${k}" aria-pressed="${k === g}">${l}</button>`).join("");
      $("#enclist").innerHTML = T.encounters.filter((e) => g === "todos" || e[5] === g).map(([name, host, p, fx, todo]) => {
        const c = byName(host);
        return `<article class="aug">${c ? pt(c.id, { label: "" }) : `<span></span>`}<div><b>${esc(name)}</b> <span class="grade">${String(p).replace(".", ",")}%</span><div class="en">apresentado por ${esc(host)}</div><p>${esc(fx)}</p><p><b>O que fazer:</b> ${esc(todo)}</p></div></article>`;
      }).join("");
    };
    render();
    $("#encf").addEventListener("click", (ev) => { const b = ev.target.closest("[data-encf]"); if (b) { g = b.dataset.encf; render(); } });
  }

  // ---------- capítulo 7: augments ----------
  {
    const A = T.augments;
    const augById = {};
    A.groups.forEach((gr) => gr.list.forEach((a) => { augById[a[0]] = a; }));
    const rar = (r) => (r ? `<span class="rar" style="--k:${A.rarity[r][1]}">${A.rarity[r][0]}</span>` : "");
    const card = ([id, name, en, r, grade, text]) => `<article class="aug" id="aug-${esc(id)}" style="--k:${r ? A.rarity[r][1] : "var(--line)"}"><img src="img/augments/${esc(id)}.png" alt="" loading="lazy"><div><b>${esc(name)}</b><div class="en">${esc(en)}</div><div>${rar(r)}${grade ? `<span class="grade">${esc(grade)}</span>` : ""}</div><p>${esc(text)}</p></div></article>`;
    const chip = (id) => { const a = augById[id]; return a ? `<a class="tag" href="#aug-${esc(id)}"><img src="img/augments/${esc(id)}.png" alt="" style="width:22px;height:22px;border-radius:5px">${esc(a[1])}</a>` : ""; };
    const basics = [
      ["Quando aparecem", `<div class="when"><span>2-1</span><span>3-2</span><span>4-2</span></div><p>Em cada uma dessas rodadas aparecem 3 cartas e você fica com 1. A escolha vale até o fim da partida.</p><p class="dim">No jogo em português elas se chamam <b>Aprimoramentos</b>; nos sites, <b>Augments</b>.</p>`],
      ["As raridades", `<div class="tiers">${Object.values(A.rarity).map(([l, c], i) => `<div class="tierc" style="--k:${c}">${l}<small>${["a mais fraca", "média", "a mais forte"][i]}</small></div>`).join("")}</div><p>A raridade muda de partida para partida. O mais comum é a primeira ser prata e a última prismática, mas os Encontros mudam isso (Rakan deixa todas prismáticas, Mel deixa todas de ouro), e as Turnês Prismáticas já podem aparecer no 2-1.</p>`],
      ["As notas dos sites", `<p>Os sites dão uma nota pela colocação média de quem pegou a carta: <b>S</b> = das melhores, <b>A</b> = muito boa, <b>B</b> = ok, <b>C</b> = fraca. Abaixo: TA = TFT Analytics, MS = Metasrc, BZ = Blitz.</p><p class="dim">A nota é uma média. Uma carta S que não combina com o seu time pode ser pior que uma B que combina.</p>`],
      ["Como escolher", `<ul class="list"><li><b>No 2-1:</b> olhe seus componentes e o tabuleiro. Economia ou uma carta que aponte uma comp funcionam bem.</li><li><b>No 3-2 e no 4-2:</b> prefira força para o seu carry.</li><li>Faltando itens? Carta de itens. Ouro não fecha item.</li><li>Carta de ouro só ajuda se você gastar o ouro subindo de nível na hora certa.</li><li>Carta de banda só se você já está na banda.</li><li>Pouca vida: força agora, não missão longa.</li></ul>`],
    ];
    $("#augbasics").innerHTML = basics.map(([h, b]) => `<article class="card"><h3>${esc(h)}</h3>${b}</article>`).join("");
    const sit = `<h3 class="sec">Qual carta pegar em cada situação</h3><p class="intro">Ache a sua situação e veja as cartas que mais ajudam. Clique numa carta para ver o que ela faz.</p>
      <div class="grid">${A.situations.map(([h, why, ids]) => `<article class="card"><h3 style="font-size:24px">${esc(h)}</h3><p>${esc(why)}</p><div>${ids.map(chip).join("")}</div></article>`).join("")}</div>`;
    const groups = A.groups.map((gr) => `<h3 class="sec">${esc(gr.title)}</h3><p class="intro">${esc(gr.intro)}</p><div class="augs">${gr.list.map(card).join("")}</div>`).join("");
    const tours = `<h3 class="sec">As Turnês Prismáticas: as cartas das 5 bandas grandes</h3><p class="intro">Cada banda grande (K/DA, Pentakill, True Damage, Heartsteel e Ionic Spark) tem uma carta prismática que dá 3 campeões da banda e uma <b>missão</b>. Cumprindo a missão, a banda ganha o nível prismático. São difíceis: os sites dão nota C ou D para elas no patch 19.1. A regra do Hex &amp; Roll: <b>primeiro a banda, depois a missão</b>. Pegue só se você já está jogando a banda, tem vida e, de preferência, um emblema. Também existem as versões "+", que aparecem mais tarde e dão outros prêmios.</p>
      ${A.tours.map(([band, id, now, quest, reward]) => `<article class="tour" style="--bc:${bandColor(band)}"><img src="img/augments/${esc(id)}.png" alt=""><div><h3 style="font-size:26px;margin-bottom:6px">Turnê Prismática do ${esc(band)}</h3><div class="cols"><div><b>Você ganha na hora</b>${esc(now)}</div><div><b>A missão</b>${esc(quest)}</div><div><b>O prêmio</b>${esc(reward)}</div></div></div></article>`).join("")}`;
    $("#auglists").innerHTML = sit + groups + tours;
  }

  // ---------- capítulo 2: campeões ----------
  const cf = { q: "", cost: "all", trait: "" };
  {
    $("#costs").innerHTML = ["all", 1, 2, 3, 4, 5, 7].map((c) => `<button class="chip" data-cost="${c}" aria-pressed="${c === "all"}">${c === "all" ? "Todos" : `Custo ${c}`}</button>`).join("");
    const opts = [...bands, ...classes].sort((a, b) => ptT(a.name).localeCompare(ptT(b.name)));
    $("#trf").innerHTML = `<option value="">Todas as bandas e classes</option>` + opts.map((t) => `<option value="${esc(t.name)}">${esc(ptT(t.name))}${ptT(t.name) !== t.name ? ` (${esc(t.name)})` : ""}</option>`).join("");
  }
  function renderChamps() {
    const q = norm(cf.q.trim());
    const list = B.champions.filter((c) => (cf.cost === "all" || String(c.cost) === cf.cost) && (!cf.trait || c.traits.includes(cf.trait)) && (!q || norm(c.name).includes(q)))
      .sort((a, b) => a.cost - b.cost || a.name.localeCompare(b.name));
    $("#champs").innerHTML = list.map((c) => `<button class="cc" data-c="${esc(c.id)}" style="--cc:${costVar(c.cost)}"><img class="face" src="img/champions/${esc(c.id)}.png" alt="" loading="lazy">
      <span><b>${esc(c.name)}${c.locked ? " 🔒" : ""}</b><span class="dim">Custo ${c.cost} · ${esc(B.derived[c.id].kind)}</span><span class="ticons">${c.traits.map(ti).join("")}</span></span></button>`).join("") || `<p class="muted">Nenhum campeão com esse filtro.</p>`;
  }
  renderChamps();

  function openChamp(id) {
    const c = champById[id], d = B.derived[id], L = T.lore[id] || { from: "", text: "" };
    const bandsOf = c.traits.filter((t) => traitByName[t] && traitByName[t].kind === "band");
    const role = c.traits.map((t) => {
      const tr = traitByName[t];
      return tr.kind === "band" ? `toca no <b>${esc(ptT(t))}</b>` : tr.kind === "class" ? `luta como <b>${esc(ptT(t))}</b>` : `é o artista solo <b>${esc(ptT(t))}</b>`;
    }).join(", ");
    const comps = d.comps.map((cid) => compById[cid]).filter(Boolean);
    const itemRow = (n) => `<div class="irow">${itemImg(n)}<div><b>${esc(ptI(n))}</b><small>${esc(n)}</small>${recipeHtml(n)}</div></div>`;
    $("#sheetbox").innerHTML = `
      <div class="sh-top" style="--cc:${costVar(c.cost)}"><img src="img/champions/${esc(id)}.png" alt="">
        <div><div class="kicker">${esc(L.from)}</div><h3 id="sh-name">${esc(c.name)}</h3>
          <div><span class="tag cost" style="--cc:${costVar(c.cost)}">Custo ${c.cost}</span>${c.traits.map(tag).join("")}</div></div>
        <button class="x" data-close aria-label="Fechar">✕</button></div>
      <div class="sh-body">
        <div>
          <h4>História</h4><p>${esc(L.text)}</p>
          <h4>No Prismatic Tour</h4><p>${c.name} ${role}.${bandsOf.length ? "" : " Não pertence a nenhuma banda grande."}</p>
          ${c.locked ? `<h4>Como desbloquear 🔒</h4><p>${esc(c.unlock.conditions.join(" / "))}${c.unlock.minLevel ? ` (a partir do nível ${c.unlock.minLevel})` : ""}.</p>` : ""}
          <h4>Características</h4>
          <div class="facts"><div>Função<b>${esc(d.kind)}</b></div><div>Tipo<b>${esc(d.dmg)}</b></div><div>Alcance<b>${d.range} ${d.range === 1 ? "hex" : "hexes"}</b></div><div>Mana<b>${d.mana[0]} / ${d.mana[1]}</b></div></div>
          <h4>Habilidade</h4><p>${esc(d.ability)}</p><p class="dim">Estimativa do simulador do nosso app (1★ / 2★ / 3★). O texto oficial das habilidades do Set 19 ainda não é público.</p>
        </div>
        <div>
          <h4>Melhores itens</h4><p class="dim">${d.items.length && comps.length && d.itemsFrom && comps.some((cp) => compName(cp) === d.itemsFrom) ? `Como na comp ${esc(d.itemsFrom)}.` : `Os melhores para ${esc(d.itemsFrom)}.`}</p>
          ${d.items.map(itemRow).join("")}
          <p class="dim" style="margin-top:10px">Outras boas opções</p><div class="mates">${d.alts.map((n) => `<span title="${esc(ptI(n))}">${itemImg(n)}</span>`).join("")}</div>
          <h4>Comps do meta com ${esc(c.name)}</h4>
          ${comps.length ? comps.map((cp) => `<div class="irow"><b style="min-width:26px">${esc(cp.tier)}</b><div><b>${esc(compName(cp))}</b><small>${esc(cp.playstyle || "")}${cp.rollLevel ? ` · rola no nível ${cp.rollLevel}` : ""} · ${esc(cp.difficulty || "")}</small></div></div>`).join("") : `<p class="muted">Não está em nenhuma comp do meta deste patch.</p>`}
          <h4>Traits</h4>${c.traits.map((t) => `<p><b>${esc(ptT(t))}</b>: <span class="muted">${esc(traitText(t))}</span> <a href="#${traitAnchor(t)}" data-close>ver</a></p>`).join("")}
        </div>
      </div>`;
    $("#sheet").hidden = false;
    $("#sheetbox .x").focus();
  }
  function traitText(n) {
    const t = traitByName[n];
    if (t.kind === "unique") return T.solos[n] || t.summary;
    const b = T.bands[n] || T.classes[n];
    return b ? b.how : t.summary;
  }
  const traitAnchor = (n) => "t-" + norm(n).replace(/[^a-z0-9]+/g, "-");
  const closeSheet = () => { $("#sheet").hidden = true; };

  // ---------- capítulo 3: bandas ----------
  const ladder = (levels) => `<div class="ladder">${levels.map(([n, txt]) => `<div class="step"><b>${n}</b><span>${esc(txt)}</span></div>`).join("")}</div>`;
  const members = (t) => `<div class="mates">${[...t.members].sort(byCost).map((id) => pt(id)).join("")}</div>`;
  {
    const order = [...PRISM, ...bands.map((t) => t.name).filter((n) => !PRISM.includes(n)).sort((a, b) => traitByName[b].members.length - traitByName[a].members.length)];
    $("#bandlist").innerHTML = order.map((n) => {
      const t = traitByName[n], b = T.bands[n] || {};
      return `<article class="band" id="${traitAnchor(n)}" style="--bc:${bandColor(n)}">
        <div><div class="band-head"><span class="bigti"><img src="${tIcon(n)}" alt=""></span><div><h3>${esc(ptT(n))}${PRISM.includes(n) ? `<span class="pris">prismática</span>` : ""}</h3><small>${esc(b.genre || "")}${ptT(n) !== n ? ` · no inglês, ${esc(n)}` : ""} · ${t.members.length} membros</small></div></div>
          <p>${esc(b.story || t.summary)}</p><p><b>Como funciona.</b> ${esc(b.how || "")}</p>${b.tip ? `<div class="tip">${esc(b.tip)}</div>` : ""}</div>
        <div>${ladder(b.levels || t.breakpoints.map((x) => [x, ""]))}${members(t)}</div>
      </article>`;
    }).join("");
  }

  // ---------- capítulo 4: classes ----------
  $("#classlist").innerHTML = classes.slice().sort((a, b) => ptT(a.name).localeCompare(ptT(b.name))).map((t) => {
    const k = T.classes[t.name] || { how: t.summary, levels: t.breakpoints.map((x) => [x, ""]) };
    return `<article class="card" id="${traitAnchor(t.name)}" style="--bc:var(--accent)"><div class="band-head"><span class="bigti" style="--bc:#3a2030"><img src="${tIcon(t.name)}" alt=""></span><div><h3>${esc(ptT(t.name))}</h3><small>${ptT(t.name) !== t.name ? `no inglês, ${esc(t.name)} · ` : ""}${t.members.length} campeões</small></div></div>
      <p>${esc(k.how)}</p>${ladder(k.levels)}${members(t)}</article>`;
  }).join("");

  // ---------- capítulo 5: solos ----------
  $("#sololist").innerHTML = solos.filter((t) => t.members.length).sort((a, b) => byCost(a.members[0], b.members[0])).map((t) => {
    const id = t.members[0], c = champById[id];
    return `<article class="card solo" id="${traitAnchor(t.name)}">${pt(id)}<div><h3>${esc(ptT(t.name))}</h3><div class="dim">${esc(c.name)} · custo ${c.cost}${ptT(t.name) !== t.name ? ` · ${esc(t.name)}` : ""}</div><p>${esc(T.solos[t.name] || t.summary)}</p></div></article>`;
  }).join("");

  // ---------- capítulo 6: itens ----------
  const BASIC = B.items.components.filter((c) => c !== "Spatula" && c !== "Frying Pan");
  let selItem = "Infinity Edge";
  $("#components").innerHTML = B.items.components.map((c) => `<span class="comp">${itemImg(c, "")}<b>${esc(T.short[c])}</b><span class="dim">${esc(ptI(c))}</span></span>`).join("");
  function renderRecipes() {
    const head = `<tr><th></th>${BASIC.map((c) => `<th title="${esc(ptI(c))}">${itemImg(c, "")}</th>`).join("")}</tr>`;
    const rows = [...BASIC, "Spatula", "Frying Pan"].map((r) => `<tr><th title="${esc(ptI(r))}">${itemImg(r, "")}</th>${BASIC.map((c) => {
      const it = B.items.recipes.find((x) => (x.from[0] === r && x.from[1] === c) || (x.from[0] === c && x.from[1] === r));
      return `<td>${it ? `<button class="ib ${it.confirmed ? "" : "unc"}" data-i="${esc(it.item)}" aria-pressed="${it.item === selItem}" title="${esc(ptI(it.item))}">${itemImg(it.item, "")}</button>` : ""}</td>`;
    }).join("")}</tr>`).join("");
    $("#rtable").innerHTML = head + rows;
  }
  function renderItem() {
    const n = selItem, r = recipeOf[n];
    const users = B.champions.filter((c) => B.derived[c.id].items.includes(n)).sort((a, b) => b.cost - a.cost);
    $("#idetail").innerHTML = `<div class="head">${itemImg(n, "")}<div><h3>${esc(ptI(n))}</h3><div class="dim">${esc(n)}</div></div></div>
      ${r ? `<p>${recipeHtml(n)}${r.confirmed ? "" : ` <span class="dim">(receita não confirmada)</span>`}</p>` : ""}
      <p>${esc(T.items[n] || "")}</p>
      <h4 class="kicker" style="margin-top:12px">Melhor item para (${users.length})</h4>
      <div class="mates">${users.slice(0, 30).map((c) => pt(c.id)).join("") || `<span class="muted">Nenhum campeão tem este item entre os 3 principais.</span>`}</div>`;
  }
  renderRecipes();
  renderItem();

  // ---------- capítulo 7: combinações ----------
  const effectAt = (n, bp) => {
    const lv = (T.bands[n] || T.classes[n] || {}).levels || [];
    const hit = lv.find(([x]) => x === bp);
    return hit ? hit[1] : "";
  };
  function cheapest(t, bp) {
    const ids = [...t.members].sort((a, b) => (champById[a].locked - champById[b].locked) || byCost(a, b));
    if (t.name !== "K/DA") return ids.length >= bp ? ids.slice(0, bp).map((id) => [id, 0]) : null;
    // K/DA conta estrelas: começa com 2★ e sobe o mais barato para 3★ se faltar
    const pick = [];
    let sum = 0;
    for (const id of ids) { if (sum >= bp) break; pick.push([id, 2]); sum += 2; }
    for (let i = 0; i < pick.length && sum < bp; i++) { pick[i][1] = 3; sum++; }
    if (sum > bp && pick.length) { pick[pick.length - 1][1] -= sum - bp; if (!pick[pick.length - 1][1]) pick.pop(); }
    return sum >= bp ? pick : null;
  }
  const compReach = (t) => B.comps.map((c) => ({ c, n: c.units.filter((u) => t.members.includes(u.id)).length * (t.name === "K/DA" ? 2 : 1) })).filter((x) => x.n >= t.breakpoints[0]);
  const partners = (t) => {
    const cnt = {};
    for (const id of t.members) for (const o of champById[id].traits) if (o !== t.name && traitByName[o].kind !== "unique") cnt[o] = (cnt[o] || 0) + 1;
    return Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 4);
  };
  let comboF = "band";
  $("#combof").innerHTML = [["band", "Bandas"], ["class", "Classes"]].map(([v, l]) => `<button class="chip" data-cf="${v}" aria-pressed="${v === comboF}">${l}</button>`).join("");
  function renderCombos() {
    const list = (comboF === "band" ? bands : classes).filter((t) => t.breakpoints.length && t.members.length > 1).sort((a, b) => (PRISM.indexOf(b.name) > -1) - (PRISM.indexOf(a.name) > -1) || ptT(a.name).localeCompare(ptT(b.name)));
    $("#combolist").innerHTML = list.map((t) => {
      const reach = compReach(t);
      const steps = t.breakpoints.filter((bp) => bp <= Math.max(t.members.length, t.name === "K/DA" ? 21 : 0)).map((bp) => {
        const ex = cheapest(t, bp);
        const metas = reach.filter((x) => x.n >= bp).map((x) => `<span class="nm">${esc(compName(x.c))} (${esc(x.c.tier)})</span>`).join("");
        return `<div class="cstep"><b>${bp}</b><div><div>${esc(effectAt(t.name, bp)) || `<span class="dim">Nível ${bp}.</span>`}</div>
          ${ex ? `<div class="dim" style="margin-top:6px">Jeito mais barato${t.name === "K/DA" ? " (contando estrelas)" : ""}:</div><div class="mates">${ex.map(([id, s]) => pt(id, { stars: s })).join("")}</div>` : `<div class="dim">Precisa de emblema ou de um campeão especial para chegar aqui.</div>`}
          ${metas ? `<div class="dim" style="margin-top:6px">Comps do meta que chegam aqui:</div><div>${metas}</div>` : ""}</div></div>`;
      }).join("");
      const par = partners(t).map(([o, k]) => `<a class="tag" href="#${traitAnchor(o)}">${ti(o)}${esc(ptT(o))} · ${k} em comum</a>`).join("");
      return `<article class="combo" style="--bc:${t.kind === "band" ? bandColor(t.name) : "var(--accent)"}"><div class="band-head"><span class="bigti" style="--bc:${t.kind === "band" ? bandColor(t.name) : "#3a2030"}"><img src="${tIcon(t.name)}" alt=""></span><div><h3>${esc(ptT(t.name))}</h3><small>${t.breakpoints.join(" / ")}</small></div></div>
        ${par ? `<div class="dim">Combina com:</div><div>${par}</div>` : ""}<div class="combo-steps">${steps}</div></article>`;
    }).join("");
  }
  renderCombos();

  // ---------- capítulo 8: monte o seu time ----------
  const KEY = "livro-tft-time";
  const SAMPLE = [["DA_Kaisa19", 2], ["DA_Gragas19", 2], ["DA_Evelynn19", 2], ["DA_Neeko19", 2], ["DA_Leona19", 2], ["DA_Yuumi19", 2], ["DA_19_Ahri", 2]];
  let team, isSample = false;
  try { team = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { team = null; }
  if (!Array.isArray(team)) { team = SAMPLE.map(([id, s]) => ({ id, s })); isSample = true; }
  team = team.filter((u) => champById[u.id]);
  let bq = "";
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(team)); } catch (e) { /* sem armazenamento */ } };

  function activeTraits() {
    const ids = [...new Set(team.map((u) => u.id))];
    const out = [];
    for (const t of B.traits) {
      const m = team.filter((u) => t.members.includes(u.id));
      if (!m.length) continue;
      const uniq = [...new Set(m.map((u) => u.id))];
      const n = t.name === "K/DA" ? uniq.reduce((s, id) => s + Math.max(...m.filter((u) => u.id === id).map((u) => u.s)), 0) : uniq.length;
      const reached = t.breakpoints.filter((bp) => n >= bp);
      const next = t.breakpoints.find((bp) => n < bp);
      out.push({ t, n, cur: reached[reached.length - 1] || 0, next, missing: t.members.filter((id) => !ids.includes(id)).sort(byCost) });
    }
    return out.sort((a, b) => (b.cur > 0) - (a.cur > 0) || (a.t.kind === "unique") - (b.t.kind === "unique") || b.n - a.n);
  }
  function renderBuild() {
    const q = norm(bq.trim());
    const inTeam = new Set(team.map((u) => u.id));
    $("#pool").innerHTML = B.champions.filter((c) => !q || norm(c.name).includes(q) || c.traits.some((t) => norm(ptT(t)).includes(q) || norm(t).includes(q)))
      .sort((a, b) => a.cost - b.cost || a.name.localeCompare(b.name)).map((c) => pt(c.id, { pressed: inTeam.has(c.id) })).join("");
    $("#tcount").textContent = `· ${team.length} de 10 · nível ${Math.max(team.length, 1)}`;
    $("#sample").textContent = isSample ? "Exemplo: um time de K/DA que ficou em 1º numa partida. Clique nos campeões para trocar." : "";
    $("#team").innerHTML = team.length ? team.map((u, i) => `<div class="slot">${pt(u.id, { stars: u.s })}<div class="mini">${[1, 2, 3].map((s) => `<button data-star="${i}:${s}" aria-pressed="${u.s === s}" aria-label="${s} estrelas">${s}★</button>`).join("")}<button data-rm="${i}" aria-label="Tirar">✕</button></div></div>`).join("") : `<p class="muted">Clique nos campeões à esquerda.</p>`;
    const comps = B.comps.map((c) => ({ c, k: c.units.filter((u) => inTeam.has(u.id)).length })).filter((x) => x.k >= 3).sort((a, b) => b.k - a.k).slice(0, 3);
    $("#tcomps").innerHTML = comps.length ? `<p class="dim">Parecido com: ${comps.map((x) => `<span class="nm">${esc(compName(x.c))} (${x.k}/${x.c.units.length})</span>`).join("")}</p>` : "";
    $("#ttraits").innerHTML = activeTraits().map((a) => {
      const { t, n, cur, next } = a;
      const color = t.kind === "band" ? bandColor(t.name) : "var(--accent)";
      const unique = t.kind === "unique";
      const prog = unique ? "" : `<div class="prog">${t.breakpoints.map((bp) => `<i class="${n >= bp ? "on" : ""}" title="${bp}"></i>`).join("")}</div>`;
      const now = unique ? (T.solos[t.name] || "") : cur ? effectAt(t.name, cur) : "";
      const nxt = next && !unique ? `Próximo: <b>${next}</b>${effectAt(t.name, next) ? ` · ${esc(effectAt(t.name, next))}` : ""}` : "";
      const need = next && !unique && a.missing.length ? `<div class="need">Falta ${next - n}${t.name === "K/DA" ? " nível de estrela" : ""}. Quem completa: <span class="mates">${a.missing.slice(0, 6).map((id) => pt(id)).join("")}</span></div>` : "";
      return `<div class="tr ${cur || unique ? "" : "off"}" style="--bc:${color}"><span class="bigti" style="width:44px;height:48px;--bc:${cur || unique ? color : "#3a2030"}"><img src="${tIcon(t.name)}" alt="" style="width:26px;height:26px"></span>
        <div><b>${esc(ptT(t.name))} ${unique ? "" : `${n}${t.breakpoints.length ? ` / ${t.breakpoints.join(" / ")}` : ""}`}</b>${prog}
          ${now ? `<div>${cur || unique ? "Ativo: " : ""}${esc(now)}</div>` : `<div class="dim">Ainda não ativo.</div>`}${nxt ? `<div class="dim">${nxt}</div>` : ""}${need}</div></div>`;
    }).join("");
  }
  renderBuild();

  // ---------- glossário e fontes ----------
  $("#gloss").innerHTML = T.glossary.map(([t, d]) => `<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join("");
  $("#sources").innerHTML = T.sources.map(([l, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(l)}</a></li>`).join("");

  // ---------- eventos ----------
  document.addEventListener("click", (ev) => {
    const el = ev.target.closest("[data-c],[data-cost],[data-i],[data-cf],[data-star],[data-rm],[data-close],#bclear");
    if (!el) { if (ev.target.id === "sheet") closeSheet(); return; }
    const ds = el.dataset;
    if ("close" in ds) { closeSheet(); return; }
    if (el.id === "bclear") { team = []; isSample = false; save(); renderBuild(); return; }
    if (ds.star) { const [i, s] = ds.star.split(":").map(Number); team[i].s = s; isSample = false; save(); renderBuild(); return; }
    if (ds.rm) { team.splice(Number(ds.rm), 1); isSample = false; save(); renderBuild(); return; }
    if (ds.cost) { cf.cost = ds.cost; document.querySelectorAll("#costs .chip").forEach((b) => b.setAttribute("aria-pressed", b.dataset.cost === ds.cost)); renderChamps(); return; }
    if (ds.i) { selItem = ds.i; document.querySelectorAll(".ib").forEach((b) => b.setAttribute("aria-pressed", b.dataset.i === selItem)); renderItem(); return; }
    if (ds.cf) { comboF = ds.cf; document.querySelectorAll("#combof .chip").forEach((b) => b.setAttribute("aria-pressed", b.dataset.cf === comboF)); renderCombos(); return; }
    if (ds.c) {
      // no montador, clicar no campeão coloca ou tira do time
      if (el.closest("#pool")) {
        const i = team.findIndex((u) => u.id === ds.c);
        if (i >= 0) team.splice(i, 1); else if (team.length < 10) team.push({ id: ds.c, s: champById[ds.c].cost >= 5 ? 1 : 2 });
        isSample = false; save(); renderBuild(); return;
      }
      openChamp(ds.c);
    }
  });
  document.addEventListener("input", (ev) => {
    if (ev.target.id === "q") { cf.q = ev.target.value; renderChamps(); }
    if (ev.target.id === "bq") { bq = ev.target.value; renderBuild(); }
  });
  $("#trf").addEventListener("change", (ev) => { cf.trait = ev.target.value; renderChamps(); });
  document.addEventListener("keydown", (ev) => { if (ev.key === "Escape") closeSheet(); });
}
