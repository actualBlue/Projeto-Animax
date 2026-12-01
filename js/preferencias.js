// Textos da interface em cada idioma
const traducoes = {
    en: {
        "page.home": "Animax",
        "page.catalog": "Catalog",
        "page.details": "Anime Details",
        "search.placeholder": "Search animes...",
        "search.aria": "Search anime",
        "search.suggestions": "Anime suggestions",
        "search.loading": "Searching...",
        "search.noResults": "No anime found",
        "search.error": "Could not load suggestions",
        "search.viewAll": "View all results",
        "nav.home": "Home",
        "nav.catalog": "Catalog",
        "settings.language": "Select language",
        "settings.colors": "Select color scheme",
        "palette.animax": "Night",
        "palette.monochrome": "Monochrome",
        "palette.portal": "Violet",
        "palette.aurora": "Aurora",
        "banner.featured": "Featured",
        "banner.newRelease": "New release",
        "banner.trending": "Trending",
        "banner.show": "Show",
        "banner.group": "Featured anime",
        "button.details": "See details",
        "button.favorite": "Favorite - WIP",
        "button.favoriteDetails": "Join to Favorite - WIP",
        "button.seeAll": "See all",
        "button.previous": "Previous",
        "button.next": "Next",
        "section.trending": "Trending",
        "section.recent": "Recent releases",
        "section.movies": "Movies top rated",
        "section.recommended": "Recommended",
        "genre.action": "Action",
        "genre.adventure": "Adventure",
        "genre.comedy": "Comedy",
        "genre.drama": "Drama",
        "genre.fantasy": "Fantasy",
        "genre.horror": "Horror",
        "genre.romance": "Romance",
        "genre.sciFi": "Science Fiction",
        "genre.sports": "Sports",
        "genre.sliceOfLife": "Slice of Life",
        "genre.supernatural": "Supernatural",
        "genre.suspense": "Suspense",
        "genre.martialArts": "Martial Arts",
        "genre.music": "Music",
        "type.tv": "TV",
        "type.movie": "Movie",
        "catalog.description": "Explore new animes and find your new favorites.",
        "catalog.filters": "Catalog filters",
        "filter.genre": "Genre",
        "filter.all": "All",
        "filter.rating": "Rating",
        "filter.any": "Any",
        "filter.year": "Year",
        "filter.status": "Status",
        "filter.completed": "Completed",
        "filter.airing": "Airing",
        "filter.type": "Type",
        "filter.sort": "Sort by",
        "filter.clear": "Clear filters",
        "filter.options": "Filter options",
        "sort.popular": "Most popular",
        "sort.highest": "Highest rated",
        "sort.lowest": "Lowest rated",
        "sort.az": "A–Z",
        "sort.za": "Z–A",
        "sort.newest": "Newest",
        "sort.oldest": "Oldest",
        "sort.aired": "Aired",
        "tab.overview": "Overview",
        "tab.episodes": "Episodes",
        "details.communityRating": "Community Rating",
        "details.animeDetails": "Anime Details",
        "details.format": "Format",
        "details.status": "Status",
        "details.episodes": "Episodes",
        "details.episodeDuration": "Episode Duration",
        "details.airingPeriod": "Airing Period",
        "details.season": "Season",
        "details.studio": "Studio",
        "details.source": "Source",
        "details.genres": "Genres",
        "details.themes": "Themes",
        "details.demographic": "Demographic",
        "details.moreLikeThis": "More like this",
        "details.cast": "Cast",
        "sort.highestScore": "Highest score",
        "sort.lowestScore": "Lowest score",
        "details.title": "Title",
        "details.media": "Media",
        "details.action": "Action",
        "details.comments": "Comments",
        "details.zeroComments": "0 Comments",
        "sort.mostRecent": "Most recent",
        "sort.mostLiked": "Most Liked",
        "comments.placeholder": "Write your comment...",
        "comments.post": "Post comment - WIP",
        "ui.loading": "Loading...",
        "ui.loadingAnime": "Loading animes...",
        "ui.noAnime": "No anime found",
        "ui.noRecommendations": "No recommendations found.",
        "ui.failedAnime": "Failed to load anime. Please try again in a few seconds.",
        "ui.tooManyRequests": "Too many requests. Please try again in a few seconds.",
        "ui.episodes": "Episodes",
        "ui.unknown": "Unknown",
        "ui.present": "Present",
        "ui.readMore": "Read more",
        "ui.readLess": "Read less",
        "ui.noDescription": "Description unavailable",
        "ui.notFound": "Anime not found",
        "ui.detailsUnavailable": "The details for this anime could not be loaded",
        "ui.basedOn": "Based on {count} ratings",
        "ui.ranking": "#{rank} Anime Ranking",
        "ui.noRanking": "Unranked",
        "collection.alta": "Trending",
        "collection.lancamentos": "New releases",
        "collection.filmes": "Highest rated films",
        "collection.recomendados": "Recommended for you",
        "collectionDescription.alta": "The anime everyone’s talking about right now.",
        "collectionDescription.lancamentos": "Check out the latest anime releases.",
        "collectionDescription.filmes": "Discover highly-rated anime films.",
        "collectionDescription.recomendados": "Animes recommended based on your viewing history.",
        "ui.ratings": "ratings",
        "ui.rating": "Rate",
        "ui.appalling": "Appalling",
        "ui.horrible": "Horrible",
        "ui.veryBad": "Very Bad",
        "ui.bad": "Bad",
        "ui.average": "Average",
        "ui.fine": "Fine",
        "ui.good": "Good",
        "ui.veryGood": "Very Good",
        "ui.masterpiece": "Masterpiece",
        "ui.peakFiction": "Peak Fiction",
        "ui.noCast": "No cast information available.",
        "ui.noEpisodeTitle": "No title",
        "ui.episodeDateUnavailable": "Date unavailable",
        "ui.durationUnavailable": "Duration unavailable",
        "ui.noDescriptionAvailable": "No description available",
        "ui.episode": "Episode",
        "ui.close": "Close dialog",
        "ui.rateEpisode": "Rate Episode - WIP",
        "ui.noRatedEpisodes": "No episodes rated yet.",
        "ui.highestRated": "Highest rated",
        "ui.lowestRated": "Lowest rated",
        "ui.films": "Films",
        "ui.status.finished": "Finished",
        "ui.status.airing": "Currently airing",
        "ui.status.notYetAired": "Not yet aired",
        "ui.season.winter": "Winter",
        "ui.season.spring": "Spring",
        "ui.season.summer": "Summer",
        "ui.season.fall": "Fall",
        "ui.source": "Source",
        "ui.episodeShort": "eps",
        "ui.rateLoadError": "Could not load this episode. Please try again in a few seconds.",
        "ui.episodeLoadError": "Please wait a few seconds and try again.",
        "ui.status.finishedAiring": "Finished Airing",
        "ui.status.toBeAnnounced": "To Be Announced",
        "ui.type.movie": "Movie",
        "ui.type.tv": "TV",
        "ui.type.ova": "OVA",
        "ui.type.ona": "ONA",
        "ui.type.special": "Special",
        "ui.type.music": "Music",
        "ui.voiceActor": "VA"
    },
    pt: {
        "page.home": "Animax",
        "page.catalog": "Catálogo",
        "page.details": "Detalhes do anime",
        "search.placeholder": "Buscar animes...",
        "search.aria": "Buscar anime",
        "search.suggestions": "Sugestões de animes",
        "search.loading": "Buscando...",
        "search.noResults": "Nenhum anime encontrado",
        "search.error": "Não foi possível carregar as sugestões",
        "search.viewAll": "Ver todos os resultados",
        "nav.home": "Início",
        "nav.catalog": "Catálogo",
        "settings.language": "Selecionar idioma",
        "settings.colors": "Selecionar esquema de cores",
        "palette.animax": "Noturno",
        "palette.monochrome": "Monocromático",
        "palette.portal": "Violeta",
        "palette.aurora": "Aurora",
        "banner.featured": "Em destaque",
        "banner.newRelease": "Lançamento",
        "banner.trending": "Em alta",
        "banner.show": "Exibir",
        "banner.group": "Animes em destaque",
        "button.details": "Ver detalhes",
        "button.favorite": "Favoritar - em breve",
        "button.favoriteDetails": "Adicionar aos favoritos - em breve",
        "button.seeAll": "Ver todos",
        "button.previous": "Anterior",
        "button.next": "Próximo",
        "section.trending": "Em alta",
        "section.recent": "Lançamentos recentes",
        "section.movies": "Filmes mais bem avaliados",
        "section.recommended": "Recomendados",
        "genre.action": "Ação",
        "genre.adventure": "Aventura",
        "genre.comedy": "Comédia",
        "genre.drama": "Drama",
        "genre.fantasy": "Fantasia",
        "genre.horror": "Terror",
        "genre.romance": "Romance",
        "genre.sciFi": "Ficção científica",
        "genre.sports": "Esportes",
        "genre.sliceOfLife": "Cotidiano",
        "genre.supernatural": "Sobrenatural",
        "genre.suspense": "Suspense",
        "genre.martialArts": "Artes marciais",
        "genre.music": "Música",
        "type.tv": "TV",
        "type.movie": "Filme",
        "catalog.description": "Explore novos animes e encontre seus próximos favoritos.",
        "catalog.filters": "Filtros do catálogo",
        "filter.genre": "Gênero",
        "filter.all": "Todos",
        "filter.rating": "Nota",
        "filter.any": "Qualquer",
        "filter.year": "Ano",
        "filter.status": "Status",
        "filter.completed": "Concluído",
        "filter.airing": "Em exibição",
        "filter.type": "Tipo",
        "filter.sort": "Ordenar por",
        "filter.clear": "Limpar filtros",
        "filter.options": "Opções de filtro",
        "sort.popular": "Mais populares",
        "sort.highest": "Maior nota",
        "sort.lowest": "Menor nota",
        "sort.az": "A–Z",
        "sort.za": "Z–A",
        "sort.newest": "Mais recentes",
        "sort.oldest": "Mais antigos",
        "sort.aired": "Exibição",
        "tab.overview": "Visão geral",
        "tab.episodes": "Episódios",
        "details.communityRating": "Nota da comunidade",
        "details.animeDetails": "Detalhes do anime",
        "details.format": "Formato",
        "details.status": "Status",
        "details.episodes": "Episódios",
        "details.episodeDuration": "Duração do episódio",
        "details.airingPeriod": "Período de exibição",
        "details.season": "Temporada",
        "details.studio": "Estúdio",
        "details.source": "Origem",
        "details.genres": "Gêneros",
        "details.themes": "Temas",
        "details.demographic": "Demografia",
        "details.moreLikeThis": "Parecidos com este",
        "details.cast": "Elenco",
        "sort.highestScore": "Maior nota",
        "sort.lowestScore": "Menor nota",
        "details.title": "Título",
        "details.media": "Média",
        "details.action": "Ação",
        "details.comments": "Comentários",
        "details.zeroComments": "0 comentários",
        "sort.mostRecent": "Mais recentes",
        "sort.mostLiked": "Mais curtidos",
        "comments.placeholder": "Escreva seu comentário...",
        "comments.post": "Publicar comentário - em breve",
        "ui.loading": "Carregando...",
        "ui.loadingAnime": "Carregando animes...",
        "ui.noAnime": "Nenhum anime encontrado",
        "ui.noRecommendations": "Nenhuma recomendação encontrada.",
        "ui.failedAnime": "Não foi possível carregar os animes. Tente novamente em alguns segundos.",
        "ui.tooManyRequests": "Muitas solicitações. Tente novamente em alguns segundos.",
        "ui.episodes": "Episódios",
        "ui.unknown": "Desconhecido",
        "ui.present": "Até o momento",
        "ui.readMore": "Ler mais",
        "ui.readLess": "Ler menos",
        "ui.noDescription": "Descrição indisponível",
        "ui.notFound": "Anime não encontrado",
        "ui.detailsUnavailable": "Não foi possível carregar os detalhes deste anime",
        "ui.basedOn": "Com base em {count} avaliações",
        "ui.ranking": "Anime #{rank} no ranking",
        "ui.noRanking": "Sem classificação",
        "collection.alta": "Em alta",
        "collection.lancamentos": "Lançamentos",
        "collection.filmes": "Filmes mais bem avaliados",
        "collection.recomendados": "Recomendados para você",
        "collectionDescription.alta": "Os animes mais comentados do momento.",
        "collectionDescription.lancamentos": "Confira os lançamentos mais recentes.",
        "collectionDescription.filmes": "Descubra filmes de anime muito bem avaliados.",
        "collectionDescription.recomendados": "Animes recomendados para você.",
        "ui.ratings": "avaliações",
        "ui.rating": "Avaliar",
        "ui.appalling": "Péssima",
        "ui.horrible": "Horrível",
        "ui.veryBad": "Muito ruim",
        "ui.bad": "Ruim",
        "ui.average": "Mediana",
        "ui.fine": "Razoável",
        "ui.good": "Boa",
        "ui.veryGood": "Muito boa",
        "ui.masterpiece": "Obra-prima",
        "ui.peakFiction": "Ficção excepcional",
        "ui.noCast": "Nenhuma informação do elenco disponível.",
        "ui.noEpisodeTitle": "Sem título",
        "ui.episodeDateUnavailable": "Data indisponível",
        "ui.durationUnavailable": "Duração indisponível",
        "ui.noDescriptionAvailable": "Descrição indisponível",
        "ui.episode": "Episódio",
        "ui.close": "Fechar janela",
        "ui.rateEpisode": "Avaliar episódio - em breve",
        "ui.noRatedEpisodes": "Nenhum episódio avaliado ainda.",
        "ui.highestRated": "Maior nota",
        "ui.lowestRated": "Menor nota",
        "ui.films": "Filmes",
        "ui.status.finished": "Concluído",
        "ui.status.airing": "Em exibição",
        "ui.status.notYetAired": "Ainda não estreou",
        "ui.season.winter": "Inverno",
        "ui.season.spring": "Primavera",
        "ui.season.summer": "Verão",
        "ui.season.fall": "Outono",
        "ui.source": "Origem",
        "ui.episodeShort": "eps",
        "ui.rateLoadError": "Não foi possível carregar este episódio. Tente novamente em alguns segundos.",
        "ui.episodeLoadError": "Aguarde alguns segundos e tente novamente.",
        "ui.status.finishedAiring": "Exibição concluída",
        "ui.status.toBeAnnounced": "A definir",
        "ui.type.movie": "Filme",
        "ui.type.tv": "TV",
        "ui.type.ova": "OVA",
        "ui.type.ona": "ONA",
        "ui.type.special": "Especial",
        "ui.type.music": "Música",
        "ui.voiceActor": "Dublador"
    }
};

