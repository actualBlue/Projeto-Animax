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
            dados.status_message || `Erro TMDB: ${resposta.status}`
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

    // Títulos
    const titulos = [
        anime.title_english,
        anime.title_japanese,
        anime.title
    ].filter(Boolean);

    // Título sem temporada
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
            throw new Error(`Erro na busca TMDB: ${resposta.status}`);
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
            if (!resposta.ok) throw new Error(`Erro TMDB: ${resposta.status}`);
            return resposta.json();
        })().catch(erro => {
            detalhesTmdbCache.delete(caminho);
            throw erro;
        });
        detalhesTmdbCache.set(caminho, pedido);
    }
    return detalhesTmdbCache.get(caminho);
}

async function buscarImagemEpisodioTmdb(anime, episodio) {
    if (!anime || anime.type === "Movie") return null;
    const cadastro = await buscarCadastroAnimeTmdb(anime);
    if (!cadastro) return null;

    const serie = await carregarDadosTmdb(`/tv/${cadastro.id}?language=en-US`);
    const dia = valor => valor ? Date.parse(String(valor).slice(0, 10)) : NaN;
    const normalizar = texto => (texto || "").normalize("NFKC")
        .toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
    const dataEp = dia(episodio.aired);
    const dataAnime = dia(anime.aired?.from);
    const margem = 2 * 86400000;

    // Temporadas próximas
    const referencia = Number.isFinite(dataEp) ? dataEp : dataAnime;
    if (!Number.isFinite(referencia)) return null;
    const temporadas = (serie.seasons || [])
        .filter(temporada => Number.isFinite(dia(temporada.air_date)) &&
            dia(temporada.air_date) <= referencia + margem)
        .sort((a, b) => dia(b.air_date) - dia(a.air_date))
        .slice(0, 3);

    const correspondencias = [];
    const titulos = [episodio.title, episodio.title_japanese, episodio.title_romanji]
        .filter(Boolean).map(normalizar);

    for (const temporada of temporadas) {
        const dados = await carregarDadosTmdb(
            `/tv/${cadastro.id}/season/${temporada.season_number}?language=en-US`
        );
        for (const item of dados.episodes || []) {
            const dataItem = dia(item.air_date);
            const datasConferem = Number.isFinite(dataEp) &&
                Number.isFinite(dataItem) && Math.abs(dataEp - dataItem) <= margem;
            const tituloConfere = titulos.includes(normalizar(item.name));
            const mesmaEstreia = Number.isFinite(dataAnime) &&
                Math.abs(dataAnime - dia(temporada.air_date)) <= margem;

            // Confere título e data
            if ((tituloConfere && (!Number.isFinite(dataEp) || datasConferem)) ||
                (temporada.season_number > 0 && datasConferem && mesmaEstreia &&
                 item.episode_number === Number(episodio.mal_id))) {
                correspondencias.push({ ...item, tituloConfere });
            }
        }
    }

    const porTitulo = correspondencias.filter(item => item.tituloConfere);
    const resultados = porTitulo.length ? porTitulo : correspondencias;
    if (resultados.length !== 1 || !resultados[0].still_path) return null;
    return `https://image.tmdb.org/t/p/original${resultados[0].still_path}`;
}
