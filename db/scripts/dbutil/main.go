package main

import (
	"fmt"
	"net/url"
	"os"
	"strings"
)

func main() {
	args := os.Args
	if len(args) < 3 {
		fmt.Fprintln(os.Stderr, "Usage: dbutil <command> <connection_url>")
		fmt.Fprintln(os.Stderr, "Commands:")
		fmt.Fprintln(os.Stderr, "  host    Extract Cloud SQL connection name from URL")
		fmt.Fprintln(os.Stderr, "  dsn     Convert URL to goose-compatible DSN (TCP, sslmode=disable)")
		os.Exit(1)
	}

	command := args[1]
	connectionURL := args[2]

	switch command {
	case "host":
		host := extractCloudSQLHost(connectionURL)
		if host == "" {
			fmt.Fprintf(os.Stderr, "failed to extract host from: %s\n", connectionURL)
			os.Exit(1)
		}
		fmt.Print(host)

	case "dsn":
		dsn := convertToTCPDSN(connectionURL)
		if dsn == "" {
			fmt.Fprintf(os.Stderr, "failed to convert URL: %s\n", connectionURL)
			os.Exit(1)
		}
		fmt.Print(dsn)

	default:
		fmt.Fprintf(os.Stderr, "unknown command: %s\n", command)
		os.Exit(1)
	}
}

// extractCloudSQLHost extracts the Cloud SQL connection name from the URL's host query parameter.
func extractCloudSQLHost(connectionURL string) string {
	parsed, err := url.Parse(connectionURL)
	if err != nil {
		return ""
	}

	// host query parameter contains the Cloud SQL Unix socket path
	// e.g., /cloudsql/project:region:instance
	host := parsed.Query().Get("host")
	if host != "" {
		return strings.TrimPrefix(host, "/cloudsql/")
	}

	return parsed.Hostname()
}

// convertToTCPDSN converts a PostgreSQL connection URL to a goose-compatible DSN.
// It removes Prisma-specific params (schema), removes Unix socket host param,
// and adds sslmode=disable for Cloud SQL Proxy connections.
func convertToTCPDSN(connectionURL string) string {
	parsed, err := url.Parse(connectionURL)
	if err != nil {
		return ""
	}

	query := parsed.Query()

	// Remove Prisma-specific "schema" parameter (not valid for pgx)
	query.Del("schema")
	// Remove Unix socket "host" parameter (using TCP via Cloud SQL Proxy)
	query.Del("host")
	// Set sslmode=disable (Cloud SQL Proxy handles encryption)
	query.Set("sslmode", "disable")

	parsed.RawQuery = query.Encode()

	return parsed.String()
}
