package main

import (
	"context"
	"log"
	"os/signal"
	"syscall"

	"myapp/backend/server"
)

func main() {
	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()

	if err := server.StartServer(ctx); err != nil {
		log.Fatal(err)
	}
}
