package main

import (
	"log"
	"os"
	"path/filepath"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	Routes "github.com/seu-usuario/vura-backend/routes"
)

func main() {
	app := fiber.New(fiber.Config{DisableStartupMessage: true})
	app.Use(cors.New(cors.Config{
		AllowOrigins: "http://127.0.0.1:5500,http://localhost:5500",
		AllowMethods: "GET,OPTIONS",
	}))
	Routes.InitTMDB(app)
	root, err := filepath.Abs("..")
	if err != nil {
		log.Fatal("Não foi possível localizar o site")
	}
	// Arquivos públicos
	for _, dir := range []string{"css", "js", "imagens", "Login"} {
		app.Static("/"+dir, filepath.Join(root, dir), fiber.Static{Browse: false})
	}
	for _, name := range []string{"index.html", "detalhes.html", "catalogo.html", "chat.html"} {
		file := filepath.Join(root, name)
		app.Get("/"+name, func(c *fiber.Ctx) error { return c.SendFile(file) })
	}
	app.Get("/", func(c *fiber.Ctx) error { return c.SendFile(filepath.Join(root, "index.html")) })
	address := "127.0.0.1:4001"
	if value := os.Getenv("SITE_ADDRESS"); value != "" {
		address = value
	}
	log.Println("Animax: http://" + address)
	log.Fatal(app.Listen(address))
}