const paletas = ["animax", "monocromatico", "portal-violeta", "aurora-noturna"];
const seletorIdioma = document.querySelector("#language-select");
const seletorCores = document.querySelector("#colors");
const idiomaSalvo = localStorage.getItem("animax-idioma");
const paletaSalva = localStorage.getItem("animax-paleta");
const cacheTraducoes = new Map();
const traducoesPendentes = new Map();
const termosAnimePt = {
    "Action": "Ação",
    "Adventure": "Aventura",
    "Avant Garde": "Vanguarda",
    "Award Winning": "Premiado",
    "Boys Love": "Amor entre rapazes",
    "Comedy": "Comédia",
    "Drama": "Drama",
    "Fantasy": "Fantasia",
    "Girls Love": "Amor entre garotas",
    "Gourmet": "Gastronomia",
    "Horror": "Terror",
    "Mystery": "Mistério",
    "Romance": "Romance",
    "Sci-Fi": "Ficção científica",
    "Slice of Life": "Cotidiano",
    "Sports": "Esportes",
    "Supernatural": "Sobrenatural",
    "Suspense": "Suspense",
    "Anthropomorphic": "Antropomórfico",
    "CGDCT": "Garotas fofas fazendo coisas fofas",
    "Childcare": "Cuidados infantis",
    "Combat Sports": "Esportes de combate",
    "Crossdressing": "Cross-dressing",
    "Delinquents": "Delinquentes",
    "Educational": "Educativo",
    "Gag Humor": "Humor pastelão",
    "Gender Bender": "Troca de gênero",
    "Gore": "Violência gráfica",
    "Harem": "Harém",
    "High Stakes": "Altas apostas",
    "Historical": "Histórico",
    "Isekai": "Isekai",
    "Iyashikei": "Iyashikei",
    "Love Polygon": "Relações amorosas complexas",
    "Magical Sex Shift": "Mudança mágica de sexo",
    "Medical": "Medicina",
    "Memoir": "Memórias",
    "Military": "Militar",
    "Music": "Música",
    "Mythology": "Mitologia",
    "Organized Crime": "Crime organizado",
    "Otaku Culture": "Cultura otaku",
    "Parody": "Paródia",
    "Performing Arts": "Artes cênicas",
    "Pets": "Animais de estimação",
    "Psychological": "Psicológico",
    "Racing": "Corrida",
    "Reincarnation": "Reencarnação",
    "Reverse Harem": "Harém reverso",
    "Samurai": "Samurai",
    "School": "Escola",
    "Showbiz": "Entretenimento",
    "Space": "Espaço",
    "Strategy Game": "Jogo de estratégia",
    "Super Power": "Superpoderes",
    "Survival": "Sobrevivência",
    "Team Sports": "Esportes coletivos",
    "Time Travel": "Viagem no tempo",
    "Video Game": "Videogame",
    "Visual Arts": "Artes visuais",
    "Workplace": "Ambiente de trabalho",
    "Kids": "Infantil",
    "Seinen": "Seinen",
    "Shoujo": "Shoujo",
    "Shounen": "Shounen",
    "Josei": "Josei",
    "Original": "Original",
    "Manga": "Mangá",
    "Light novel": "Light novel",
    "Novel": "Romance",
    "Visual novel": "Visual novel",
    "Game": "Jogo",
    "Web manga": "Mangá digital",
    "Web novel": "Romance digital",
    "4-koma manga": "Mangá yonkoma",
    "Other": "Outro"
};

