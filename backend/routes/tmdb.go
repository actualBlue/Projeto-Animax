package Routes

import (
	"io"
	"net/http"
	"net/url"
	"os"
	"path/filepath"
	"regexp"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/limiter"
	"github.com/joho/godotenv"
)

// Configuração
func LoadTMDBEnv() {
	if path := os.Getenv("ANIMAX_ENV_FILE"); path != "" {
		_ = godotenv.Load(path)
		return
	}
	if dir, err := os.UserConfigDir(); err == nil {
		_ = godotenv.Load(filepath.Join(dir, "Animax", ".env"))
	}
}

// Consultas TMDB
func InitTMDB(app *fiber.App) {
	LoadTMDBEnv()
	client := &http.Client{Timeout: 12 * time.Second}
	allowedPath := regexp.MustCompile(`^/(search/(tv|movie)|(tv|movie)/[1-9][0-9]*(/season/[0-9]+)?)$`)
	app.Use("/api/tmdb", limiter.New(limiter.Config{
		Max: 120, Expiration: time.Minute,
	}))
	app.Get("/api/tmdb/*", func(c *fiber.Ctx) error {
		path := "/" + c.Params("*")
		if !allowedPath.MatchString(path) {
			return c.Status(404).JSON(fiber.Map{"error": "Consulta não disponível"})
		}
		token := os.Getenv("TMDB_TOKEN")
		if token == "" {
			return c.Status(503).JSON(fiber.Map{"error": "TMDB não configurado no servidor"})
		}
		query := url.Values{}
		for _, key := range []string{"query", "language", "include_adult", "page"} {
			if value := c.Query(key); value != "" {
				if len(value) > 300 {
					return c.SendStatus(400)
				}
				query.Set(key, value)
			}
		}
		request, err := http.NewRequest(http.MethodGet, "https://api.themoviedb.org/3"+path+"?"+query.Encode(), nil)
		if err != nil {
			return c.SendStatus(500)
		}
		request.Header.Set("Authorization", "Bearer "+token)
		request.Header.Set("Accept", "application/json")
		response, err := client.Do(request)
		if err != nil {
			return c.Status(502).JSON(fiber.Map{"error": "TMDB indisponível"})
		}
		defer response.Body.Close()
		if response.StatusCode != http.StatusOK {
			return c.Status(response.StatusCode).JSON(fiber.Map{"error": "Não foi possível consultar o TMDB"})
		}
		body, err := io.ReadAll(io.LimitReader(response.Body, 5*1024*1024+1))
		if err != nil || len(body) > 5*1024*1024 {
			return c.SendStatus(502)
		}
		c.Set("Content-Type", "application/json")
		c.Set("Cache-Control", "public, max-age=300")
		return c.Send(body)
	})
}
