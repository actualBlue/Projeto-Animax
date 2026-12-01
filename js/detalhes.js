const USAR_NOTAS_MAL = true;

const rotulos = {
    10: "Peak Fiction",
    9: "Masterpiece",
    8: "Very Good",
    7: "Good",
    6: "Fine",
    5: "Average",
    4: "Bad",
    3: "Very Bad",
    2: "Horrible",
    1: "Appalling"
};

function rotuloDaNota(nota) {
    if (nota < 2) return "Appalling";
    if (nota < 3) return "Horrible";
    if (nota < 4) return "Very Bad";
    if (nota < 5) return "Bad";
    if (nota < 6) return "Average";
    if (nota < 7) return "Fine";
    if (nota < 8) return "Good";
    if (nota < 9) return "Very Good";
    if (nota < 10) return "Masterpiece";
    return "Peak Fiction";}

const params = new URLSearchParams(window.location.search);
const id = Number(params.get("id"));
let animeAtual = null;

async function carregarDetalhes() {
    
    try {
        if (!id) throw new Error("Invalid anime ID in URL");
        const dados = await tenraiFetch(`/anime/${id}/full`);
        const anime = dados.data;
        animeAtual = anime;

        const respostaStats = await tenraiFetch(`/anime/${id}/statistics`);
        mostrarDistribuicaoNotas(respostaStats.data?.scores ?? []);

        carregarParecidos(anime);
        carregarCast();

        document.querySelector("#titulo").textContent = anime.title;
        document.querySelector("#ano").textContent = anime.year ?? "---";
        document.querySelector("#tipo-banner").textContent =
            anime.type === "Movie" ? "Filme" : anime.type ?? "—";
        document.querySelector("#episodios").
        textContent = `${anime.episodes ?? "?"} eps`;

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

    document.querySelector(".desc-texto").textContent =
    removerWritten(anime.synopsis);

    const descP = document.querySelector("#descricao");
    const descSpan = descP.querySelector(".desc-texto");
    const descBtn = descP.querySelector(".desc-btn");
    descBtn.hidden = descSpan.scrollHeight <= descSpan.clientHeight + 1;

const nota = USAR_NOTAS_MAL ? anime.score : 0;
const quantidade = USAR_NOTAS_MAL ? anime.scored_by : 0;


        document.querySelector("#nota").textContent =
    nota == null ? "—" : Number(nota).toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

document.querySelector("#avaliacao").textContent =
    `${nota ?? "—"}`;

document.querySelector("#ppl-nota").textContent =
    `Based on ${Number(quantidade ?? 0).toLocaleString("en-US")} ratings`;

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

            try {
                const bannerTmdb = await buscarBannerPorAnime(anime);
                if (bannerTmdb) atualizarBanner(bannerTmdb);
            } catch (erro) {
                console.warn(`Failed to load banner for ${anime.title}:`, erro);
            }
        })();

        document.querySelector(".anime-img").innerHTML = `
            <img src="${anime.images.jpg.large_image_url}" alt="${escaparHTML(anime.title)}">
        `;

        const generosArea = document.querySelector("#anime-generos");
        generosArea.innerHTML = "";

        anime.genres.forEach((genero) => {
            generosArea.innerHTML += `
                <span class="genero-item">${genero.name}</span>
            `;
        });

       
        document.querySelector("#status").textContent = anime.status ?? "Unknown";
        document.querySelector("#tipo").textContent = anime.type ?? "Unknown";
        document.querySelector("#total-episodios").textContent = anime.episodes ?? "?";
        document.querySelector("#duracao").textContent = anime.duration ?? "Unknown";

        document.querySelector("#estudio").textContent =
            anime.studios?.map(studio => studio.name).join(", ") || "Unknown";

        document.querySelector("#origem").textContent = anime.source ?? "Unknown";

        const formatarData = (data) => data
            ? new Date(data).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
            : null;
        const inicio = formatarData(anime.aired?.from);
        const fim = formatarData(anime.aired?.to);
        document.querySelector("#periodo-exibicao").textContent = inicio
            ? `${inicio} – ${fim ?? "Present"}`
            : "Unknown";

        const mesInicio = anime.aired?.from ? new Date(anime.aired.from).getUTCMonth() : null;
        const temporadaPorData = mesInicio === null
            ? null
            : ["Winter", "Winter", "Spring", "Spring", "Spring", "Summer", "Summer", "Summer", "Fall", "Fall", "Fall", "Winter"][mesInicio];
        document.querySelector("#temporada").textContent = anime.season
            ? `${anime.season[0].toUpperCase()}${anime.season.slice(1)} ${anime.year ?? ""}`.trim()
            : temporadaPorData
                ? `${temporadaPorData} ${anime.year ?? new Date(anime.aired.from).getUTCFullYear()}`
                : "Unknown";

        const nomes = (lista) => lista?.map(item => item.name).filter(Boolean).join(", ") || "Unknown";
        document.querySelector("#generos-about").textContent = nomes(anime.genres);
        document.querySelector("#temas-about").textContent = nomes(anime.themes);
        document.querySelector("#demografia-about").textContent = nomes(anime.demographics);
       

    } catch (erro) {
        console.error(erro);

        document.querySelector("#titulo").textContent = "Anime not found";
        document.querySelector(".desc-texto").textContent = "The details for this anime could not be loaded";
    }
}