// Busca uma tradução e mantém o inglês como alternativa
function textoUI(chave, valores = {}) {
    let texto = traducoes[document.documentElement.lang]?.[chave]
        ?? traducoes.en[chave]
        ?? chave;

    Object.entries(valores).forEach(([nome, valor]) => {
        texto = texto.replace(`{${nome}}`, valor);
    });

    return texto;
}

// Traduz os formatos de anime mais comuns
function textoTipoAnime(tipo) {
    if (!tipo) return "—";

    const chave = `ui.type.${tipo.toLowerCase()}`;
    const traducao = textoUI(chave);
    return traducao === chave ? tipo : traducao;
}

function textoTermoAnime(termo) {
    if (document.documentElement.lang !== "pt") return termo;
    return termosAnimePt[termo] ?? termo;
}

function dividirTexto(texto, limite = 450) {
    const partes = [];
    let atual = "";
    const frases = texto.match(/[^.!?]+[.!?]+|[^.!?]+$/g) ?? [texto];

    for (const frase of frases) {
        let restante = frase.trim();

        while (restante.length > limite) {
            let corte = restante.lastIndexOf(" ", limite);
            if (corte < limite / 2) corte = limite;
            const trecho = restante.slice(0, corte).trim();
            if (atual) partes.push(atual);
            partes.push(trecho);
            atual = "";
            restante = restante.slice(corte).trim();
        }

        if (!restante) continue;
        if (atual && atual.length + restante.length + 1 > limite) {
            partes.push(atual);
            atual = "";
        }
        atual = atual ? `${atual} ${restante}` : restante;
    }

    if (atual) partes.push(atual);
    return partes;
}

