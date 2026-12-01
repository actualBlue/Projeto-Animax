/* Banner */
let animesDestaques = []
let animeAtual = 0;
let animeMostradoAgora = null;

const banner = document.querySelector("#destaques");
const titulo = document.querySelector("#titulo");
const ano = document.querySelector("#ano");
const idade = document.querySelector("#idade");
const episodios = document.querySelector("#episodios");
const avaliacao = document.querySelector("#avaliacao");
const genero = document.querySelector("#anime-generos");
const descricao = document.querySelector("#descricao");
const btnDetalhes = document.querySelector("#btn-detalhes");


async function  carregarAnimesDestaques() {
    try {
 const dados = await tenraiFetch("/top/anime?limit=6");

// Ordem do banner
for (let i = dados.data.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [dados.data[i], dados.data[j]] = [dados.data[j], dados.data[i]];
}

const bannersTmdb = {};
let bannersAnilist = {};

try {
    bannersAnilist = await buscarBannersAnilist(
        dados.data.map(anime => anime.mal_id)
    );
} catch (erro) {
    console.warn("Failed to load AniList banners:", erro);
}

await Promise.all(
    dados.data.map(async anime => {
        if (bannersAnilist[anime.mal_id]) return;

        try {
            bannersTmdb[anime.mal_id] =
                await buscarBannerPorAnime(anime);
        } catch (erro) {
            console.warn(`Failed to load banner for ${anime.title}:`, erro);
        }
    })
);

        animesDestaques = dados.data.map(function(anime) {
            return {
                id: anime.mal_id,
                ranking: anime.rank,
                titulo: anime.title,
                ano: anime.year || "N/A",
                episodios: anime.episodes ? `${anime.episodes} Episodes` : "N/A",
                avaliacao: anime.score ? `${anime.score}` : "N/A",
                tipo: anime.type || "N/A",
                generos: anime.genres.map(function(genero) {
                    return genero.name;
                }),
                
                descricao: (anime.synopsis || "").replace("[Written by MAL Rewrite]", "").trim(),
                imagem: bannersAnilist[anime.mal_id]
                    || bannersTmdb[anime.mal_id]
                    || anime.trailer?.images?.maximum_image_url
                    || anime.images.jpg.large_image_url
            };
        });
    
        trocarAnimeDestaques();
        setInterval(trocarAnimeDestaques, 10000);

    } catch (erro) {
    console.log("Failed to load anime:", erro);
    }
    
}
function trocarAnimeDestaques() {
    if (animesDestaques.length === 0) return;

    const anime = animesDestaques[animeAtual];

    animeMostradoAgora = anime;

    banner.style.backgroundImage = `url("${anime.imagem}")`;

    titulo.textContent = anime.titulo;
    ano.textContent = anime.ano;
    idade.textContent = anime.idade;
    episodios.textContent = anime.episodios;
    avaliacao.textContent = anime.avaliacao;
    descricao.textContent = anime.descricao;
    document.querySelector("#tipo-banner").textContent = anime.tipo;
    document.querySelector("#ranking-banner").textContent = anime.ranking > 0
        ? `#${anime.ranking} Anime Ranking`
        : "Sem ranking";

    genero.innerHTML = "";

    anime.generos.forEach(function(generoAtual) {
        genero.innerHTML += `
            <span class="genero-item">${generoAtual}</span>
        `;
    });

    animeAtual++;

    if (animeAtual >= animesDestaques.length) {
        animeAtual = 0;
    }
}

carregarAnimesDestaques();


btnDetalhes.addEventListener("click", function () {
    window.location.href = `detalhes.html?id=${animeMostradoAgora.id}`;
});

/* Cards */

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

