// Configuração do catálogo
let paginaAtual = 1;
let ultimaBusca = 0;
let animesMostrados = null;
let consultaAtual = null;
let paginasApiCarregadas = 0;
let temMaisPaginasApi = true;
let animesElegiveisCarregados = [];
let idsAnimesElegiveis = new Set();
const ANIMES_POR_PAGINA = 20;
const animesList = document.querySelector(".anime-list");
const inputBusca = document.querySelector(".search-box input");
const btnBusca = document.querySelector(".search-box button");

const filtroGenero = document.querySelector("#filtro-genero");
const filtroStatus = document.querySelector("#filtro-status");
const filtroTipo = document.querySelector("#filtro-tipo");
const filtroOrdem = document.querySelector("#filtro-ordem");
const filtroNota = document.querySelector("#filtro-avaliacao");
const filtroAno = document.querySelector("#filtro-ano");
const botaoLimparFiltros = document.querySelector("#limpar-filtros");
const containerFiltros = document.querySelector(".filtros");
const painelOpcoes = document.querySelector("#filtro-opcoes");
const gatilhosFiltros = new Map();
let filtroAberto = null;

const btnAnterior = document.querySelector("#btn-anterior");
const btnProximo = document.querySelector("#btn-proximo");
const txtPagina = document.querySelector("#numero-pagina");
const params = new URLSearchParams(window.location.search);
const pesquisaUrl = params.get("search");
const generoUrl = params.get("genero");
const colecao = params.get("colecao");

const colecoes = {
    alta: {
        titulo: "collection.alta",
        descricao: "collectionDescription.alta",
        rota: "/top/anime"
    },
    lancamentos: {
        titulo: "collection.lancamentos",
        descricao: "collectionDescription.lancamentos",
        rota: "/seasons/now"
    },
        filmes: {
        titulo: "collection.filmes",
        descricao: "collectionDescription.filmes",
        rota: "/top/anime",
        tipo: "movie"
    },
    recomendados: {
        titulo: "collection.recomendados",
        descricao: "collectionDescription.recomendados",
        rota: "/recommendations/anime"
    }
};

const colecaoAtual = colecoes[colecao] || null;
// Título da coleção
if (colecaoAtual) {
    document.querySelector("#catalog-title").textContent = textoUI(colecaoAtual.titulo);
    document.querySelector("#description-catalog").textContent = textoUI(colecaoAtual.descricao);
}

if (colecaoAtual) {
    document.querySelector(".filtros").hidden = true;
}


function montarUrlBusca(termo, paginaApi) {
    const usarColecao = colecaoAtual && !termo;

    if (usarColecao) {
        const consulta = new URLSearchParams({
            limit: String(ANIMES_POR_PAGINA),
            page: String(paginaApi),
            sfw: "true"
        });
        if (colecaoAtual.tipo) consulta.set("type", colecaoAtual.tipo);
        return `${colecaoAtual.rota}?${consulta}`;
    }

    const consulta = new URLSearchParams({
        limit: String(ANIMES_POR_PAGINA),
        page: String(paginaApi),
        sfw: "true"
    });

    if (termo) consulta.set("q", termo);
    if (filtroTipo.value !== "todos") consulta.set("type", filtroTipo.value);
    if (filtroStatus.value !== "todos") consulta.set("status", filtroStatus.value);
    const generosSelecionados = [...filtroGenero.selectedOptions]
        .filter(opcao => opcao.value !== "todos")
        .map(opcao => opcao.value);
    if (generosSelecionados.length > 0) consulta.set("genres", generosSelecionados.join(","));
    if (filtroNota && filtroNota.value !== "todos") {
        const [notaMinima, notaMaxima] = filtroNota.value.split("-");
        consulta.set("min_score", notaMinima);
        consulta.set("max_score", notaMaxima);
    }
    if (filtroAno && filtroAno.value !== "todos") {
        consulta.set("start_date", `${filtroAno.value}-01-01`);
        consulta.set("end_date", `${filtroAno.value}-12-31`);
    }

    if (filtroOrdem.value !== "padrao") {
        const valor = filtroOrdem.value;
        const corte = valor.lastIndexOf("-");
        const coluna = valor.slice(0, corte).replace(/-/g, "_");
        const ordem = valor.slice(corte + 1);
        consulta.set("order_by", coluna);
        consulta.set("sort", ordem);
    }

    return `/anime?${consulta}`;
}

