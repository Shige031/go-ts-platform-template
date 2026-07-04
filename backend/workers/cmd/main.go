package main

import (
	"context"
	"flag"
	"os"
	"os/signal"
	"syscall"

	"github.com/google/subcommands"

	"myapp/backend/workers/initialize"
)

const (
	groupUtil   = "util"
	groupWorker = "worker"
)

var groupedSubCommands = map[string][]subcommands.Command{
	groupUtil: {
		subcommands.HelpCommand(),
		subcommands.FlagsCommand(),
		subcommands.CommandsCommand(),
	},
	groupWorker: {
		&PublishScheduledItems{},
	},
}

func main() {
	ctx := initialize.Initialize()

	ctx, stop := signal.NotifyContext(ctx, os.Interrupt, syscall.SIGTERM)
	defer stop()

	st := runCmd(ctx)
	os.Exit(int(st))
}

func runCmd(ctx context.Context) subcommands.ExitStatus {
	for groupName, commands := range groupedSubCommands {
		for _, cmd := range commands {
			subcommands.Register(cmd, groupName)
		}
	}

	flag.Parse()
	return subcommands.Execute(ctx)
}
