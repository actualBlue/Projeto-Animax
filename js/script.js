// Destaques
let animesDestaques = [];
let animeAtual = 0;
let animeMostradoAgora = null;
let trocaDestaqueAtual = 0;
let intervaloDestaques;

const banner = document.querySelector("#destaques");
const indicadoresBanner = document.querySelector("#banner-indicadores");
const titulo = document.querySelector("#titulo");
const ano = document.querySelector("#ano");
const episodios = document.querySelector("#episodios");
const avaliacao = document.querySelector("#avaliacao");
const genero = document.querySelector("#anime-generos");
const descricao = document.querySelector("#descricao");
const btnDetalhes = document.querySelector("#btn-detalhes");


async function carregarAnimesDestaques() {
    try {
        const [lancamentos, emAlta] = await Promise.all([
            tenraiFetch("/seasons/now?limit=25&sfw=true"),
            tenraiFetch("/top/anime?filter=airing&limit=25&sfw=true")
        ]);
        const candidatosLancamentos = lancamentos.data.map(anime => ({
            ...anime,
            categoriaBanner: "banner.newRelease"
        }));
        const candidatosEmAlta = emAlta.data.map(anime => ({
            ...anime,
            categoriaBanner: "banner.trending"
        }));
        const candidatos = [...candidatosLancamentos, ...candidatosEmAlta];
        let metadadosAnilist = {};

        try {
            metadadosAnilist = await buscarMetadadosAnilist(
                candidatos.map(anime => anime.mal_id)
            );
        } catch (erro) {
            console.warn("Failed to load anime metadata:", erro);
        }

        const animesElegiveis = filtrarAnimesElegiveis(candidatos, metadadosAnilist);
        const animesLancamentos = animesElegiveis
            .filter(anime => anime.categoriaBanner === "banner.newRelease")
            .slice(0, 5);
        const idsLancamentos = new Set(animesLancamentos.map(anime => anime.mal_id));
        const animesEmAlta = animesElegiveis
            .filter(anime => anime.categoriaBanner === "banner.trending")
            .filter(anime => !idsLancamentos.has(anime.mal_id))
            .slice(0, 5);
        const animesSelecionados = [...animesLancamentos, ...animesEmAlta];

        for (let i = animesSelecionados.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [animesSelecionados[i], animesSelecionados[j]] = [
                animesSelecionados[j],
                animesSelecionados[i]
            ];
        }

        animesDestaques = animesSelecionados.map(function(anime) {
            return {
                id: anime.mal_id,
                categoriaBanner: anime.categoriaBanner,
                titulo: anime.title,
                ano: anime.year || "N/A",
                episodios: anime.episodes,
                avaliacao: anime.score ? `${anime.score}` : "N/A",
                tipo: anime.type,
                generos: anime.genres.map(function(genero) {
                    return genero.name;
                }),

                descricao: (anime.synopsis || "").replace("[Written by MAL Rewrite]", "").trim(),
                imagem: metadadosAnilist[anime.mal_id]?.bannerImage
                    || anime.trailer?.images?.maximum_image_url
                    || anime.images.jpg.large_image_url
            };
        });

        indicadoresBanner.replaceChildren(
            ...animesDestaques.map((anime, indice) => {
                const indicador = document.createElement("button");
                indicador.type = "button";
                indicador.className = "banner-indicador";
                indicador.dataset.animeTitle = anime.titulo;
                indicador.setAttribute("aria-label", `${textoUI("banner.show")} ${anime.titulo}`);
                indicador.setAttribute("aria-pressed", "false");
                indicador.addEventListener("click", () => {
                    trocarAnimeDestaques(indice);
                    reiniciarIntervaloDestaques();
                });
                return indicador;
            })
        );

        trocarAnimeDestaques();
        reiniciarIntervaloDestaques();
    } catch (erro) {
        console.error("Failed to load anime:", erro);
    }
}

function reiniciarIntervaloDestaques() {
    clearInterval(intervaloDestaques);
    intervaloDestaques = setInterval(trocarAnimeDestaques, 10000);
}

function carregarImagem(url) {
    return new Promise(resolve => {
        const img = new Image();
        img.onload = img.onerror = resolve;
        img.src = url;
    });
}

