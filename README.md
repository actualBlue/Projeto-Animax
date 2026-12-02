# Animax Project

An anime catalog featuring search, filters, and detailed anime pages.

Visit: https://actualblue.github.io/Projeto-Animax

# Features

- Homepage featuring highlighted anime and categories.
- Anime catalog with search functionality, filters by genre, status, type, rating, and release year, as well as sorting options.
- Detailed anime pages featuring synopses, cast information, episodes, ratings, and recommendations.
- Portuguese and English language support, with selectable color themes.
- Language and theme preferences saved in the browser.
- User favorites, ratings, and comments are currently under development.

# Running Locally

This is a static website, so no dependency installation or backend is required. Since the pages retrieve data from external APIs, an internet connection and an HTTP server are required.

With Python installed, run the following command from the project directory:
```powershell
 py -m http.server 8000
```

Then open http://localhost:8000 in your browser.

Alternatively, you can use the Live Server extension in VS Code.

# Technologies & Data Sources

- HTML, CSS, and JavaScript (no frameworks or build tools).
- Tenrai API for anime data.
- AniList for additional metadata.
- MyMemory for translating anime synopses into Portuguese.
- Language and theme preferences are stored using "localStorage", while temporary data caching uses "sessionStorage".
