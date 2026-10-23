const USAR_NOTAS_MAL = true;

const params = new URLSearchParams(window.location.search);
const id = Number(params.get("id"));
let animeAtual = null;

async function carregarDetalhes() {
    
    try {
        if (!id) throw new Error("ID de anime inválido na URL");
        const dados = await tenraiFetch(`/anime/${id}/full`);
        const anime = dados.data;
        animeAtual = anime;

        carregarParecidos(anime);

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

    document.querySelector("#descricao").textContent =
    removerWritten(anime.synopsis);

const nota = USAR_NOTAS_MAL ? anime.score : 0;
const quantidade = USAR_NOTAS_MAL ? anime.scored_by : 0;

document.querySelector("#nota").textContent =
    nota == null ? "—" : Number(nota).toLocaleString("pt-BR", {
        minimumFractionDigits: 1,
        maximumFractionDigits: 2
    });

document.querySelector("#avaliacao").textContent =
    `${nota ?? "—"}`;

document.querySelector("#ppl-nota").textContent =
    `Based on ${Number(quantidade ?? 0).toLocaleString("en-US")} ratings`;

        const destaque = document.querySelector(".destaques");

        function atualizarBanner(banner) {
            destaque.style.backgroundImage = banner
            ? `linear-gradient(
                to right,
                rgba(0, 0, 0, 0.90),
                rgba(0, 0, 0, 0.60),
                rgba(0, 0, 0, 0.20)
            ), url("${banner}")`
            : `linear-gradient(to right, #0e0e0e, #292929)`;
        }

        atualizarBanner(anime.trailer?.images?.maximum_image_url);

        buscarBannerPorAnime(anime)
            .then((bannerTmdb) => {
                if (bannerTmdb) atualizarBanner(bannerTmdb);
            })
            .catch((erro) => {
                console.warn(`Erro no banner de ${anime.title}:`, erro);
            });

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

       
        document.querySelector("#status").textContent = anime.status ?? "Unknow";
        document.querySelector("#tipo").textContent = anime.type ?? "Unknow";
        document.querySelector("#total-episodios").textContent = anime.episodes ?? "?";
        document.querySelector("#duracao").textContent = anime.duration ?? "Unknow";

        document.querySelector("#estudio").textContent =
            anime.studios?.map(studio => studio.name).join(", ") || "Unknow";

        document.querySelector("#origem").textContent = anime.source ?? "Unknow";

        document.querySelector("#lancamento").textContent = anime.aired?.from
            ? new Date(anime.aired.from).toLocaleDateString("pt-BR")
            : "Unknow";

        document.querySelector("#termino").textContent = anime.aired?.to
            ? new Date(anime.aired.to).toLocaleDateString("pt-BR")
            : "Airing";

        document.querySelector("#temporada").textContent = anime.season && anime.year
            ? `${anime.season} ${anime.year}`
            : "Unknow";

        document.querySelector("#produtores").textContent =
            anime.producers?.map(producer => producer.name).join(", ") || "Unknow";

        document.querySelector("#licenciadores").textContent =
            anime.licensors?.map(licensor => licensor.name).join(", ") || "Unknow";

        document.querySelector("#transmitido").textContent =
            anime.broadcast?.string ?? "Unknow";
       

    } catch (erro) {
        console.error(erro);

        document.querySelector("#titulo").textContent = "Anime not found";
        document.querySelector("#descricao").textContent = "The details for this anime could not be loaded";
    }
}

function removerWritten(texto) {
    if (!texto) return "Description unavailable";

    return texto.replace("[Written by MAL Rewrite]", "").trim();
}

carregarDetalhes();

const listaEps = document.querySelector("#lista-eps");
const ordem = document.querySelector("#ordem");

const btnAnterior = document.querySelector("#btn-anterior");
const btnProximo = document.querySelector("#btn-proxima");
const inputPagina =  document.querySelector("#pagina-atual");

let todosEpisodios = [];
let paginaAtual = 1;

const episodiosPorPagina = 10;
const paginasTenraiCache = {};

async function buscarEpisodiosTenrai(paginaTenrai) {
    if (paginasTenraiCache[paginaTenrai]) return paginasTenraiCache[paginaTenrai];   // Cache da página

    const dados = await tenraiFetch(`/anime/${id}/episodes?page=${paginaTenrai}`);

    if (!dados.data) {
        throw new Error("Tenrai não retornou episódios");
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
            <p style="color: white;">Await some seconds and try again</p>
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
            : "Data indisponível";

        const duracao = episodio.duration
            ? `${Math.round(episodio.duration / 60)} min`
            : "Duração indisponível"

        const imagemAnime = episodio.images?.jpg?.image_url || document.querySelector(".anime-img img").src;

        const sinopseCompleta = episodio?.synopsis || "No description avaliable";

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


        <button id="fechar" type="button" arial-label="Fechar modal">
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
    .catch(erro => console.warn("Não foi possível buscar a imagem do episódio:", erro));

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

async function carregarParecidos(animeAtual) {
   try {
    const generosIds = animeAtual.genres
        .slice(0, 2)
        .map(genero => genero.mal_id)
        .join(",");

    const dados = await tenraiFetch(`/anime?genres=${generosIds}&order_by=score&sort=desc&limit=6&sfw=true`);

     if (!dados.data) {
            throw new Error("Tenrai não retornou animes parecidos");
        }

    const parecidos = dados.data.filter(anime => anime.mal_id !== animeAtual.mal_id);

    mostrarParecidos(parecidos);

    } catch (erro) {
        console.error("Erro ao carregar animes parecidos:", erro)
        }
    }

function mostrarParecidos(animes) {
    const lista = document.querySelector(".recommended-list");

    lista.innerHTML = "";

    animes.forEach(anime => {
        lista.innerHTML += `
            <div class="recommended-card" onclick="window.location.href='detalhes.html?id=${anime.mal_id}'">
                <img id="card-anime" src="${anime.images.jpg.image_url}" alt="${escaparHTML(anime.title)}">

                <div class="recommended-info">
                    <h3>${escaparHTML(anime.title)}</h3>
                    <p>${anime.year ?? "---"} ${anime.episodes ?? "?"} eps</p>
                </div>
           </div>
        `;
        });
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


