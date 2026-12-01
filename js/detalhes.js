// Nota do anime
function rotuloDaNota(nota) {
    if (nota < 2) return textoUI("ui.appalling");
    if (nota < 3) return textoUI("ui.horrible");
    if (nota < 4) return textoUI("ui.veryBad");
    if (nota < 5) return textoUI("ui.bad");
    if (nota < 6) return textoUI("ui.average");
    if (nota < 7) return textoUI("ui.fine");
    if (nota < 8) return textoUI("ui.good");
    if (nota < 9) return textoUI("ui.veryGood");
    if (nota < 10) return textoUI("ui.masterpiece");
    return textoUI("ui.peakFiction");
}

function textoStatusAnime(status) {
    const statusTraduzidos = {
        "Finished Airing": "ui.status.finishedAiring",
        "Currently Airing": "ui.status.airing",
        "Not yet aired": "ui.status.notYetAired",
        "To Be Announced": "ui.status.toBeAnnounced"
    };

    return statusTraduzidos[status]
        ? textoUI(statusTraduzidos[status])
        : status ?? textoUI("ui.unknown");
}

function textoDuracaoAnime(duracao) {
    if (!duracao) return textoUI("ui.unknown");
    if (document.documentElement.lang !== "pt") return duracao;

    return duracao
        .replace(/\bper episode\b/gi, "por episódio")
        .replace(/\bper ep\b/gi, "por episódio");
}

// Detalhes do anime
const params = new URLSearchParams(window.location.search);
const id = Number(params.get("id"));
let animeAtual = null;
let animesParecidosAtuais = null;
let elencoAtual = null;
let episodiosCarregados = false;