// Buscar animes
async function buscarAnimes(termo = "", pagina = 1) {
    animesList.innerHTML = `<p class="loading">${textoUI("ui.loading")}</p>`;
    paginaAtual = pagina;
    const minhaBusca = ++ultimaBusca;
    const usarColecao = colecaoAtual && !termo;
    const consultaKeyUrl = new URL(
        montarUrlBusca(termo, 1),
        window.location.href
    );
    consultaKeyUrl.searchParams.delete("page");
    const consultaKey = consultaKeyUrl.href;

    if (consultaKey !== consultaAtual) {
        consultaAtual = consultaKey;
        paginasApiCarregadas = 0;
        temMaisPaginasApi = true;
        animesElegiveisCarregados = [];
        idsAnimesElegiveis = new Set();
    }

    try {
        const quantidadeNecessaria = pagina * ANIMES_POR_PAGINA;

        while (
            animesElegiveisCarregados.length < quantidadeNecessaria
            && temMaisPaginasApi
        ) {
            const paginaApi = paginasApiCarregadas + 1;
            const json = await tenraiFetch(montarUrlBusca(termo, paginaApi));
            if (minhaBusca !== ultimaBusca) return;

            const resultados = usarColecao && colecao === "recomendados"
                ? normalizarRecomendacoes(json.data)
                : json.data;

            if (usarColecao && colecao === "recomendados") {
                await completarDadosAnimes(resultados);
            }

            let metadadosAnilist = {};

            try {
                metadadosAnilist = await buscarMetadadosAnilist(
                    resultados.map(anime => anime.mal_id)
                );
            } catch (erro) {
                console.warn("Failed to load anime metadata:", erro);
            }

            if (minhaBusca !== ultimaBusca) return;

            filtrarAnimesElegiveis(resultados, metadadosAnilist).forEach(anime => {
                if (idsAnimesElegiveis.has(anime.mal_id)) return;
                idsAnimesElegiveis.add(anime.mal_id);
                animesElegiveisCarregados.push(anime);
            });

            paginasApiCarregadas = paginaApi;
            temMaisPaginasApi = Boolean(json.pagination?.has_next_page)
                && resultados.length > 0;
        }

        if (minhaBusca !== ultimaBusca) return;
        const inicio = (pagina - 1) * ANIMES_POR_PAGINA;
        mostrarAnimes(
            animesElegiveisCarregados.slice(inicio, inicio + ANIMES_POR_PAGINA)
        );
        const temProximaPagina = animesElegiveisCarregados.length > quantidadeNecessaria
            || temMaisPaginasApi;
        configurarBotoes(temProximaPagina, termo);

    } catch (error) {
        if (minhaBusca !== ultimaBusca) return;
        console.error("API request failed:", error);
        animesList.innerHTML = `<p class="mensagem-api">${textoUI("ui.failedAnime")}</p>`;
    }

}

// Resultados
function normalizarRecomendacoes(lista) {
    const vistos = new Set();

    return (lista || [])
        .flatMap(item => Array.isArray(item.entry) ? item.entry : [item])
        .filter(anime => {
            if (!anime?.mal_id || vistos.has(anime.mal_id)) return false;
            vistos.add(anime.mal_id);
            return true;
        });
}