function removerWritten(texto) {
    if (!texto) return "Description unavailable";

    return texto.replace("[Written by MAL Rewrite]", "").trim();
}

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
    btnDesc.textContent = aberto ? "Read less" : "Read more";

    if (texto) texto.scrollTop = 0;
});

let todosEpisodios = [];

const listaEps = document.querySelector("#lista-eps");
if (listaEps) {
const ordem = document.querySelector("#ordem");

const btnAnterior = document.querySelector("#btn-anterior");
const btnProximo = document.querySelector("#btn-proxima");
const inputPagina =  document.querySelector("#pagina-atual");

let paginaAtual = 1;

const episodiosPorPagina = 5;
const paginasTenraiCache = {};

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
                titulo: episodio.title || "No title",
                media: USAR_NOTAS_MAL ? (episodio.score ?? null) : null,
                avaliacoes: USAR_NOTAS_MAL ? null : 0
            };
        });

        mostrarEpisodios();

    } catch (erro) {
        console.error("Failed to load episodes", erro);

        listaEps.innerHTML = `
            <p style="color: white;">Please wait a few seconds and try again.</p>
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
                titulo: episodio.title || "No title",
                media: USAR_NOTAS_MAL ? (episodio.score ?? null) : null,
                avaliacoes: USAR_NOTAS_MAL ? null : 0
            };
        });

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

    const episodiosDaPagina = todosEpisodios.slice(inicio, fim);

    episodiosDaPagina.forEach((episodio) => {
        listaEps.innerHTML += `
            <div class="eps-row">
                <span class="ep-num">${episodio.numero}</span>
                <span class="ep-title">${escaparHTML(episodio.titulo)}</span>
                <span class="ep-media">
                    ${episodio.media == null ? "-" : Number(episodio.media).toFixed(2)}
                </span>
                <span class="ep-ratings">
                    ${episodio.avaliacoes ?? "-"}
                </span>
                <button data-episode="${episodio.numero}" class="botao-rate">Rate</button>
            </div>
        `;
    });

atualizarCaixasNotas();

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

document.querySelectorAll(".botao-rate").forEach(botao => {
    botao.addEventListener("click", () => {
        abrirEpisodio(Number(botao.dataset.episode));
    });
});

async function abrirEpisodio(numeroEpisodio) {
        

        let dados;
        try {
            dados = await tenraiFetch(`/anime/${id}/episodes/${numeroEpisodio}`);
        } catch (erro) {
            console.error("Failed to load episode", erro);
            alert("Could not load this episode. Please try again in a few seconds.");
            return;
        }
        const episodio = dados.data;

        const dataLancamento = episodio.aired
            ? new Date(episodio.aired).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year:"numeric"
            })
            : "Date unavailable";

        const duracao = episodio.duration
            ? `${Math.round(episodio.duration / 60)} min`
            : "Duration unavailable"

        const imagemAnime = episodio.images?.jpg?.image_url || document.querySelector(".anime-img img").src;

        const sinopseCompleta = episodio?.synopsis || "No description available";

        const limite = 150;
        const trecho = sinopseCompleta.slice(0, limite);
        const ultimoEspaco = trecho.lastIndexOf(" ");

        const sinopseCurta = sinopseCompleta.length > limite
            ? trecho.slice(0, ultimoEspaco > 0 ? ultimoEspaco : limite).trimEnd() + "..."
            : sinopseCompleta;

    modal.innerHTML = `

    <img src="${imagemAnime}" alt="Imagem anime" id="imagem-modal">
    <h2 id="ep-title">${escaparHTML(episodio.title)}</h2>
    <div class="ep-infos">
    Episode ${episodio.mal_id} • ${dataLancamento} • ${duracao}
    </div>

    <div id="divider"></div>

    <p id="ep-desc">
    
    <span id="ep-text">${sinopseCurta}</span>

    ${
        sinopseCompleta.length > limite
        ? '<button id= "ver-mais" type="button">Read more</button>'
        :""
    }
    </p>

    <div class="final-modal">

        <button id="ep-anterior" type="button" ${numeroEpisodio <= 1 ? "disabled" : ""}>
        
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-left preview-icon"><path d="m15 18-6-6 6-6"/>
        </svg>

        Previous
        </button>


        <form action="" class="form-rate">
        <label for="irate""></label>

        <div class="rate-input">
            <input type="number" name="rate" id="irate" min="0" max="10" step="0.1" required placeholder="?"></input>
            <button type="submit" id="send-rate">Rate
            Episode</button>
        </div>
    </form>

        <button id="ep-proximo" type="button"
            ${animeAtual?.episodes && numeroEpisodio >= Number(animeAtual.episodes) ? "disabled" : ""}>
            Next
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right preview-icon"><path d="m9 18 6-6-6-6"/>
            </svg>
            
        </button>


        <button id="fechar" type="button" aria-label="Close dialog">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x preview-icon"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>        
        </button>
    </div>
`;

// Imagem do episódio atual
const imagemModalAtual = modal.querySelector("#imagem-modal");
buscarImagemEpisodioTmdb(animeAtual, episodio)
    .then(url => {
        if (!url || !imagemModalAtual.isConnected) return;
        const imagem = new Image();
        imagem.onload = () => {
            if (imagemModalAtual.isConnected) imagemModalAtual.src = url;
        };
        imagem.src = url;
    })
    .catch(erro => console.warn("Could not load the episode image:", erro));

const sinopse = document.getElementById("ep-text");
const btnVerMais = document.getElementById("ver-mais");

if (btnVerMais) {
    let expandido = false;

    btnVerMais.addEventListener("click", () => {

        if (!expandido) {
            sinopse.textContent = sinopseCompleta;
            btnVerMais.textContent = "Read less";

        } else {
            sinopse.textContent = sinopseCurta;
            btnVerMais.textContent = "Read more";
        }

        expandido = !expandido;
    });
}

document.getElementById("fechar").addEventListener("click", () =>{
    fecharModal();
});

document.getElementById("ep-anterior").addEventListener("click", () => {
    abrirEpisodio(numeroEpisodio - 1);
});

document.getElementById("ep-proximo").addEventListener("click", () => {
    abrirEpisodio(numeroEpisodio + 1);
});

    if (!modal.open) {
    modal.showModal();
    document.documentElement.style.overflow = "hidden";
    };
};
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
})

carregarEpisodios();
}

async function carregarParecidos(animeAtual) {
   try {
    const generos = animeAtual.genres ?? [];
    const generosIds = generos
        .map(genero => genero.mal_id)
        .join(",");

    if (!generosIds) {
        throw new Error("This anime has no genres to find similar titles");
    }

    const dados = await tenraiFetch(`/anime?genres=${generosIds}&order_by=score&sort=desc&limit=25&sfw=true`);

     if (!dados.data) {
            throw new Error("Tenrai returned no similar anime");
        }

    const generosAtuais = new Set(generos.map(genero => genero.mal_id));
    const parecidos = dados.data
        .filter(anime => anime.mal_id !== animeAtual.mal_id)
        .sort((a, b) => {
            const coincidenciasA = (a.genres ?? []).filter(genero => generosAtuais.has(genero.mal_id)).length;
            const coincidenciasB = (b.genres ?? []).filter(genero => generosAtuais.has(genero.mal_id)).length;
            return coincidenciasB - coincidenciasA || (b.score ?? 0) - (a.score ?? 0);
        })
        .slice(0, 4);

    mostrarParecidos(parecidos);

    } catch (erro) {
        console.error("Failed to load similar anime:", erro)
        }
    }

async function carregarCast() {
    try {
        const resposta = await tenraiFetch(`/anime/${id}/characters`);
        const elenco = (resposta.data ?? []).slice(0, 24);

        mostrarCast(elenco);
    } catch (erro) {
        console.error("Failed to load cast:", erro);
    }
}

function mostrarCast(elenco) {
    const lista = document.querySelector(".cast-list");
    if (!lista) return;

    if (!elenco.length) {
        lista.innerHTML = `<p class="cast-vazio">No cast information available.</p>`;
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
                ${dublador ? `<span class="cast-dublador">VA: ${escaparHTML(dublador.person?.name ?? "")}</span>` : ""}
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
                    <p>${anime.type ?? "Anime"} · ${anime.year ?? "---"} · ${anime.episodes ?? "?"} eps · ★ ${anime.score == null ? "—" : Number(anime.score).toFixed(2)}</p>
                </div>
           </div>
        `;
        });
}

const searchInput = document.querySelector(".search-box input");
const searchButton = document.querySelector(".search-box button");

const painelEpisodios = document.querySelector('[data-painel="episodes"]');
const secaoEpisodios = document.querySelector(".area-detalhes .episodios");
if (painelEpisodios && secaoEpisodios) painelEpisodios.append(secaoEpisodios);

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

function montarCaixaNotas(titulo, episodios) {
    if (!episodios.length) {
        return `<span class="highest-titulo">${escaparHTML(titulo)}</span>
                <p class="highest-vazio">Nenhum episódio com nota ainda.</p>`;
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

    boxEsquerda.innerHTML = montarCaixaNotas("Highest rated", maiores);
    boxDireita.innerHTML = montarCaixaNotas("Lowest rated", menores);
}