async function carregarDetalhes() {
    
    try {
        if (!id) throw new Error("Invalid anime ID in URL");
        const dados = await tenraiFetch(`/anime/${id}/full`);
        const anime = dados.data;
        animeAtual = anime;

        const abaEpisodios = document.querySelector(
    '.aba-detalhes[data-aba="episodes"]'
);

    abaEpisodios.hidden = !anime.episodes || anime.episodes <= 0 || anime.type?.toLowerCase() === "movie";

        const tipoAnime = textoTipoAnime(anime.type);

        const respostaStats = await tenraiFetch(`/anime/${id}/statistics`);
        mostrarDistribuicaoNotas(respostaStats.data?.scores ?? []);

        carregarParecidos(anime);
        carregarCast();

        document.querySelector("#titulo").textContent = anime.title;
        document.querySelector("#ano").textContent = anime.year ?? "---";
        document.querySelector("#tipo-banner").textContent =
            tipoAnime;
        document.querySelector("#episodios").textContent =
            `${anime.episodes ?? "?"} ${textoUI("ui.episodeShort")}`;

        ajustarTituloGrande();

        function ajustarTituloGrande() {
            const titulo = document.querySelector("#titulo");
            const destaque = document.querySelector(".destaques");

            const alturaLinha = parseFloat(getComputedStyle(titulo).lineHeight);
            const alturaTitulo = titulo.scrollHeight;

            if (alturaTitulo > alturaLinha * 1.5) {
                destaque.classList.add("titulo-grande");
            } else {
                destaque.classList.remove("titulo-grande");
            }
        }

    const descP = document.querySelector("#descricao");
    const descSpan = descP.querySelector(".desc-texto");
    const descBtn = descP.querySelector(".desc-btn");
    const descricaoOriginal = removerWritten(anime.synopsis);
    descSpan.textContent = descricaoOriginal;
    descBtn.hidden = descSpan.scrollHeight <= descSpan.clientHeight + 1;

    if (document.documentElement.lang === "pt" && anime.synopsis) {
        traduzirTexto(descricaoOriginal)
            .then(descricaoTraduzida => {
                if (descSpan.textContent === descricaoOriginal
                    && document.documentElement.lang === "pt") {
                    descSpan.textContent = descricaoTraduzida;
                    descBtn.hidden = descSpan.scrollHeight <= descSpan.clientHeight + 1;
                }
            })
            .catch(erro => console.warn(`Não foi possível traduzir a sinopse de ${anime.title}:`, erro));
    }

const nota = anime.score;
const quantidade = anime.scored_by;


        document.querySelector("#nota").textContent =
    nota == null ? "—" : Number(nota).toLocaleString(document.documentElement.lang === "pt" ? "pt-BR" : "en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

document.querySelector("#avaliacao").textContent =
    `${nota ?? "—"}`;

document.querySelector("#ppl-nota").textContent =
    textoUI("ui.basedOn", {
        count: Number(quantidade ?? 0).toLocaleString(document.documentElement.lang === "pt" ? "pt-BR" : "en-US")
    });

        const destaque = document.querySelector(".destaques");
        
    const notaDesc = document.querySelector(".texto-nota");
    notaDesc.textContent = nota == null
    ? ""
    : rotuloDaNota(nota);
        function atualizarBanner(banner) {
            destaque.style.backgroundImage = banner
            ? `linear-gradient(
                to right,
                rgba(0, 0, 0, 0.88),
                rgba(0, 0, 0, 0.55),
                rgba(0, 0, 0, 0.25)
            ), url("${banner}")`
            : "";

            destaque.style.height = "";
        }

        atualizarBanner(anime.trailer?.images?.maximum_image_url);

        (async () => {
            let bannerAnilist = null;

            try {
                const mapa = await buscarBannersAnilist([anime.mal_id]);
                bannerAnilist = mapa[anime.mal_id] || null;
            } catch (erro) {
                console.warn(`AniList banner failed for ${anime.title}:`, erro);
            }

            if (bannerAnilist) {
                atualizarBanner(bannerAnilist);
                return;
            }

        })();

        document.querySelector(".anime-img").innerHTML = `
            <img src="${anime.images.jpg.large_image_url}" alt="${escaparHTML(anime.title)}">
        `;

        const generosArea = document.querySelector("#anime-generos");
        generosArea.innerHTML = "";

        anime.genres.forEach((genero) => {
            generosArea.innerHTML += `
                <span class="genero-item">${textoTermoAnime(genero.name)}</span>
            `;
        });

       
        document.querySelector("#status").textContent = textoStatusAnime(anime.status);
        document.querySelector("#tipo").textContent = tipoAnime === "—"
            ? textoUI("ui.unknown")
            : tipoAnime;
        document.querySelector("#total-episodios").textContent = anime.episodes ?? "?";
        document.querySelector("#duracao").textContent = textoDuracaoAnime(anime.duration);

        document.querySelector("#estudio").textContent =
            anime.studios?.map(studio => studio.name).join(", ") || textoUI("ui.unknown");

        document.querySelector("#origem").textContent =
            anime.source ? textoTermoAnime(anime.source) : textoUI("ui.unknown");

        const formatarData = (data) => data
            ? new Date(data).toLocaleDateString(document.documentElement.lang === "pt" ? "pt-BR" : "en-US", {
                month: "short",
                day: "numeric",
                year: "numeric"
            })
            : null;
        const inicio = formatarData(anime.aired?.from);
        const fim = formatarData(anime.aired?.to);
        document.querySelector("#periodo-exibicao").textContent = inicio
            ? `${inicio} – ${fim ?? textoUI("ui.present")}`
            : textoUI("ui.unknown");

        const mesInicio = anime.aired?.from ? new Date(anime.aired.from).getUTCMonth() : null;
        const temporadaPorData = mesInicio === null
            ? null
            : ["winter", "winter", "spring", "spring", "spring", "summer", "summer", "summer", "fall", "fall", "fall", "winter"][mesInicio];
        document.querySelector("#temporada").textContent = anime.season
            ? `${textoUI(`ui.season.${anime.season}`)} ${anime.year ?? ""}`.trim()
            : temporadaPorData
                ? `${textoUI(`ui.season.${temporadaPorData}`)} ${anime.year ?? new Date(anime.aired.from).getUTCFullYear()}`
                : textoUI("ui.unknown");

        const nomes = (lista) => lista?.map(item => textoTermoAnime(item.name)).filter(Boolean).join(", ") || textoUI("ui.unknown");
        document.querySelector("#generos-about").textContent = nomes(anime.genres);
        document.querySelector("#temas-about").textContent = nomes(anime.themes);
        document.querySelector("#demografia-about").textContent = nomes(anime.demographics);
       

    } catch (erro) {
        console.error(erro);

        document.querySelector("#titulo").textContent = textoUI("ui.notFound");
        document.querySelector(".desc-texto").textContent = textoUI("ui.detailsUnavailable");
    }
}

// Descrição
function removerWritten(texto) {
    if (!texto) return textoUI("ui.noDescription");

    return texto.replace("[Written by MAL Rewrite]", "").trim();
}

function atualizarTextosDetalhes(anime) {
    const tipoAnime = textoTipoAnime(anime.type);
    document.querySelector("#tipo-banner").textContent = tipoAnime;
    document.querySelector("#episodios").textContent =
        `${anime.episodes ?? "?"} ${textoUI("ui.episodeShort")}`;
    document.querySelector("#status").textContent = textoStatusAnime(anime.status);
    document.querySelector("#tipo").textContent = tipoAnime === "—"
        ? textoUI("ui.unknown")
        : tipoAnime;
    document.querySelector("#duracao").textContent = textoDuracaoAnime(anime.duration);
    document.querySelector("#total-episodios").textContent = anime.episodes ?? "?";
    document.querySelector("#origem").textContent =
        anime.source ? textoTermoAnime(anime.source) : textoUI("ui.unknown");
    const idioma = document.documentElement.lang === "pt" ? "pt-BR" : "en-US";
    document.querySelector("#nota").textContent = anime.score == null
        ? "—"
        : Number(anime.score).toLocaleString(idioma, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    document.querySelector("#avaliacao").textContent = `${anime.score ?? "—"}`;
    document.querySelector("#ppl-nota").textContent = textoUI("ui.basedOn", {
        count: Number(anime.scored_by ?? 0).toLocaleString(idioma)
    });
    document.querySelector(".texto-nota").textContent = anime.score == null
        ? ""
        : rotuloDaNota(anime.score);

    const formatarData = data => data
        ? new Date(data).toLocaleDateString(document.documentElement.lang === "pt" ? "pt-BR" : "en-US", {
            month: "short",
            day: "numeric",
            year: "numeric"
        })
        : null;
    const inicio = formatarData(anime.aired?.from);
    const fim = formatarData(anime.aired?.to);
    document.querySelector("#periodo-exibicao").textContent = inicio
        ? `${inicio} – ${fim ?? textoUI("ui.present")}`
        : textoUI("ui.unknown");

    const mesInicio = anime.aired?.from ? new Date(anime.aired.from).getUTCMonth() : null;
    const temporadaPorData = mesInicio === null
        ? null
        : ["winter", "winter", "spring", "spring", "spring", "summer", "summer", "summer", "fall", "fall", "fall", "winter"][mesInicio];
    document.querySelector("#temporada").textContent = anime.season
        ? `${textoUI(`ui.season.${anime.season}`)} ${anime.year ?? ""}`.trim()
        : temporadaPorData
            ? `${textoUI(`ui.season.${temporadaPorData}`)} ${anime.year ?? new Date(anime.aired.from).getUTCFullYear()}`
            : textoUI("ui.unknown");

    const generos = anime.genres ?? [];
    document.querySelector("#anime-generos").innerHTML = generos
        .map(genero => `<span class="genero-item">${textoTermoAnime(genero.name)}</span>`)
        .join("");

    const nomes = lista => lista?.map(item => textoTermoAnime(item.name))
        .filter(Boolean)
        .join(", ") || textoUI("ui.unknown");
    document.querySelector("#generos-about").textContent = nomes(anime.genres);
    document.querySelector("#temas-about").textContent = nomes(anime.themes);
    document.querySelector("#demografia-about").textContent = nomes(anime.demographics);
    const descSpan = document.querySelector("#descricao .desc-texto");
    const descBtn = document.querySelector("#descricao .desc-btn");
    const descricaoOriginal = removerWritten(anime.synopsis);
    descSpan.textContent = descricaoOriginal;
    descBtn.hidden = descSpan.scrollHeight <= descSpan.clientHeight + 1;

    if (document.documentElement.lang === "pt" && anime.synopsis) {
        traduzirTexto(descricaoOriginal)
            .then(descricaoTraduzida => {
                if (descSpan.textContent === descricaoOriginal
                    && document.documentElement.lang === "pt") {
                    descSpan.textContent = descricaoTraduzida;
                    descBtn.hidden = descSpan.scrollHeight <= descSpan.clientHeight + 1;
                }
            })
            .catch(erro => console.warn(`Não foi possível traduzir a sinopse de ${anime.title}:`, erro));
    }
}

document.addEventListener("animax-language-change", () => {
    if (animeAtual) atualizarTextosDetalhes(animeAtual);
    if (animesParecidosAtuais) mostrarParecidos(animesParecidosAtuais);
    if (elencoAtual) mostrarCast(elencoAtual);
    if (episodiosCarregados) mostrarEpisodios();
});

// Distribuição das notas
function mostrarDistribuicaoNotas(notas) {
    const container = document.querySelector(".rating-distribution");
    if (!container) return;

    container.innerHTML = [...notas]
        .sort((a, b) => b.score - a.score)
        .map(item => `
            <div class="rating-row">
                <span class="rating-number">${item.score} ★</span>
                <div class="rating-track">
                    <div class="rating-fill" style="width: ${item.percentage}%"></div>
                </div>
                <span class="rating-percent">${Number(item.percentage).toFixed(0)}%</span>
            </div>
        `)
        .join("");
}



carregarDetalhes();

const btnDesc = document.querySelector(".desc-btn");
btnDesc.addEventListener("click", () => {
    const bloco = document.querySelector("#descricao");
    const texto = bloco.querySelector(".desc-texto");
    const aberto = bloco.classList.toggle("aberto");
    btnDesc.textContent = textoUI(aberto ? "ui.readLess" : "ui.readMore");

    if (texto) texto.scrollTop = 0;
});

// Episódios
let todosEpisodios = [];

const listaEps = document.querySelector("#lista-eps");
if (listaEps) {
const ordem = document.querySelector("#ordem");

const btnAnterior = document.querySelector("#btn-anterior");
const btnProximo = document.querySelector("#btn-proxima");
const inputPagina = document.querySelector("#pagina-atual");

let paginaAtual = 1;

const episodiosPorPagina = 5;
const paginasTenraiCache = {};

const modal = document.querySelector(".avaliar");

modal.onpointerdown = (event) => {
    if (event.target !== modal) return;

    const rect = modal.getBoundingClientRect();

    const clicouFora =
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom;

    if (clicouFora) {
        fecharModal();
    }
};

function fecharModal() {
    modal.classList.add("fechando");

    modal.addEventListener("animationend", function terminar(event) {
        if (event.target !== modal) return;

        modal.removeEventListener("animationend", terminar);
        modal.close();
        modal.classList.remove("fechando");

        document.documentElement.style.overflow = "";
    });
}

function ordenarEpisodios(lista) {
    if (ordem.value === "episodios-crescente") {
        return [...lista].sort((a, b) => a.numero - b.numero);
    }

    const crescente = ordem.value === "menos-avaliados";

    return [...lista].sort((a, b) => {
        if (a.media == null && b.media == null) return 0;
        if (a.media == null) return 1;
        if (b.media == null) return -1;

        return crescente ? a.media - b.media : b.media - a.media;
    });
}

async function abrirEpisodio(numeroEpisodio) {
    let dados;
    try {
        dados = await tenraiFetch(`/anime/${id}/episodes/${numeroEpisodio}`);
    } catch (erro) {
        console.error("Failed to load episode", erro);
        alert(textoUI("ui.rateLoadError"));
        return;
    }
    const episodio = dados.data;

    const dataLancamento = episodio.aired
        ? new Date(episodio.aired).toLocaleDateString(document.documentElement.lang === "pt" ? "pt-BR" : "en-US", {
            month: "short",
            day: "numeric",
            year: "numeric"
        })
        : textoUI("ui.episodeDateUnavailable");

    const duracao = episodio.duration
        ? `${Math.round(episodio.duration / 60)} min`
        : textoUI("ui.durationUnavailable");

    const imagemAnime = episodio.images?.jpg?.image_url || document.querySelector(".anime-img img").src;

    let sinopseCompleta = episodio?.synopsis || textoUI("ui.noDescriptionAvailable");

    const limite = 150;
    const resumirSinopse = texto => {
        const trecho = texto.slice(0, limite);
        const ultimoEspaco = trecho.lastIndexOf(" ");
        return texto.length > limite
            ? trecho.slice(0, ultimoEspaco > 0 ? ultimoEspaco : limite).trimEnd() + "..."
            : texto;
    };
    let sinopseCurta = resumirSinopse(sinopseCompleta);
    let expandido = false;

    modal.dataset.episode = String(numeroEpisodio);
    modal.innerHTML = `

    <img src="${imagemAnime}" alt="${textoUI("page.details")}" id="imagem-modal">
    <h2 id="ep-title">${escaparHTML(episodio.title)}</h2>
    <div class="ep-infos">
    ${textoUI("ui.episode")} ${episodio.mal_id} • ${dataLancamento} • ${duracao}
    </div>

    <div id="divider"></div>

    <p id="ep-desc">

    <span id="ep-text">${escaparHTML(sinopseCurta)}</span>
    <button id="ver-mais" type="button" ${sinopseCompleta.length <= limite ? "hidden" : ""}>${textoUI("ui.readMore")}</button>
    </p>

    <div class="final-modal">

        <button id="ep-anterior" type="button" ${numeroEpisodio <= 1 ? "disabled" : ""}>

        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-left preview-icon"><path d="m15 18-6-6 6-6"/>
        </svg>

        ${textoUI("button.previous")}
        </button>


        <form class="form-rate">
        <div class="rate-input">
            <input type="number" name="rate" id="irate" min="0" max="10" step="0.1" required placeholder="?">
            <button type="submit" id="send-rate">${textoUI("ui.rateEpisode")}</button>
        </div>
    </form>

        <button id="ep-proximo" type="button"
            ${animeAtual?.episodes && numeroEpisodio >= Number(animeAtual.episodes) ? "disabled" : ""}>
            ${textoUI("button.next")}
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right preview-icon"><path d="m9 18 6-6-6-6"/>
            </svg>

        </button>


        <button id="fechar" type="button" aria-label="${textoUI("ui.close")}">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x preview-icon"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
    </div>
`;

    const sinopse = document.getElementById("ep-text");
    const btnVerMais = document.getElementById("ver-mais");

    btnVerMais.addEventListener("click", () => {
        expandido = !expandido;
        sinopse.textContent = expandido ? sinopseCompleta : sinopseCurta;
        btnVerMais.textContent = textoUI(expandido ? "ui.readLess" : "ui.readMore");
    });

    document.getElementById("fechar").addEventListener("click", () => {
        fecharModal();
    });

    document.getElementById("ep-anterior").addEventListener("click", () => {
        abrirEpisodio(numeroEpisodio - 1);
    });

    document.getElementById("ep-proximo").addEventListener("click", () => {
        abrirEpisodio(numeroEpisodio + 1);
    });

    modal.querySelector(".form-rate").addEventListener("submit", (evento) => {
        evento.preventDefault();
    });

    if (!modal.open) {
        modal.showModal();
        document.documentElement.style.overflow = "hidden";
    }

    if (document.documentElement.lang === "pt" && episodio.synopsis) {
        traduzirTexto(episodio.synopsis)
            .then(descricaoTraduzida => {
                if (!modal.open || modal.dataset.episode !== String(numeroEpisodio)) return;
                sinopseCompleta = descricaoTraduzida;
                sinopseCurta = resumirSinopse(descricaoTraduzida);
                sinopse.textContent = expandido ? sinopseCompleta : sinopseCurta;
                btnVerMais.hidden = sinopseCompleta.length <= limite;
            })
            .catch(erro => console.warn(`Não foi possível traduzir a sinopse do episódio ${numeroEpisodio}:`, erro));
    }
}

listaEps.addEventListener("click", (evento) => {
    const botao = evento.target.closest(".botao-rate");
    if (botao) abrirEpisodio(Number(botao.dataset.episode));
});

async function buscarEpisodiosTenrai(paginaTenrai) {
    if (paginasTenraiCache[paginaTenrai]) return paginasTenraiCache[paginaTenrai];
    const dados = await tenraiFetch(`/anime/${id}/episodes?page=${paginaTenrai}`);

    if (!dados.data) {
        throw new Error("Tenrai returned no episodes");
    }

    paginasTenraiCache[paginaTenrai] = dados;
    return dados;
}

async function carregarEpisodios() {
    try {
        const dados = await buscarEpisodiosTenrai(1);

        todosEpisodios = dados.data.map((episodio) => {
            return {
                numero: episodio.mal_id,
                titulo: episodio.title || textoUI("ui.noEpisodeTitle"),
                media: episodio.score ?? null,
                avaliacoes: null
            };
        });

        episodiosCarregados = true;
        mostrarEpisodios();

    } catch (erro) {
        console.error("Failed to load episodes", erro);

        listaEps.innerHTML = `
            <p class="mensagem-api">${textoUI("ui.episodeLoadError")}</p>
        `;
    }
}

async function carregarPaginaAtual() {
    try {
        const paginaTenrai = Math.ceil(paginaAtual / 10);
        const dados = await buscarEpisodiosTenrai(paginaTenrai);

        todosEpisodios = dados.data.map((episodio) => {
            return {
                numero: episodio.mal_id,
                titulo: episodio.title || textoUI("ui.noEpisodeTitle"),
                media: episodio.score ?? null,
                avaliacoes: null
            };
        });

        episodiosCarregados = true;
        mostrarEpisodios();

    } catch (erro) {
        console.error("Failed to change page", erro);
    }
}

function mostrarEpisodios() {
    listaEps.innerHTML = "";

    const paginaDentroDaTenrai = (paginaAtual - 1) % 10;

    const inicio = paginaDentroDaTenrai * episodiosPorPagina;
    const fim = inicio + episodiosPorPagina;

    const episodiosDaPagina = ordenarEpisodios(todosEpisodios).slice(inicio, fim);

    episodiosDaPagina.forEach((episodio) => {
        listaEps.innerHTML += `
            <div class="eps-row">
                <span class="ep-num">${episodio.numero}</span>
                <span class="ep-title">${escaparHTML(episodio.titulo)}</span>
                <span class="ep-media">
                    ${episodio.media == null ? "-" : Number(episodio.media).toFixed(2)}
                </span>
                <button data-episode="${episodio.numero}" class="botao-rate">${textoUI("ui.rating")}</button>
            </div>
        `;
    });

    atualizarCaixasNotas();

    inputPagina.value = paginaAtual;
    btnAnterior.disabled = paginaAtual === 1;
    btnProximo.disabled = episodiosDaPagina.length < episodiosPorPagina;
}

btnAnterior.addEventListener("click", async () => {
    if (paginaAtual > 1) {
        paginaAtual--;
        await carregarPaginaAtual();
    }
});

btnProximo.addEventListener("click", async () => {
        paginaAtual++;
        await carregarPaginaAtual();
});

inputPagina.addEventListener("change", async () => {
    let paginaDigitada = Number(inputPagina.value);

    if (paginaDigitada < 1) {
        paginaDigitada = 1;
    }

    paginaAtual = paginaDigitada;

    await carregarPaginaAtual();
});

ordem.addEventListener("change", () => {
    paginaAtual = 1;
    mostrarEpisodios();
});

carregarEpisodios();
}

// Animes relacionados
async function carregarParecidos(animeAtual) {
    try {
        const generos = animeAtual.genres ?? [];
        const generosIds = generos
            .map(genero => genero.mal_id)
            .join(",");

        if (!generosIds) {
            throw new Error("This anime has no genres to find similar titles");
        }

        const dados = await tenraiFetch(
            `/anime?genres=${generosIds}&order_by=score&sort=desc&limit=25&sfw=true`
        );

        if (!dados.data) {
            throw new Error("Tenrai returned no similar anime");
        }

        const generosAtuais = new Set(generos.map(genero => genero.mal_id));
        const parecidos = dados.data
            .filter(anime => anime.mal_id !== animeAtual.mal_id)
            .sort((a, b) => {
                const coincidenciasA = (a.genres ?? [])
                    .filter(genero => generosAtuais.has(genero.mal_id)).length;
                const coincidenciasB = (b.genres ?? [])
                    .filter(genero => generosAtuais.has(genero.mal_id)).length;
                return coincidenciasB - coincidenciasA || (b.score ?? 0) - (a.score ?? 0);
            })
            .slice(0, 4);

        animesParecidosAtuais = parecidos;
        mostrarParecidos(parecidos);
    } catch (erro) {
        console.error("Failed to load similar anime:", erro);
    }
}

// Elenco
async function carregarCast() {
    try {
        const resposta = await tenraiFetch(`/anime/${id}/characters`);
        const elenco = (resposta.data ?? []).slice(0, 24);

        elencoAtual = elenco;
        mostrarCast(elenco);
    } catch (erro) {
        console.error("Failed to load cast:", erro);
    }
}

function mostrarCast(elenco) {
    const lista = document.querySelector(".cast-list");
    if (!lista) return;

    if (!elenco.length) {
        lista.innerHTML = `        <p class="cast-vazio">${textoUI("ui.noCast")}</p>`;
        return;
    }

    lista.innerHTML = "";

    elenco.forEach(item => {
        const personagem = item.character ?? {};
        const dublador = (item.voice_actors ?? [])
            .find(voz => voz.language === "Japanese");

        lista.innerHTML += `
            <div class="cast-item">
                <img src="${personagem.images?.jpg?.image_url ?? ""}" alt="${escaparHTML(personagem.name ?? "")}" class="cast-avatar">

                <span class="cast-nome">${escaparHTML(personagem.name ?? "—")}</span>
                ${dublador ? `                <span class="cast-dublador">${textoUI("ui.voiceActor")}: ${escaparHTML(dublador.person?.name ?? "")}</span>` : ""}
            </div>
        `;
    });
}

function mostrarParecidos(animes) {
    const lista = document.querySelector(".recommended-list");
    const recomendacoes = animes.slice(0, 4);
    const quantidade = recomendacoes.length;

    lista.innerHTML = "";
    lista.className = `recommended-list recommended-list--${Math.max(quantidade, 1)}`;

    recomendacoes.forEach(anime => {
        lista.innerHTML += `
            <div class="recommended-card" onclick="window.location.href='detalhes.html?id=${anime.mal_id}'">
                <img id="card-anime" src="${anime.images.jpg.image_url}" alt="${escaparHTML(anime.title)}">

                <div class="recommended-info">
                    <h3>${escaparHTML(anime.title)}</h3>
                    <p>${textoTipoAnime(anime.type) || "Anime"} · ${anime.year ?? "---"} · ${anime.episodes ?? "?"} ${textoUI("ui.episodeShort")} · ★ ${anime.score == null ? "—" : Number(anime.score).toFixed(2)}</p>
                </div>
           </div>
        `;
        });
}

const searchInput = document.querySelector(".search-box input");
const searchButton = document.querySelector(".search-box button");

// Abas e busca
document.querySelectorAll(".aba-detalhes").forEach(botao => {
    botao.addEventListener("click", () => {
        const abaSelecionada = botao.dataset.aba;
        document.querySelectorAll(".aba-detalhes").forEach(aba => {
            const ativa = aba === botao;
            aba.classList.toggle("ativa", ativa);
            aba.setAttribute("aria-selected", String(ativa));
        });
        document.querySelectorAll(".painel-aba").forEach(painel => {
            painel.hidden = painel.dataset.painel !== abaSelecionada;
        });
        const comentarios = document.querySelector(".comentarios");
        if (comentarios) comentarios.hidden = abaSelecionada !== "overview";
    });
});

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

// Notas dos episódios
function montarCaixaNotas(titulo, episodios) {
    if (!episodios.length) {
        return `<span class="highest-titulo">${escaparHTML(titulo)}</span>
                <p class="highest-vazio">${textoUI("ui.noRatedEpisodes")}</p>`;
    }

    return `
        <span class="highest-titulo">${escaparHTML(titulo)}</span>
        ${episodios.map(episodio => `
            <div class="highest-item">
                <span class="highest-num">${episodio.numero}</span>
                <span class="highest-nome">${escaparHTML(episodio.titulo)}</span>
                <span class="highest-nota">${Number(episodio.media).toFixed(2)}</span>
            </div>
        `).join("")}
    `;
}

function atualizarCaixasNotas() {
    const boxEsquerda = document.querySelector(".highest-rated:not(.lowest-rated)");
    const boxDireita = document.querySelector(".lowest-rated");
    if (!boxEsquerda || !boxDireita) return;

    const comNota = todosEpisodios.filter(episodio => episodio.media != null);

    const maiores = [...comNota]
        .sort((a, b) => b.media - a.media)
        .slice(0, 4);

    const menores = [...comNota]
        .sort((a, b) => a.media - b.media)
        .slice(0, 4);

    boxEsquerda.innerHTML = montarCaixaNotas(textoUI("ui.highestRated"), maiores);
    boxDireita.innerHTML = montarCaixaNotas(textoUI("ui.lowestRated"), menores);
}