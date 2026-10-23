Anime ratings website for you rate them and show to you friends
https://actualblue.github.io/Projeto-Animax/

## Rodar localmente

Com Go instalado, execute na pasta do projeto:

```powershell
.\iniciar-site.ps1
```

Abra http://127.0.0.1:4001. Esse comando serve o site e a API de imagens sem precisar do banco de dados.

## TMDB

O token fica no servidor. No Windows, a configuração local é `%APPDATA%\Animax\.env`:

```ini
TMDB_TOKEN=seu_token_de_leitura
```

Também é possível definir `TMDB_TOKEN` no ambiente do servidor ou apontar `ANIMAX_ENV_FILE` para um arquivo de configuração fora da pasta pública. Nunca coloque o token nos arquivos JavaScript.

O backend expõe `/api/tmdb` com consultas permitidas e limite de requisições. Para publicar, hospede o backend e encaminhe `/api/tmdb` para ele. O GitHub Pages sozinho não executa essa API. `SITE_ADDRESS` configura o endereço do servidor (por exemplo, `0.0.0.0:4001` no ambiente de hospedagem).

Arquivos `.env`, o antigo arquivo de token e os arquivos compactados locais estão ignorados pelo Git.
