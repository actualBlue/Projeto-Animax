const TMDB_API = ["localhost", "127.0.0.1"].includes(location.hostname)
    ? "http://127.0.0.1:4001/api/tmdb"
    : "/api/tmdb";

async function buscarBannerTmdb(idTmdb, tipo = "tv") {
    const resposta = await fetch(
        `${TMDB_API}/${tipo}/${idTmdb}`,
        {
            headers: {
                Accept: "application/json"
            }
        }
    );

    const dados = await resposta.json();

    if (!resposta.ok) {
        throw new Error(
            dados.status_message || `TMDB error: ${resposta.status}`
        );
    }

    if (!dados.backdrop_path) {
        return null;
    }

    return `https://image.tmdb.org/t/p/w1280${dados.backdrop_path}`;
}

const buscasAnimeTmdb = new Map();

function buscarCadastroAnimeTmdb(anime) {
    const chave = `${anime.type}:${anime.mal_id}`;
    if (!buscasAnimeTmdb.has(chave)) {
        const busca = pesquisarCadastroAnimeTmdb(anime).catch(erro => {
            buscasAnimeTmdb.delete(chave);
            throw erro;
        });
        buscasAnimeTmdb.set(chave, busca);
    }
    return buscasAnimeTmdb.get(chave);
}

async function buscarBannerPorAnime(anime) {
    const resultado = await buscarCadastroAnimeTmdb(anime);
    return resultado?.backdrop_path
        ? `https://image.tmdb.org/t/p/w1280${resultado.backdrop_path}`
        : null;
}

async function pesquisarCadastroAnimeTmdb(anime) {
    const tipo = anime.type === "Movie" ? "movie" : "tv";

    // Titles
    const titulos = [
        anime.title_english,
        anime.title_japanese,
        anime.title
    ].filter(Boolean);

    // Title without a season
    const tituloBase = (anime.title_english || anime.title || "")
        .replace(/\s+(?:\d+(?:st|nd|rd|th)\s+)?season\b.*$/i, "")
        .replace(/\s+part\s+\d+.*$/i, "")
        .trim();

    const buscas = [...new Set([...titulos, tituloBase])];

    for (const titulo of buscas) {
        const parametros = new URLSearchParams({
            query: titulo,
            language: "en-US",
            include_adult: "false"
        });

        const resposta = await fetch(
            `${TMDB_API}/search/${tipo}?${parametros}`,
            {
                headers: {
                    Accept: "application/json"
                }
            }
        );

        if (!resposta.ok) {
            throw new Error(`TMDB search failed: ${resposta.status}`);
        }

        const dados = await resposta.json();

        // Resultados com banner
        const candidatos = (dados.results || []).filter(item =>
            item.backdrop_path &&
            item.genre_ids?.includes(16) &&
            item.original_language === "ja"
        );

        const normalizar = texto =>
            (texto || "").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

        const resultado = candidatos.find(item =>
            [item.name, item.title, item.original_name, item.original_title]
                .some(nome => normalizar(nome) === normalizar(titulo))
        ) || candidatos[0];

        if (resultado) {
            return resultado;
        }
    }

    return null;
}

const detalhesTmdbCache = new Map();

function carregarDadosTmdb(caminho) {
    if (!detalhesTmdbCache.has(caminho)) {
        const pedido = (async () => {
            const resposta = await fetch(`${TMDB_API}${caminho}`, {
                headers: {
                    Accept: "application/json"
                }
            });
            if (!resposta.ok) throw new Error(`TMDB error: ${resposta.status}`);
            return resposta.json();
        })().catch(erro => {
            detalhesTmdbCache.delete(caminho);
            throw erro;
        });
        detalhesTmdbCache.set(caminho, pedido);
    }
    return detalhesTmdbCache.get(caminho);
}

function normalizarTitulo(texto) {
    return (texto || "").normalize("NFKC")
        .toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
}

function similaridadeTitulo(a, b) {
    const palavras = texto => new Set((texto || "").toLowerCase().match(/[\p{L}\p{N}]+/gu) || []);
    const A = palavras(a);
    const B = palavras(b);
    if (!A.size || !B.size) return 0;
    let comum = 0;
    for (const palavra of A) if (B.has(palavra)) comum++;
    return comum / Math.min(A.size, B.size);
}

async function buscarImagemEpisodioTmdb(anime, episodio) {
    if (!anime || anime.type === "Movie") return null;
    const cadastro = await buscarCadastroAnimeTmdb(anime);
    if (!cadastro) return null;

    const serie = await carregarDadosTmdb(`/tv/${cadastro.id}?language=en-US`);
    const dia = valor => valor ? Date.parse(String(valor).slice(0, 10)) : NaN;
    const DIA = 86400000;
    const margem = 2 * DIA;    const tolerancia = 45 * DIA;    const dataEp = dia(episodio.aired);
    const dataAnime = dia(anime.aired?.from);

    const referencia = Number.isFinite(dataEp) ? dataEp : dataAnime;
    if (!Number.isFinite(referencia)) return null;

    const temporadas = (serie.seasons || [])
        .filter(temporada => Number.isFinite(dia(temporada.air_date)) &&
            dia(temporada.air_date) <= referencia + 60 * DIA)
        .sort((a, b) => Math.abs(dia(a.air_date) - referencia) - Math.abs(dia(b.air_date) - referencia))
        .slice(0, 4);

    const titulosBrutos = [episodio.title, episodio.title_japanese, episodio.title_romanji].filter(Boolean);
    const titulos = titulosBrutos.map(normalizarTitulo);
    const candidatos = [];

    for (const temporada of temporadas) {
        const dados = await carregarDadosTmdb(`/tv/${cadastro.id}/season/${temporada.season_number}?language=en-US`);
        for (const item of dados.episodes || []) {
            const dataItem = dia(item.air_date);
            const delta = Number.isFinite(dataEp) && Number.isFinite(dataItem)
                ? Math.abs(dataEp - dataItem) : NaN;
            const nome = normalizarTitulo(item.name);

            const exato = titulos.includes(nome);
            const contido = nome.length >= 8 &&
                titulos.some(titulo => titulo.length >= 8 && (titulo.includes(nome) || nome.includes(titulo)));
            const palavras = !exato && !contido &&
                titulosBrutos.some(titulo => similaridadeTitulo(titulo, item.name) >= 0.6);
            const numeroConfere = item.episode_number === Number(episodio.mal_id);
            const dataExata = Number.isFinite(delta) && delta <= margem;
            const dataProxima = Number.isFinite(delta) && delta <= tolerancia;
            const mesmaEstreia = Number.isFinite(dataAnime) &&
                Math.abs(dataAnime - dia(temporada.air_date)) <= tolerancia;

            let pontos = 0;
            if (exato) pontos += 4;
            else if (contido || palavras) pontos += 2;
            if (dataExata) pontos += 3;
            else if (dataProxima) pontos += 1;
            if (numeroConfere) pontos += 3;
            if (mesmaEstreia) pontos += 1;

            if (pontos >= 5 || (exato && !Number.isFinite(dataEp))) {
                candidatos.push({ ...item, pontos });
            }
        }
    }

    if (!candidatos.length) return null;
    const maior = Math.max(...candidatos.map(candidato => candidato.pontos));
    const melhores = candidatos.filter(candidato => candidato.pontos === maior);

    if (melhores.length !== 1 || !melhores[0].still_path) return null;
    return `https://image.tmdb.org/t/p/original${melhores[0].still_path}`;
}
