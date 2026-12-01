async function buscarBannersAnilist(idsMal) {
    const query = `
    query ($ids: [Int]) {
        Page(perPage: 50) {
            media(idMal_in:$ids, type: ANIME) {
                idMal
                bannerImage
                }
            }
         }
    `;

    const resposta = await fetch("https://graphql.anilist.co", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "accept": "application/json"
        },
        body: JSON.stringify({
            query,
            variables: {
                ids: idsMal
            }
        })
    });

    const dados = await resposta.json();

    if (!resposta.ok || dados.errors) {
        throw new Error(
            dados.errors?.[0]?.message || "Failed to load banners"
        );
    }

    const banners = {};

    dados.data.Page.media.forEach((anime) => {
        if (anime.idMal && anime.bannerImage) {
            banners[anime.idMal] = anime.bannerImage;
        }
    });

    return banners;
}

const TIPOS_ANILIST = {
    TV: "TV",
    TV_SHORT: "TV Short",
    MOVIE: "Movie",
    SPECIAL: "Special",
    OVA: "OVA",
    ONA: "ONA",
    MUSIC: "Music",
    NOVEL: "Novel",
    PV: "PV",
    CM: "CM"
};

async function buscarDetalhesAnilist(idsMal) {
    const ids = [...new Set((idsMal || [])
        .map(Number)
        .filter(n => Number.isInteger(n) && n > 0))];
    if (!ids.length) return {};

    const query = `
    query ($ids: [Int]) {
        Page(perPage: 50) {
            media(idMal_in: $ids, type: ANIME) {
                idMal
                format
                episodes
                averageScore
            }
        }
    }`;

    const resposta = await fetch("https://graphql.anilist.co", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "accept": "application/json"
        },
        body: JSON.stringify({ query, variables: { ids } })
    });

    const dados = await resposta.json();

    if (!resposta.ok || dados.errors) {
        throw new Error(
            dados.errors?.[0]?.message || "Failed to load anime details"
        );
    }

    const mapa = {};

    (dados.data?.Page?.media || []).forEach((anime) => {
        if (!anime.idMal) return;
        mapa[anime.idMal] = {
            type: TIPOS_ANILIST[anime.format] ?? anime.format ?? null,
            episodes: anime.episodes ?? null,
            score: anime.averageScore == null ? null : anime.averageScore / 10
        };
    });

    return mapa;
}

async function completarDadosAnimes(animes) {
    const pendentes = (animes || []).filter(item =>
        item && (item.type == null || item.score == null || item.episodes == null)
    );

    if (!pendentes.length) return animes;

    try {
        const mapa = await buscarDetalhesAnilist(pendentes.map(item => item.mal_id));

        pendentes.forEach(item => {
            const extra = mapa[item.mal_id];
            if (!extra) return;
            if (item.type == null) item.type = extra.type;
            if (item.score == null) item.score = extra.score;
            if (item.episodes == null) item.episodes = extra.episodes;
        });
    } catch (erro) {
        console.warn("Failed to complete anime details:", erro);
    }

    return animes;
}