const searchInput = document.querySelector(".search-box input");
const searchButton = document.querySelector(".search-box button");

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

    lista.innerHTML = `
    <p class="mensagem-api"> Loading animes...</p>
    `;
    
    try {
        const dados = dadosProntos ?? await tenraiFetch(url);

        lista.innerHTML = "";

        const listaAnimes = dados.data;

            if (listaAnimes.length === 0) {
                lista.innerHTML = `
                <p class="mensagem-api">
                No recommendations found.
                </p>
                `;
                return
            }

        listaAnimes.forEach((anime) => {

            const item = resolverItemAnime(anime) ?? anime;

            const ehFilme = String(item.type || "").trim().toLowerCase() === "movie";

            const badgeEpisodios = ehFilme ? "" : `
                <span class="poster-eps">${item.episodes == null ? "-" : Number(item.episodes)} Episodes
                </span>`;

            lista.innerHTML += `
            <div class="${classeCard} poster-card" onclick="abrirDetalhes(${item.mal_id})">

            <div class="poster-visual">
                <img src="${item.images.jpg.large_image_url}" alt="${escaparHTML(item.title)}">
                
                <span class="poster-tipo">
                    ${escaparHTML(item.type || "-")}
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
            ${erro && erro.status === 429 ? "Too many requests. Please try again in a few seconds." : "Failed to load animes. Please try again in a few seconds."}
        </p>`;
        console.log(erro)
    }
}

function esperar(ms) {
    return new Promise(resolve => setTimeout(resolve,ms));
}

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
        <button type="button" aria-label="Previous" disabled>‹</button>
        <button type="button" aria-label="Next" disabled>›</button>
    `;

    areaTitulo.append(controles);

    const [anterior, proximo] = controles.querySelectorAll("button");

    lista.innerHTML = `<p class="mensagem-api">Carregando...</p>`;

    try {
        const dados = await tenraiFetch(url);

        const ids = new Set();
        const animes = [];

        (dados.data || []).forEach(anime => {
            const item = resolverItemAnime(anime);

            if (!item || item.mal_id == null || ids.has(item.mal_id)) return;

            ids.add(item.mal_id);
            animes.push(item);
        });

        if ((dados.data || []).some(item => Array.isArray(item.entry))) {
            await completarDadosAnimes(animes);
        }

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

    // Altura da fileira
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
                Could not load anime. Please try again.
            </p>
        `;

        console.error(erro);
    }
}

async function carregarTudo() {
    await criarNavegacaoCategoria({
        url: "/top/anime?limit=24",
        lista: trendingList,
        classeCard: "anime-card-trending",
        cabecalho: ".section-header",
        quantidade: 5
    });

    await criarNavegacaoCategoria({
        url: "/seasons/now?limit=24",
        lista: launchList,
        classeCard: "anime-card-launch",
        cabecalho: ".section-news-header",
        quantidade: 5
    });

    await criarNavegacaoCategoria({
        url: "/top/anime?type=movie&limit=24",
        lista: ratedList,
        classeCard: "anime-card-rated",
        cabecalho: ".section-rate-title",
        quantidade: 3,
        posicao: "na-direita"
    });

    await criarNavegacaoCategoria({
        url: "/recommendations/anime?limit=24",
        lista: parecidosList,
        classeCard: "anime-card-simi",
        cabecalho: ".section-simi-title",
        quantidade: 3,
        posicao: "na-esquerda"
    });

    await criarNavegacaoCategoria({
        url: "/anime?genres=1&order_by=score&sort=desc&limit=24",
        lista: actionList,
        classeCard: "anime-card-action",
        cabecalho: ".section-header",
        quantidade: 5
    });

    await criarNavegacaoCategoria({
        url: "/anime?genres=2&order_by=score&sort=desc&limit=24",
        lista: document.querySelector("#adventure-list"),
        classeCard: "anime-card-adventure",
        cabecalho: ".section-header",
        quantidade: 5
    });

    await criarNavegacaoCategoria({
        url: "/anime?genres=10&order_by=score&sort=desc&limit=24",
        lista: fantasyList,
        classeCard: "anime-card-fantasy",
        cabecalho: ".section-header",
        quantidade: 5
    });

    await criarNavegacaoCategoria({
        url: "/anime?genres=22&order_by=score&sort=desc&limit=24",
        lista: document.querySelector("#romance-list"),
        classeCard: "anime-card-romance",
        cabecalho: ".section-header",
        quantidade: 5
    });

    await criarNavegacaoCategoria({
        url: "/anime?genres=4&order_by=score&sort=desc&limit=24",
        lista: document.querySelector("#comedy-list"),
        classeCard: "anime-card-comedy",
        cabecalho: ".section-header",
        quantidade: 5
    });

    await criarNavegacaoCategoria({
        url: "/anime?genres=24&order_by=score&sort=desc&limit=24",
        lista: document.querySelector("#sci-fi-list"),
        classeCard: "anime-card-sci-fi",
        cabecalho: ".section-header",
        quantidade: 5
    });

    await criarNavegacaoCategoria({
        url: "/anime?genres=14&order_by=score&sort=desc&limit=24",
        lista: document.querySelector("#horror-list"),
        classeCard: "anime-card-horror",
        cabecalho: ".section-header",
        quantidade: 5
    });

    await criarNavegacaoCategoria({
        url: "/anime?genres=30&order_by=score&sort=desc&limit=24",
        lista: document.querySelector("#sports-list"),
        classeCard: "anime-card-sports",
        cabecalho: ".section-header",
        quantidade: 5
    });
}
carregarTudo();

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
