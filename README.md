# Projeto Animax

Catálogo de animes com busca, filtros e páginas de detalhes.

**Acesse:** [actualblue.github.io/Projeto-Animax](https://actualblue.github.io/Projeto-Animax/)

## Recursos

- Página inicial com destaques e categorias.
- Catálogo com busca, filtros por gênero, status, tipo, nota e ano, e opções de ordenação.
- Detalhes com sinopse, elenco, episódios, avaliações e recomendações.
- Interface em português e inglês, com paletas de cores selecionáveis.
- Preferências de idioma e paleta salvas no navegador.

Favoritos, avaliações do usuário e comentários ainda estão em desenvolvimento.

## Executar localmente

O projeto é um site estático: não requer instalação de dependências nem backend. Como as páginas carregam dados de APIs externas, use uma conexão com a internet e sirva os arquivos por HTTP.

Com Python instalado, execute na pasta do projeto:

```powershell
py -m http.server 8000
```

Depois, abra [http://localhost:8000](http://localhost:8000). Também é possível usar a extensão Live Server do VS Code.

## Tecnologias e dados

- HTML, CSS e JavaScript sem framework ou etapa de build.
- API Tenrai para dados de anime.
- AniList para metadados adicionais.
- MyMemory para tradução de sinopses para português.

O idioma e a paleta são guardados no `localStorage`; o cache de dados temporário usa `sessionStorage`.