function mostrarAnimes(lista) {
    animesMostrados = lista;
    animesList.innerHTML = "";
    if (!lista || lista.length === 0) {
        animesList.innerHTML = `<p class="mensagem-api">${textoUI("ui.noAnime")}</p>`;
        return;
    }

    lista.forEach(anime => {
        const ehFilme = String(anime.type || "").trim().toLowerCase() === "movie";

        const badgeEpisodios = ehFilme ? "" : `
                <span class="poster-eps" data-episodes="${anime.episodes ?? "?"}">
                    ${anime.episodes ?? "?"} ${textoUI("ui.episodes")}
                </span>`;

        animesList.innerHTML += `
            <div class="poster-card" onclick="abrirDetalhes(${anime.mal_id})">
                <div class="poster-visual">
                    <img
                        src="${anime.images?.jpg?.large_image_url || anime.images?.jpg?.image_url || ""}"
                        alt="${escaparHTML(anime.title)}"
                    >

                    <span class="poster-tipo">
                        ${escaparHTML(textoTipoAnime(anime.type))}
                    </span>

                    <span class="poster-nota">
                        <svg width="20" height="20" viewBox="0 0 24 24"
                             fill="none" stroke="currentColor" stroke-width="2"
                             stroke-linecap="round" stroke-linejoin="round"
                             aria-hidden="true">
                            <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9Z"/>
                        </svg>

                        ${anime.score == null ? "—" : Number(anime.score).toFixed(2)}
                    </span>

                    ${badgeEpisodios}
                </div>

                <div class="poster-footer">
                    <h3>${escaparHTML(anime.title)}</h3>
                </div>
            </div>
        `;
    });
}

document.addEventListener("animax-language-change", () => {
    if (colecaoAtual) {
        document.querySelector("#catalog-title").textContent = textoUI(colecaoAtual.titulo);
        document.querySelector("#description-catalog").textContent = textoUI(colecaoAtual.descricao);
    }

    if (animesMostrados) mostrarAnimes(animesMostrados);
    atualizarGatilhosFiltros();
});

function abrirDetalhes(id) {
    window.location.href = `detalhes.html?id=${id}`;
}

// Paginação
function configurarBotoes(temProximaPagina, termo) {
    txtPagina.value = paginaAtual;

    btnAnterior.style.visibility = paginaAtual > 1 ? "visible" : "hidden";
    btnAnterior.onclick = () => buscarAnimes(termo, paginaAtual - 1);

    btnProximo.style.visibility = temProximaPagina ? "visible" : "hidden";
    btnProximo.onclick = () => buscarAnimes(termo, paginaAtual + 1);

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

txtPagina.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
        let novaPagina = parseInt(txtPagina.value, 10);

        if (novaPagina > 0) {
            buscarAnimes(inputBusca.value, novaPagina);
        } else {
            alert("Enter a valid page number.");
            txtPagina.value = paginaAtual;
        }
    }
});

btnBusca.addEventListener("click", () => {
    buscarAnimes(inputBusca.value, 1);
});

inputBusca.addEventListener("keypress", (e) => {
    if (e.key === "Enter") buscarAnimes(inputBusca.value, 1);
});


// Filtros
const filtros = [filtroGenero, filtroStatus, filtroTipo, filtroOrdem, filtroNota, filtroAno];
filtros.forEach(el => {
    if (el) {
        el.addEventListener("change", () => buscarAnimes(inputBusca.value, 1));
    }
});

botaoLimparFiltros.addEventListener("click", () => {
    filtros.forEach(filtro => {
        filtro.value = "todos";
    });
    inputBusca.value = "";

    const url = new URL(window.location.href);
    url.searchParams.delete("search");
    url.searchParams.delete("genero");
    window.history.replaceState({}, "", url);

    atualizarGatilhosFiltros();
    buscarAnimes("", 1);
});

if (generoUrl && [...filtroGenero.options].some(opcao => opcao.value === generoUrl)) {
    filtroGenero.value = generoUrl;
}


// Opções dos filtros
function atualizarGatilhosFiltros() {
    filtros.forEach(filtro => {
        const gatilho = gatilhosFiltros.get(filtro);
        if (gatilho) gatilho.querySelector("span").textContent = textoSelecionado(filtro);
    });
}

function textoSelecionado(filtro) {
    const selecionadas = [...filtro.selectedOptions]
        .filter(opcao => opcao.value !== "todos");

    if (filtro.multiple && selecionadas.length) {
        return selecionadas.map(opcao => opcao.textContent).join(", ");
    }

    return filtro.selectedOptions[0]?.textContent || "All";
}

