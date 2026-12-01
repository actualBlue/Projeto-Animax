(() => {
    const searchBox = document.querySelector(".search-box");
    const input = searchBox?.querySelector("input");

    if (!searchBox || !input) return;

    const panel = document.createElement("div");
    panel.className = "search-suggestions";
    panel.id = "search-suggestions";
    panel.hidden = true;
    panel.setAttribute("role", "region");
    panel.setAttribute("aria-label", textoUI("search.suggestions"));

    const list = document.createElement("ul");
    list.className = "search-suggestions-list";
    list.setAttribute("role", "list");

    const status = document.createElement("p");
    status.className = "search-suggestions-status";
    status.hidden = true;

    const viewAll = document.createElement("a");
    viewAll.className = "search-view-all";
    viewAll.textContent = textoUI("search.viewAll");

    panel.append(list, status, viewAll);
    searchBox.append(panel);
    input.setAttribute("autocomplete", "off");
    input.setAttribute("aria-autocomplete", "list");
    input.setAttribute("aria-controls", panel.id);
    input.setAttribute("aria-expanded", "false");

    let debounce;
    let requestId = 0;
    const cache = new Map();

    function atualizarLinkVerTodos() {
        const termo = input.value.trim();
        viewAll.href = `catalogo.html?search=${encodeURIComponent(termo)}`;
    }

    function mostrarPainel() {
        panel.setAttribute("aria-label", textoUI("search.suggestions"));
        viewAll.textContent = textoUI("search.viewAll");
        panel.hidden = false;
        input.setAttribute("aria-expanded", "true");
    }

    function ocultarPainel() {
        panel.hidden = true;
        input.setAttribute("aria-expanded", "false");
    }

    function mostrarStatus(mensagem) {
        list.replaceChildren();
        status.textContent = mensagem;
        status.hidden = false;
        atualizarLinkVerTodos();
        mostrarPainel();
    }

    function normalizar(texto) {
        return String(texto ?? "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase();
    }

    function relevanciaTitulo(anime, termo) {
        const titulos = [
            anime.title,
            anime.title_english,
            anime.title_japanese,
            ...(anime.title_synonyms || [])
        ].map(normalizar);

        if (titulos.some(titulo => titulo === termo)) return 0;
        if (titulos.some(titulo => titulo.startsWith(termo))) return 1;
        if (titulos.some(titulo => titulo.includes(termo))) return 2;
        return 3;
    }

    function mostrarAnimes(animes) {
        list.replaceChildren();
        status.hidden = true;
        atualizarLinkVerTodos();

        animes.forEach(anime => {
            const item = document.createElement("li");
            item.setAttribute("role", "listitem");

            const link = document.createElement("a");
            link.className = "search-suggestion";
            link.href = `detalhes.html?id=${encodeURIComponent(anime.mal_id)}`;

            const imagem = document.createElement("img");
            imagem.src = anime.images?.jpg?.small_image_url
                || anime.images?.jpg?.image_url
                || "";
            imagem.alt = "";
            imagem.loading = "lazy";

            const informacoes = document.createElement("span");
            informacoes.className = "search-suggestion-info";

            const titulo = document.createElement("span");
            titulo.className = "search-suggestion-title";
            titulo.textContent = anime.title || anime.title_english || "";

            const nota = document.createElement("span");
            nota.className = "search-suggestion-score";
            nota.textContent = `★ ${anime.score == null ? "—" : Number(anime.score).toFixed(2)}`;

            informacoes.append(titulo, nota);
            link.append(imagem, informacoes);
            item.append(link);
            list.append(item);
        });

        if (animes.length === 0) {
            status.textContent = textoUI("search.noResults");
            status.hidden = false;
        }

        mostrarPainel();
    }

    async function buscarSugestoes(termo, idBusca) {
        try {
            let animes = cache.get(termo);

            if (!animes) {
                const consulta = new URLSearchParams({
                    q: termo,
                    limit: "25",
                    sfw: "true"
                });
                const resposta = await tenraiFetch(`/anime?${consulta}`);
                const resultados = resposta.data || [];
                let metadados = {};

                try {
                    metadados = await buscarMetadadosAnilist(
                        resultados.map(anime => anime.mal_id)
                    );
                } catch (erro) {
                    console.warn("Failed to load anime suggestion metadata:", erro);
                }

                animes = filtrarAnimesElegiveis(resultados, metadados);
                cache.set(termo, animes);
                if (cache.size > 30) cache.delete(cache.keys().next().value);
            }

            if (idBusca !== requestId) return;

            const termoNormalizado = normalizar(termo);
            const ordenados = [...animes].sort((a, b) =>
                relevanciaTitulo(a, termoNormalizado) - relevanciaTitulo(b, termoNormalizado)
            );
            mostrarAnimes(ordenados.slice(0, 3));
        } catch (erro) {
            if (idBusca !== requestId) return;
            console.error("Failed to load anime suggestions:", erro);
            mostrarStatus(textoUI("search.error"));
        }
    }

    input.addEventListener("input", () => {
        clearTimeout(debounce);
        const termo = input.value.trim();
        const idBusca = ++requestId;

        if (termo.length < 3) {
            ocultarPainel();
            return;
        }

        atualizarLinkVerTodos();
        debounce = setTimeout(() => {
            mostrarStatus(textoUI("search.loading"));
            buscarSugestoes(termo, idBusca);
        }, 300);
    });

    input.addEventListener("keydown", evento => {
        if (evento.key === "Escape") ocultarPainel();
    });

    document.addEventListener("click", evento => {
        if (!searchBox.contains(evento.target)) ocultarPainel();
    });
})();
