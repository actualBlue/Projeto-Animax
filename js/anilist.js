const ANILIST_CACHE_PREFIX = "animax:anilist:v2:";
const ANILIST_CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const ANILIST_BATCH_SIZE = 50;
const ANILIST_BATCH_DELAY_MS = 250;
const ANILIST_REQUEST_INTERVAL_MS = 1000;
const anilistCache = new Map();
const requisicoesAnilist = new Map();
const idsAnilistPendentes = new Set();
let timerLoteAnilist = null;
let consultandoAnilist = false;
let proximaRequisicaoAnilist = 0;
let pausaAnilistAte = 0;

function lerCacheAnilist(id) {
    const cacheMemoria = anilistCache.get(id);
    if (cacheMemoria && Date.now() - cacheMemoria.timestamp < ANILIST_CACHE_TTL_MS) {
        return cacheMemoria.data;
    }

    anilistCache.delete(id);

    try {
        const chave = `${ANILIST_CACHE_PREFIX}${id}`;
        const cacheSalvo = JSON.parse(sessionStorage.getItem(chave));

        if (cacheSalvo && Date.now() - cacheSalvo.timestamp < ANILIST_CACHE_TTL_MS) {
            anilistCache.set(id, cacheSalvo);
            return cacheSalvo.data;
        }

        if (cacheSalvo) sessionStorage.removeItem(chave);
    } catch {}

    return undefined;
}

function salvarCacheAnilist(id, data) {
    const cache = { timestamp: Date.now(), data };
    anilistCache.set(id, cache);

    try {
        sessionStorage.setItem(`${ANILIST_CACHE_PREFIX}${id}`, JSON.stringify(cache));
    } catch {}
}

function programarLoteAnilist(atraso = ANILIST_BATCH_DELAY_MS) {
    if (timerLoteAnilist !== null || consultandoAnilist || idsAnilistPendentes.size === 0) {
        return;
    }

    timerLoteAnilist = setTimeout(() => {
        timerLoteAnilist = null;
        enviarLoteAnilist();
    }, atraso);
}

function buscarInfoAnilist(id) {
    const cache = lerCacheAnilist(id);
    if (cache !== undefined) return Promise.resolve(cache);

    if (Date.now() < pausaAnilistAte) {
        const erro = new Error("AniList is temporarily rate-limited");
        erro.status = 429;
        return Promise.reject(erro);
    }

    const requisicaoExistente = requisicoesAnilist.get(id);
    if (requisicaoExistente) return requisicaoExistente.promise;

    let resolve;
    let reject;
    const promise = new Promise((resolver, rejeitar) => {
        resolve = resolver;
        reject = rejeitar;
    });

    requisicoesAnilist.set(id, { promise, resolve, reject });
    idsAnilistPendentes.add(id);
    programarLoteAnilist();
    return promise;
}