function chaveCacheTraducao(texto) {
    let hash = 2166136261;
    for (let indice = 0; indice < texto.length; indice++) {
        hash = Math.imul(hash ^ texto.charCodeAt(indice), 16777619);
    }
    return `animax-traducao-v3-pt-${(hash >>> 0).toString(36)}-${texto.length}`;
}

async function traduzirTexto(texto) {
    if (!texto || document.documentElement.lang !== "pt") return texto;

    const chave = chaveCacheTraducao(texto);
    if (cacheTraducoes.has(chave)) return cacheTraducoes.get(chave);
    if (traducoesPendentes.has(chave)) return traducoesPendentes.get(chave);

    try {
        const salvo = localStorage.getItem(chave);
        if (salvo) {
            const cache = JSON.parse(salvo);
            if (cache.original === texto) {
                cacheTraducoes.set(chave, cache.traducao);
                return cache.traducao;
            }
        }
    } catch (erro) {
        console.warn("Não foi possível ler o cache de traduções:", erro);
    }

    const traducaoPendente = (async () => {
        const partes = dividirTexto(texto);
        const resultado = [];

        for (const parte of partes) {
            const url = new URL("https://api.mymemory.translated.net/get");
            url.searchParams.set("q", parte);
            url.searchParams.set("langpair", "en|pt-BR");

            const resposta = await fetch(url);
            if (!resposta.ok) {
                throw new Error(`MyMemory respondeu com status ${resposta.status}`);
            }

            const dados = await resposta.json();
            if (dados.responseStatus !== 200 || !dados.responseData?.translatedText) {
                throw new Error(dados.responseDetails || "MyMemory não retornou uma tradução.");
            }
            resultado.push(dados.responseData.translatedText);
        }

        return resultado.map(parte => parte.trim()).join(" ");
    })()
        .then(traducao => {
            cacheTraducoes.set(chave, traducao);
            try {
                localStorage.setItem(chave, JSON.stringify({ original: texto, traducao }));
            } catch (erro) {
                console.warn("Não foi possível salvar a tradução no cache:", erro);
            }
            return traducao;
        })
        .finally(() => traducoesPendentes.delete(chave));

    traducoesPendentes.set(chave, traducaoPendente);
    return traducaoPendente;
}