function fecharOpcoes() {
    painelOpcoes.hidden = true;
    if (filtroAberto) gatilhosFiltros.get(filtroAberto)?.setAttribute("aria-expanded", "false");
    filtroAberto = null;
}

filtros.forEach(filtro => {
    const campo = filtro.closest(".filtro-campo");
    const rotulo = campo.querySelector("label").textContent.trim();
    const gatilho = document.createElement("button");

    gatilho.type = "button";
    gatilho.className = "filtro-trigger";
    gatilho.setAttribute("aria-label", rotulo);
    gatilho.setAttribute("aria-haspopup", "listbox");
    gatilho.setAttribute("aria-expanded", "false");
    gatilho.innerHTML = "<span></span>";
    campo.append(gatilho);
    filtro.hidden = true;
    gatilhosFiltros.set(filtro, gatilho);

    gatilho.addEventListener("click", () => {
        if (filtroAberto === filtro) {
            fecharOpcoes();
            return;
        }

        filtroAberto = filtro;
        painelOpcoes.replaceChildren();
        filtro.setAttribute("aria-label", rotulo);

        [...filtro.options].forEach(opcao => {
            const item = document.createElement("button");
            item.type = "button";
            item.className = "filtro-opcao";
            item.setAttribute("role", "option");
            item.setAttribute("aria-selected", String(opcao.selected));
            item.textContent = opcao.textContent;
            item.addEventListener("click", () => {
                if (filtro === filtroGenero) {
                    const opcaoTodos = [...filtro.options].find(item => item.value === "todos");

                    if (opcao.value === "todos") {
                        [...filtro.options].forEach(item => {
                            item.selected = item.value === "todos";
                        });
                    } else {
                        opcaoTodos.selected = false;
                        opcao.selected = !opcao.selected;

                        const algumGeneroSelecionado = [...filtro.options]
                            .some(item => item.value !== "todos" && item.selected);
                        if (!algumGeneroSelecionado) opcaoTodos.selected = true;
                    }

                    [...painelOpcoes.querySelectorAll(".filtro-opcao")].forEach((botao, indice) => {
                        botao.setAttribute("aria-selected", String(filtro.options[indice].selected));
                    });
                    gatilho.querySelector("span").textContent = textoSelecionado(filtro);
                } else {
                    filtro.value = opcao.value;
                    filtro.dispatchEvent(new Event("change", { bubbles: true }));
                    fecharOpcoes();
                    gatilho.focus();
                }

                if (filtro === filtroGenero) {
                    filtro.dispatchEvent(new Event("change", { bubbles: true }));
                }
            });
            painelOpcoes.append(item);
        });

        filtros.forEach(outro => gatilhosFiltros.get(outro)?.setAttribute("aria-expanded", String(outro === filtro)));
        const area = containerFiltros.getBoundingClientRect();
        const areaGatilho = gatilho.getBoundingClientRect();
        painelOpcoes.style.setProperty("--filtro-menu-left", `${areaGatilho.left - area.left}px`);
        painelOpcoes.style.setProperty("--filtro-menu-width", `${areaGatilho.width}px`);
        painelOpcoes.hidden = false;
        painelOpcoes.querySelector(".filtro-opcao")?.focus();
    });

    filtro.addEventListener("change", () => {
        gatilho.querySelector("span").textContent = textoSelecionado(filtro);
    });
});

document.addEventListener("click", evento => {
    if (!containerFiltros.contains(evento.target)) fecharOpcoes();
});

document.addEventListener("keydown", evento => {
    if (evento.key === "Escape" && !painelOpcoes.hidden) {
        const gatilhoAberto = gatilhosFiltros.get(filtroAberto);
        fecharOpcoes();
        gatilhoAberto?.focus();
    }
});

atualizarGatilhosFiltros();

if (pesquisaUrl) {
    inputBusca.value = pesquisaUrl;
    buscarAnimes(pesquisaUrl, 1);
} else {
    buscarAnimes("", 1);
}