async function enviarLoteAnilist() {
    if (consultandoAnilist || idsAnilistPendentes.size === 0) return;

    consultandoAnilist = true;
    let ids = [];

    try {
        const espera = Math.max(
            proximaRequisicaoAnilist - Date.now(),
            pausaAnilistAte - Date.now(),
            0
        );
        if (espera > 0) await new Promise(resolve => setTimeout(resolve, espera));

        ids = [...idsAnilistPendentes].slice(0, ANILIST_BATCH_SIZE);
        ids.forEach(id => idsAnilistPendentes.delete(id));
        if (ids.length === 0) return;

        proximaRequisicaoAnilist = Date.now() + ANILIST_REQUEST_INTERVAL_MS;

        const query = `
        query ($ids: [Int]) {
            Page(perPage: 50) {
                media(idMal_in: $ids, type: ANIME) {
                    idMal
                    bannerImage
                    countryOfOrigin
                    format
                    duration
                    episodes
                    averageScore
                    studios(isMain: true) {
                        nodes {
                            name
                            isAnimationStudio
                        }
                    }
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

        let dados = {};
        try {
            dados = await resposta.json();
        } catch (erro) {
            if (resposta.ok) throw erro;
        }

        if (!resposta.ok || dados.errors) {
            const mensagem = dados.errors?.[0]?.message || `AniList HTTP ${resposta.status}`;
            const limiteAtingido = resposta.status === 429
                || /too many requests|rate limit/i.test(mensagem);
            const erro = new Error(mensagem);
            erro.status = limiteAtingido ? 429 : resposta.status;

            if (limiteAtingido) {
                const retryAfter = Number(resposta.headers.get("Retry-After"));
                pausaAnilistAte = Date.now() + (retryAfter > 0 ? retryAfter * 1000 : 15000);
            }

            throw erro;
        }

        const metadadosPorId = new Map(
            (dados.data?.Page?.media || [])
                .filter(anime => anime.idMal)
                .map(anime => [anime.idMal, anime])
        );

        ids.forEach(id => {
            const metadados = metadadosPorId.get(id) || null;
            salvarCacheAnilist(id, metadados);
            requisicoesAnilist.get(id)?.resolve(metadados);
            requisicoesAnilist.delete(id);
        });
    } catch (erro) {
        const idsRejeitados = erro.status === 429
            ? [...new Set([...ids, ...idsAnilistPendentes])]
            : ids;
        if (erro.status === 429) idsAnilistPendentes.clear();

        idsRejeitados.forEach(id => {
            requisicoesAnilist.get(id)?.reject(erro);
            requisicoesAnilist.delete(id);
        });
    } finally {
        consultandoAnilist = false;

        if (idsAnilistPendentes.size > 0) {
            const espera = Math.max(
                ANILIST_BATCH_DELAY_MS,
                proximaRequisicaoAnilist - Date.now(),
                pausaAnilistAte - Date.now()
            );
            programarLoteAnilist(espera);
        }
    }
}

// Metadados do AniList
async function buscarMetadadosAnilist(idsMal) {
    const ids = [...new Set((idsMal || [])
        .map(Number)
        .filter(id => Number.isInteger(id) && id > 0))];
    if (ids.length === 0) return {};

    const resultados = await Promise.all(
        ids.map(async id => [id, await buscarInfoAnilist(id)])
    );

    return Object.fromEntries(resultados.filter(([, metadados]) => metadados));
}

const FORMATOS_ANIME_ELEGIVEIS = new Set(["TV", "MOVIE", "SPECIAL", "OVA", "ONA"]);
const COMPANHIAS_ANIMACAO_CHINESAS = [
    "bilibili",
    "hmch",
    "elite animation",
    "build dream",
    "kung fu frog animation",
    "suoyi technology enabled vision",
    "tencent video",
    "youku",
    "iqiyi",
    "alibaba pictures",
    "shanghai animation film studio"
];

function filtrarAnimesElegiveis(animes, metadados = {}) {
    return animes.filter(anime => {
        const origem = anime.source?.trim().toLowerCase();
        const temTemaVideoGame = anime.themes?.some(tema =>
            tema?.name?.trim().toLowerCase() === "video game"
        );
        if (origem === "mixed media" || temTemaVideoGame) return false;

        const info = metadados[anime.mal_id];
        const estudios = [
            ...(anime.studios || []),
            ...(info?.studios?.nodes || [])
        ];
        const temEstudioConhecido = estudios.some(estudio => {
            const nome = estudio?.name?.trim();
            return nome && !/^(unknown|n\/a|none|not available)$/i.test(nome);
        });
        if (!temEstudioConhecido) return false;

        if (info?.countryOfOrigin && info.countryOfOrigin !== "JP") return false;
        if (!info?.countryOfOrigin) {
            const companhias = [...estudios, ...(anime.producers || [])];
            const temCompanhiaChinesa = companhias.some(companhia => {
                const nome = companhia?.name?.trim().toLowerCase();
                return nome && COMPANHIAS_ANIMACAO_CHINESAS.some(
                    empresa => nome.includes(empresa)
                );
            });
            if (temCompanhiaChinesa) return false;
        }
        if (info?.format && !FORMATOS_ANIME_ELEGIVEIS.has(info.format)) return false;

        const nota = anime.score == null ? NaN : Number(anime.score);
        const notaBaixa = Number.isFinite(nota) && nota <= 5;
        const episodioUnico = Number(anime.episodes) === 1;
        if (notaBaixa && episodioUnico) return false;

        const duracaoAniList = Number(info?.duration);
        const textoDuracao = String(anime.duration || "");
        const horas = Number(textoDuracao.match(/(\d+(?:\.\d+)?)\s*hr/i)?.[1] || 0);
        const minutos = Number(textoDuracao.match(/(\d+(?:\.\d+)?)\s*min/i)?.[1] || 0);
        const segundos = Number(textoDuracao.match(/(\d+(?:\.\d+)?)\s*sec/i)?.[1] || 0);
        const duracao = Number.isFinite(duracaoAniList) && duracaoAniList > 0
            ? duracaoAniList
            : horas * 60 + minutos + segundos / 60;

        return !(duracao > 0 && duracao <= 10);
    });
}

// Banners
async function buscarBannersAnilist(idsMal) {
    const metadados = await buscarMetadadosAnilist(idsMal);
    const banners = {};

    Object.values(metadados).forEach(anime => {
        if (anime.idMal && anime.bannerImage) banners[anime.idMal] = anime.bannerImage;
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

// Detalhes dos animes
async function buscarDetalhesAnilist(idsMal) {
    const metadados = await buscarMetadadosAnilist(idsMal);
    const mapa = {};

    Object.entries(metadados).forEach(([id, anime]) => {
        mapa[id] = {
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
