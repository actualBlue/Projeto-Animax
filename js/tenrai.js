

const TENRAI_BASE = "https://api.tenrai.org/v1";
const TENRAI_ESPACO_MS = 400;
const TENRAI_MAX_POR_MIN = 50;
const TENRAI_TENTATIVAS = 4;
const TENRAI_TTL_MS = 10 * 60 * 1000;

const _tenraiEmVoo = new Map();
let _tenraiFila = Promise.resolve();

function _esperar(ms) {
    return new Promise((ok) => setTimeout(ok, ms));
}

function _tenraiLerHist() {
    try {
        const h = JSON.parse(localStorage.getItem("tenrai:hist") || "[]");
        return Array.isArray(h) ? h : [];
    } catch (e) {
        return [];
    }
}

function _tenraiGravarHist(h) {
    try { localStorage.setItem("tenrai:hist", JSON.stringify(h)); } catch (e) {}
}

/* Limite de requisições */
async function _tenraiSlot() {
    for (;;) {
        const agora = Date.now();
        const h = _tenraiLerHist().filter((t) => agora - t < 60000);
        let espera = 0;
        if (h.length) espera = Math.max(espera, TENRAI_ESPACO_MS - (agora - h[h.length - 1]));
        if (h.length >= TENRAI_MAX_POR_MIN) espera = Math.max(espera, 60000 - (agora - h[0]) + 50);
        if (espera <= 0) {
            h.push(agora);
            _tenraiGravarHist(h);
            return;
        }
        await _esperar(espera);
    }
}

/* Fila */
function _tenraiVez() {
    const p = _tenraiFila.then(_tenraiSlot);
    _tenraiFila = p.catch(() => {});
    return p;
}

async function _tenraiBuscar(url) {
    let ultimoErro;
    for (let t = 0; t < TENRAI_TENTATIVAS; t++) {
        await _tenraiVez();
        try {
            const r = await fetch(url);
            if (r.ok) return await r.json();

            const erro = new Error(`Tenrai HTTP ${r.status}`);
            erro.status = r.status;
            if (r.status === 429 || r.status >= 500) {      // Tenta novamente
                ultimoErro = erro;
                const ra = Number(r.headers.get("Retry-After"));
                await _esperar(ra > 0 ? ra * 1000 : 1000 * 2 ** t);
                continue;
            }
            throw erro;                                       // Erro da requisição
        } catch (e) {
            if (e.status && e.status !== 429 && e.status < 500) throw e;
            ultimoErro = e;                                   // Falha de rede
            await _esperar(1000 * 2 ** t);
        }
    }
    throw ultimoErro;
}

function _tenraiLimparCache() {
    try {
        Object.keys(sessionStorage)
            .filter((k) => k.startsWith("tenrai:"))
            .forEach((k) => sessionStorage.removeItem(k));
    } catch (e) {}
}

async function tenraiFetch(caminho, opcoes = {}) {
    const url = caminho.startsWith("http") ? caminho : TENRAI_BASE + caminho;
    const ttl = opcoes.ttl ?? TENRAI_TTL_MS;
    const chave = "tenrai:" + url;

    try {
        const c = JSON.parse(sessionStorage.getItem(chave));
        if (c && Date.now() - c.t < ttl) return c.d;
    } catch (e) {}

    if (_tenraiEmVoo.has(url)) return _tenraiEmVoo.get(url);

    const p = _tenraiBuscar(url)
        .then((d) => {
            try {
                sessionStorage.setItem(chave, JSON.stringify({ t: Date.now(), d }));
            } catch (e) {
                _tenraiLimparCache();      // Limpa o cache cheio
            }
            return d;
        })
        .finally(() => _tenraiEmVoo.delete(url));

    _tenraiEmVoo.set(url, p);
    return p;
}

/* Texto seguro para HTML */
function escaparHTML(txt) {
    return String(txt ?? "").replace(/[&<>"']/g, (c) => (
        { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
    ));
}