async function trocarAnimeDestaques(indice = animeAtual) {
    if (animesDestaques.length === 0) return;

    const anime = animesDestaques[indice];
    if (!anime) return;

    const troca = ++trocaDestaqueAtual;
    animeAtual = (indice + 1) % animesDestaques.length;

    await carregarImagem(anime.imagem);
    if (troca !== trocaDestaqueAtual) return;

    animeMostradoAgora = anime;
    const imagemAntiga = banner.style.backgroundImage;
    const animar = imagemAntiga &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (animar) {
        banner.style.isolation = "isolate";

        const antiga = document.createElement("div");
        antiga.style.cssText = `
            position: absolute;
            inset: 0;
            z-index: -1;
            background-image: ${imagemAntiga};
            background-size: cover;
            background-position: center;
            pointer-events: none;
        `;
        banner.prepend(antiga);

        antiga.animate(
            [{ opacity: 1 }, { opacity: 0 }],
            { duration: 1000, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" }
        ).finished.then(() => antiga.remove());
    }

    banner.style.backgroundImage = `url("${anime.imagem}")`;

    titulo.textContent = anime.titulo;
    ano.textContent = anime.ano;
    episodios.textContent = anime.episodios == null
        ? textoUI("ui.unknown")
        : `${anime.episodios} ${textoUI("ui.episodes")}`;
    avaliacao.textContent = anime.avaliacao;
    descricao.textContent = anime.descricao;
    document.querySelector("#tipo-banner").textContent = textoTipoAnime(anime.tipo);
    document.querySelector("#ranking-banner").textContent = textoUI(anime.categoriaBanner);

    if (document.documentElement.lang === "pt" && anime.descricao) {
        traduzirTexto(anime.descricao)
            .then(descricaoTraduzida => {
                if (animeMostradoAgora?.id === anime.id
                    && document.documentElement.lang === "pt") {
                    descricao.textContent = descricaoTraduzida;
                }
            })
            .catch(erro => console.warn(`Não foi possível traduzir ${anime.titulo}:`, erro));
    }

    genero.innerHTML = "";
    anime.generos.forEach(function (generoAtual) {
        genero.innerHTML += `<span class="genero-item">${textoTermoAnime(generoAtual)}</span>`;
    });

    indicadoresBanner.querySelectorAll(".banner-indicador").forEach((indicador, posicao) => {
        const ativo = posicao === indice;
        indicador.classList.toggle("ativo", ativo);
        indicador.setAttribute("aria-pressed", String(ativo));
    });

    const conteudo = banner.querySelector(".content");
    conteudo.classList.remove("entrando");
    void conteudo.offsetWidth;
    conteudo.classList.add("entrando");
}

carregarAnimesDestaques();


btnDetalhes.addEventListener("click", function () {
    window.location.href = `detalhes.html?id=${animeMostradoAgora.id}`;
});

// Listas de animes

const trendingList = document.querySelector("#trending-list");
const launchList = document.querySelector("#launch-list");
const ratedList = document.querySelector("#rate-list");
const parecidosList = document.querySelector("#parecidos-list");
const fantasyList = document.querySelector("#fantasy-list");
const actionList = document.querySelector("#action-list");


function resolverItemAnime(anime) {
    if (!anime) return null;
    if (Array.isArray(anime.entry)) return anime.entry[0] || null;
    if (anime.entry) return anime.entry;
    return anime;
}

function abrirDetalhes(id) {
    window.location.href = `detalhes.html?id=${id}`;
}

document.addEventListener("animax-language-change", () => {
    if (animeMostradoAgora) {
        trocarAnimeDestaques(animesDestaques.indexOf(animeMostradoAgora));
    }

    document.querySelectorAll(".banner-indicador").forEach(indicador => {
        indicador.setAttribute(
            "aria-label",
            `${textoUI("banner.show")} ${indicador.dataset.animeTitle}`
        );
    });

    document.querySelectorAll(".poster-eps[data-episodes]").forEach(etiqueta => {
        etiqueta.textContent = `${etiqueta.dataset.episodes} ${textoUI("ui.episodes")}`;
    });

    document.querySelectorAll(".poster-tipo[data-anime-type]").forEach(etiqueta => {
        etiqueta.textContent = textoTipoAnime(etiqueta.dataset.animeType);
    });

    document.querySelectorAll(".setas-categoria").forEach(controles => {
        const [anterior, proximo] = controles.querySelectorAll("button");
        anterior.setAttribute("aria-label", textoUI("button.previous"));
        proximo.setAttribute("aria-label", textoUI("button.next"));
    });
});

const searchInput = document.querySelector(".search-box input");
const searchButton = document.querySelector(".search-box button");

// Busca
function irParaCatalogo() {
    const pesquisa = searchInput.value.trim();

    if (pesquisa === "") return;

    window.location.href = `catalogo.html?search=${encodeURIComponent(pesquisa)}`;
}

searchButton.addEventListener("click", irParaCatalogo);

searchInput.addEventListener("keydown", (evento) => {
    if (evento.key === "Enter") {
        irParaCatalogo()
    }
});

async function carregarCategoria(url, lista, classeCard, dadosProntos = null) {

    lista.innerHTML = `<p class="mensagem-api">${textoUI("ui.loadingAnime")}</p>`;
    
    try {
        const dados = dadosProntos ?? await tenraiFetch(url);

        lista.innerHTML = "";

        const listaAnimes = dados.data;

            if (listaAnimes.length === 0) {
                lista.innerHTML = `
                <p class="mensagem-api">${textoUI("ui.noRecommendations")}</p>
                `;
                return
            }

        listaAnimes.forEach((anime) => {

            const item = resolverItemAnime(anime) ?? anime;

            const ehFilme = String(item.type || "").trim().toLowerCase() === "movie";

            const badgeEpisodios = ehFilme ? "" : `
                <span class="poster-eps" data-episodes="${item.episodes == null ? "-" : Number(item.episodes)}">${item.episodes == null ? "-" : Number(item.episodes)} ${textoUI("ui.episodes")}
                </span>`;

            lista.innerHTML += `
            <div class="${classeCard} poster-card" onclick="abrirDetalhes(${item.mal_id})">

            <div class="poster-visual">
                <img src="${item.images.jpg.large_image_url}" alt="${escaparHTML(item.title)}">
                
                <span class="poster-tipo" data-anime-type="${escaparHTML(item.type || "")}">
                    ${escaparHTML(textoTipoAnime(item.type))}
                </span>

                <span class="poster-nota">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-star preview-icon"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/></svg> ${item.score == null ? "-" : Number(item.score).toFixed(2)}
                </span>
                ${badgeEpisodios}

            </div>

            <div class="poster-footer">
                <h3>${escaparHTML(item.title)}</h3>
            </div>

        </div>
    `;

});
    
    } catch(erro) {

        lista.innerHTML = `
        <p class="mensagem-api">
            ${erro && erro.status === 429 ? textoUI("ui.tooManyRequests") : textoUI("ui.failedAnime")}
        </p>`;
        console.log(erro)
    }
}

// Carrossel de categorias
async function criarNavegacaoCategoria({
    url,
    lista,
    classeCard,
    cabecalho,
    quantidade,
    posicao = ""
}) {
    const areaTitulo = lista
        .closest("section")
        .querySelector(cabecalho);

    const controles = document.createElement("div");
    controles.className = `setas-categoria ${posicao}`;

    controles.innerHTML = `
        <button type="button" aria-label="${textoUI("button.previous")}" disabled>‹</button>
        <button type="button" aria-label="${textoUI("button.next")}" disabled>›</button>
    `;

    areaTitulo.append(controles);

    const [anterior, proximo] = controles.querySelectorAll("button");

    lista.innerHTML = `<p class="mensagem-api">${textoUI("ui.loading")}</p>`;

    try {
        const dados = await tenraiFetch(url);

        const ids = new Set();
        let animes = [];
        const resultados = (dados.data || []).flatMap(anime =>
            Array.isArray(anime.entry) ? anime.entry : [resolverItemAnime(anime)]
        );

        resultados.forEach(item => {
            if (!item || item.mal_id == null || ids.has(item.mal_id)) return;

            ids.add(item.mal_id);
            animes.push(item);
        });

        if ((dados.data || []).some(item => Array.isArray(item.entry))) {
            await completarDadosAnimes(animes);
        }

        let metadadosAnilist = {};

        try {
            metadadosAnilist = await buscarMetadadosAnilist(
                animes.map(anime => anime.mal_id)
            );
        } catch (erro) {
            console.warn("Failed to load anime metadata:", erro);
        }

        animes = filtrarAnimesElegiveis(animes, metadadosAnilist);

        let pagina = 0;
        let carregando = false;

        const ultimaPagina = Math.max(
            0,
            Math.ceil(animes.length / quantidade) - 1
        );

        async function mostrarPagina(direcao = 0) {
            carregando = true;
            anterior.disabled = true;
            proximo.disabled = true;

            const animar = direcao !== 0 &&
                !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

            lista.style.minHeight = `${lista.offsetHeight}px`;

            try {
                if (animar) {
                    await lista.animate(
                        [
                            { opacity: 1, transform: "translateX(0)" },
                            {
                                opacity: 0,
                                transform: `translateX(${-direcao * 40}px)`
                            }
                        ],
                        {
                            duration: 160,
                            easing: "ease-in",
                            fill: "forwards"
                        }
                    ).finished;
                }

                const inicio = pagina * quantidade;

                await carregarCategoria(
                    url,
                    lista,
                    classeCard,
                    {
                        data: animes.slice(inicio, inicio + quantidade)
                    }
                );

                lista.scrollLeft = 0;

                if (animar) {
                    await lista.animate(
                        [
                            {
                                opacity: 0,
                                transform: `translateX(${direcao * 40}px)`
                            },
                            { opacity: 1, transform: "translateX(0)" }
                        ],
                        {
                            duration: 260,
                            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
                            fill: "forwards"
                        }
                    ).finished;
                }
            } finally {
                lista.getAnimations().forEach(animacao => animacao.cancel());
                lista.style.minHeight = "";

                carregando = false;
                anterior.disabled = pagina === 0;
                proximo.disabled = pagina === ultimaPagina;
            }
        }

        anterior.addEventListener("click", () => {
            if (carregando || pagina === 0) return;

            pagina--;
            mostrarPagina(-1);
        });

        proximo.addEventListener("click", () => {
            if (carregando || pagina === ultimaPagina) return;

            pagina++;
            mostrarPagina(1);
        });

        await mostrarPagina();
    } catch (erro) {
        lista.innerHTML = `
            <p class="mensagem-api">
                ${textoUI("ui.failedAnime")}
            </p>
        `;

        console.error(erro);
    }
}

// Carregar seções da página
function carregarTudo() {
    criarNavegacaoCategoria({
        url: "/top/anime?limit=24&sfw=true",
        lista: trendingList,
        classeCard: "anime-card-trending",
        cabecalho: ".section-header",
        quantidade: 5
    });

    criarNavegacaoCategoria({
        url: "/seasons/now?limit=24&sfw=true",
        lista: launchList,
        classeCard: "anime-card-launch",
        cabecalho: ".section-news-header",
        quantidade: 5
    });

    criarNavegacaoCategoria({
        url: "/top/anime?type=movie&limit=24&sfw=true",
        lista: ratedList,
        classeCard: "anime-card-rated",
        cabecalho: ".section-rate-title",
        quantidade: 3,
        posicao: "na-direita"
    });

    criarNavegacaoCategoria({
        url: "/recommendations/anime?limit=24&sfw=true",
        lista: parecidosList,
        classeCard: "anime-card-simi",
        cabecalho: ".section-simi-title",
        quantidade: 3,
        posicao: "na-esquerda"
    });

    criarNavegacaoCategoria({
        url: "/anime?genres=1&order_by=score&sort=desc&limit=24&sfw=true",
        lista: actionList,
        classeCard: "anime-card-action",
        cabecalho: ".section-header",
        quantidade: 5
    });

    criarNavegacaoCategoria({
        url: "/anime?genres=2&order_by=score&sort=desc&limit=24&sfw=true",
        lista: document.querySelector("#adventure-list"),
        classeCard: "anime-card-adventure",
        cabecalho: ".section-header",
        quantidade: 5
    });

    criarNavegacaoCategoria({
        url: "/anime?genres=10&order_by=score&sort=desc&limit=24&sfw=true",
        lista: fantasyList,
        classeCard: "anime-card-fantasy",
        cabecalho: ".section-header",
        quantidade: 5
    });

    criarNavegacaoCategoria({
        url: "/anime?genres=22&order_by=score&sort=desc&limit=24&sfw=true",
        lista: document.querySelector("#romance-list"),
        classeCard: "anime-card-romance",
        cabecalho: ".section-header",
        quantidade: 5
    });

    criarNavegacaoCategoria({
        url: "/anime?genres=4&order_by=score&sort=desc&limit=24&sfw=true",
        lista: document.querySelector("#comedy-list"),
        classeCard: "anime-card-comedy",
        cabecalho: ".section-header",
        quantidade: 5
    });

    criarNavegacaoCategoria({
        url: "/anime?genres=24&order_by=score&sort=desc&limit=24&sfw=true",
        lista: document.querySelector("#sci-fi-list"),
        classeCard: "anime-card-sci-fi",
        cabecalho: ".section-header",
        quantidade: 5
    });

    criarNavegacaoCategoria({
        url: "/anime?genres=14&order_by=score&sort=desc&limit=24&sfw=true",
        lista: document.querySelector("#horror-list"),
        classeCard: "anime-card-horror",
        cabecalho: ".section-header",
        quantidade: 5
    });

    criarNavegacaoCategoria({
        url: "/anime?genres=30&order_by=score&sort=desc&limit=24&sfw=true",
        lista: document.querySelector("#sports-list"),
        classeCard: "anime-card-sports",
        cabecalho: ".section-header",
        quantidade: 5
    });

}
carregarTudo();

// Animação ao rolar
const observador = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => {
        if (entrada.isIntersecting) {
            entrada.target.classList.add("visivel");
            observador.unobserve(entrada.target);
        }
    });
}, {
    threshold: 0.1
});

document.querySelectorAll(".revelar").forEach((elemento) => {
    observador.observe(elemento);
});
