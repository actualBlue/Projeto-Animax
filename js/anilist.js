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
            dados.errors?.[0]?.message || "Erro ao buscar banners"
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