// Aplica as traduções marcadas no HTML
function aplicarIdioma(idioma) {
    const idiomaValido = idioma === "pt" ? "pt" : "en";
    document.documentElement.lang = idiomaValido;

    document.querySelectorAll("[data-i18n]").forEach(elemento => {
        elemento.textContent = textoUI(elemento.dataset.i18n);
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach(elemento => {
        elemento.placeholder = textoUI(elemento.dataset.i18nPlaceholder);
    });

    document.querySelectorAll("[data-i18n-aria]").forEach(elemento => {
        elemento.setAttribute("aria-label", textoUI(elemento.dataset.i18nAria));
    });

    document.dispatchEvent(new Event("animax-language-change"));
}

// Aplica uma paleta de cores sem mudar o layout
function aplicarPaleta(paleta) {
    const paletaValida = paletas.includes(paleta) ? paleta : "animax";
    document.documentElement.dataset.palette = paletaValida;
}

aplicarIdioma(idiomaSalvo);
aplicarPaleta(paletaSalva);

if (seletorIdioma) {
    seletorIdioma.value = document.documentElement.lang;
    seletorIdioma.addEventListener("change", () => {
        aplicarIdioma(seletorIdioma.value);
        localStorage.setItem("animax-idioma", document.documentElement.lang);
    });
}

if (seletorCores) {
    seletorCores.value = document.documentElement.dataset.palette;
    seletorCores.addEventListener("change", () => {
        aplicarPaleta(seletorCores.value);
        localStorage.setItem("animax-paleta", document.documentElement.dataset.palette);
    });
}
