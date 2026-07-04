package env

import (
	"fmt"

	cenv "github.com/caarlos0/env/v11"
	"github.com/go-playground/validator/v10"
	"github.com/joho/godotenv"
)

type AppEnv string

const (
	LOCAL       AppEnv = "local"
	DEVELOPMENT AppEnv = "development"
	STAGING     AppEnv = "staging"
	PRODUCTION  AppEnv = "production"
)

type EnvValue struct {
	AppEnv                AppEnv `env:"APP_ENV" validate:"required"`
	DatabaseURL           string `env:"DATABASE_URL" validate:"required"`
	Port                  string `env:"PORT" envDefault:"8080"`
	ExampleAPIBaseURL     string `env:"EXAMPLE_API_BASE_URL"`
	MaxRequestConcurrency int64  `env:"MAX_REQUEST_CONCURRENCY" envDefault:"80"`
}

var Env EnvValue

func InitEnv() error {
	_ = godotenv.Load(".env")

	if err := cenv.Parse(&Env); err != nil {
		return fmt.Errorf("failed to parse env: %w", err)
	}

	if err := validate(&Env); err != nil {
		return fmt.Errorf("failed to validate env: %w", err)
	}

	return nil
}

func validate(e *EnvValue) error {
	v := validator.New()
	return v.Struct(e)
}
