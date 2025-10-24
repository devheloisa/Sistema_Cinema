function getData(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function setData(key, arr) {
  localStorage.setItem(key, JSON.stringify(arr));
}


function genId(prefix) {
  return `${prefix}_${Date.now()}_${Math.floor(Math.random() * 100000)}`;
}

// ---------- População dinâmica de <select> ----------


function populateSelect(selectEl, dataArr, getValue, getLabel, placeholder = "Selecione...") {
  if (!selectEl) return;
  selectEl.innerHTML = "";


  const opt0 = document.createElement("option");
  opt0.disabled = true;
  opt0.selected = true;
  opt0.textContent = placeholder;
  selectEl.appendChild(opt0);

  dataArr.forEach(item => {
    const opt = document.createElement("option");
    opt.value = String(getValue(item));
    opt.textContent = String(getLabel(item));
    selectEl.appendChild(opt);
  });

  console.log(`[populateSelect] #${selectEl.id} -> ${dataArr.length} opções`);
}


function getQueryParam(name) {
  const url = new URL(window.location.href);
  return url.searchParams.get(name);
}


function formatDateTime(iso) {
  if (!iso) return "-";
  return iso.replace("T", " ");
}

// ---------- FILMES ----------

function salvarFilme(e) {
  if (e && e.preventDefault) e.preventDefault();

  const titulo = (document.getElementById("idTitulo")?.value || "").trim();
  const genero = document.getElementById("idGenero")?.value;
  const descricao = (document.getElementById("idDescricao")?.value || "").trim();
  const classificacao = document.getElementById("idClassificacao")?.value;
  const duracao = (document.getElementById("idDuracao")?.value || "").trim();
  const estreia = document.getElementById("idEstreia")?.value;

  if (!titulo) return alert("Informe o título.");
  if (!genero || genero.includes("Selecione")) return alert("Informe o gênero.");
  if (!descricao) return alert("Informe a descrição.");
  if (!classificacao || classificacao.includes("Selecione")) return alert("Informe a classificação.");
  if (!duracao) return alert("Informe a duração.");
  if (!estreia) return alert("Informe a data de estreia.");

  const filmes = getData("filmes");
  filmes.push({
    id: genId("filme"),
    titulo,
    genero,
    descricao,
    classificacao,
    duracaoMin: Number(duracao),
    estreia 
  });
  setData("filmes", filmes);

  alert("Filme salvo!");
 
  document.getElementById("idTitulo").value = "";
  document.getElementById("idGenero").selectedIndex = 0;
  document.getElementById("idDescricao").value = "";
  document.getElementById("idClassificacao").selectedIndex = 0;
  document.getElementById("idDuracao").value = "";
  document.getElementById("idEstreia").value = "";
}

// ---------- SALAS ----------

function salvarSala(e) {
  if (e && e.preventDefault) e.preventDefault();

  const nome = (document.getElementById("idNomeSala")?.value || "").trim();
  const capacidade = (document.getElementById("idCapacidade")?.value || "").trim();
  const tipo = document.getElementById("idTipoSala")?.value;

  if (!nome) return alert("Informe o nome da sala.");
  if (!capacidade) return alert("Informe a capacidade.");
  if (!tipo || tipo.includes("Selecione")) return alert("Informe o tipo.");

  const salas = getData("salas");
  salas.push({
    id: genId("sala"),
    nome,
    capacidade: Number(capacidade),
    tipo
  });
  setData("salas", salas);

  alert("Sala salva!");
  document.getElementById("idNomeSala").value = "";
  document.getElementById("idCapacidade").value = "";
  document.getElementById("idTipoSala").selectedIndex = 0;
}

// ---------- SESSÕES ----------

function salvarSessao(e) {
  if (e && e.preventDefault) e.preventDefault();

  const filmeId = document.getElementById("idFilme")?.value;
  const salaId = document.getElementById("idSala")?.value;
  const dataHora = document.getElementById("idDataHora")?.value; 
  const preco = (document.getElementById("idPreco")?.value || "").trim();
  const idioma = document.getElementById("idIdioma")?.value;
  const formato = document.getElementById("idFormato")?.value;

  if (!filmeId || filmeId.includes("Selecione")) return alert("Selecione o filme.");
  if (!salaId || salaId.includes("Selecione")) return alert("Selecione a sala.");
  if (!dataHora) return alert("Informe data e hora.");
  if (!preco) return alert("Informe o preço.");
  if (!idioma) return alert("Informe o idioma.");
  if (!formato) return alert("Informe o formato.");

  const sessoes = getData("sessoes");
  sessoes.push({
    id: genId("sessao"),
    filmeId,
    salaId,
    dataHoraISO: dataHora, 
    preco: Number(preco),
    idioma,
    formato
  });
  setData("sessoes", sessoes);

  alert("Sessão salva!");
  document.getElementById("idFilme").selectedIndex = 0;
  document.getElementById("idSala").selectedIndex = 0;
  document.getElementById("idDataHora").value = "";
  document.getElementById("idPreco").value = "";
  document.getElementById("idIdioma").selectedIndex = 0;
  document.getElementById("idFormato").selectedIndex = 0;
}

// Popula selects de Filme e Sala na página de Cadastro de Sessões
function initCadastroSessoes() {
  const selFilme = document.getElementById("idFilme");
  const selSala  = document.getElementById("idSala");
  const btnSalvar = document.getElementById("btnSalvarSessao");
  if (!selFilme || !selSala) {
    console.warn('[initCadastroSessoes] selects não encontrados no DOM');
    return;
  }

  const filmes = getData("filmes");
  const salas  = getData("salas");
  console.log('[initCadastroSessoes] filmes:', filmes.length, 'salas:', salas.length);

  populateSelect(
    selFilme,
    filmes,
    f => f.id,
    f => `${f.titulo} (${f.classificacao})`,
    "Selecione o filme"
  );

  populateSelect(
    selSala,
    salas,
    s => s.id,
    s => `${s.nome} - ${s.tipo} (${s.capacidade} lugares)`,
    "Selecione a sala"
  );

  if (filmes.length === 0 || salas.length === 0) {
    alert("Cadastre pelo menos 1 FILME e 1 SALA antes de criar sessões.");
    if (btnSalvar) btnSalvar.disabled = true;
  } else {
    if (btnSalvar) btnSalvar.disabled = false;
  }
}


// ---------- LISTAGEM DE SESSÕES ----------

function renderSessoes() {
  const tbody = document.getElementById("tabelaSessoes");
  if (!tbody) return;

  const filmes = getData("filmes");
  const salas = getData("salas");
  const sessoes = getData("sessoes");


  const findFilme = id => filmes.find(f => f.id === id);
  const findSala  = id => salas.find(s => s.id === id);

  tbody.innerHTML = "";

  sessoes.forEach(sessao => {
    const filme = findFilme(sessao.filmeId);
    const sala  = findSala(sessao.salaId);

    const tr = tbody.insertRow();
    tr.insertCell(0).textContent = filme ? filme.titulo : "(Filme removido)";
    tr.insertCell(1).textContent = sala ? sala.nome : "(Sala removida)";
    tr.insertCell(2).textContent = formatDateTime(sessao.dataHoraISO);
    tr.insertCell(3).textContent = `${sessao.idioma} / ${sessao.formato}`;
    tr.insertCell(4).textContent = `R$ ${sessao.preco.toFixed(2)}`;

    const tdAcoes = tr.insertCell(5);
    const btn = document.createElement("a");
    btn.className = "btn btn-sm btn-success";
    btn.textContent = "Comprar Ingresso";
  
    btn.href = `./venda-ingressos.html?sessaoId=${encodeURIComponent(sessao.id)}`;
    tdAcoes.appendChild(btn);
  });
}

// ---------- VENDA DE INGRESSOS ----------

function initVendaIngressos() {
  const selSessao = document.getElementById("idSessao");
  if (!selSessao) return;

  const filmes = getData("filmes");
  const salas = getData("salas");
  const sessoes = getData("sessoes");

  const labelSessao = (sessao) => {
    const filme = filmes.find(f => f.id === sessao.filmeId);
    const sala  = salas.find(s => s.id === sessao.salaId);
    const t = filme ? filme.titulo : "(Filme removido)";
    const s = sala ? sala.nome : "(Sala removida)";
    return `${t} • ${s} • ${formatDateTime(sessao.dataHoraISO)} • ${sessao.idioma}/${sessao.formato} • R$ ${sessao.preco.toFixed(2)}`;
  };

  populateSelect(selSessao, sessoes, s => s.id, s => labelSessao(s), "Selecione a sessão");


  const sessaoIdURL = getQueryParam("sessaoId");
  if (sessaoIdURL) {
    for (let i = 0; i < selSessao.options.length; i++) {
      if (selSessao.options[i].value === sessaoIdURL) {
        selSessao.selectedIndex = i;
        break;
      }
    }
  }
}

function salvarIngresso(e) {
  if (e && e.preventDefault) e.preventDefault();

  const sessaoId = document.getElementById("idSessao")?.value;
  const cliente  = (document.getElementById("idCliente")?.value || "").trim();
  const cpf      = (document.getElementById("idCPF")?.value || "").trim();
  const assento  = (document.getElementById("idAssento")?.value || "").trim();
  const pagamento= document.getElementById("idPagamento")?.value;

  if (!sessaoId || sessaoId.includes("Selecione")) return alert("Selecione a sessão.");
  if (!cliente) return alert("Informe o nome do cliente.");
  if (!cpf) return alert("Informe o CPF.");
  if (!assento) return alert("Informe o assento.");

  const ingressos = getData("ingressos");
  ingressos.push({
    id: genId("ingresso"),
    sessaoId,
    cliente,
    cpf,
    assento,
    pagamento
  });
  setData("ingressos", ingressos);

  alert("Venda registrada!");
  document.getElementById("idSessao").selectedIndex = 0;
  document.getElementById("idCliente").value = "";
  document.getElementById("idCPF").value = "";
  document.getElementById("idAssento").value = "";
  document.getElementById("idPagamento").selectedIndex = 0;
}

// Chamado ao carregar o script em qualquer página
(function bootstrapCinema() {
  if (document.getElementById("idFilme") && document.getElementById("idSala")) {
    initCadastroSessoes();
  }
  if (document.getElementById("tabelaSessoes")) {
    renderSessoes();
  }
  if (document.getElementById("idSessao")) {
    initVendaIngressos();
  }
})();
