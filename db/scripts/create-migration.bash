#!/usr/bin/env bash
set -Ceu

query="$(cat -)"

if [ -z "$query" ]; then
  echo "No diff detected. Schema is up to date."
  exit 0
fi

file="./migrations/$(date +%Y%m%d%H%M%S)_.sql"

echo "-- +goose Up" > "$file"
echo "-- +goose StatementBegin" >> "$file"
echo "$query" >> "$file"
echo "-- +goose StatementEnd" >> "$file"

echo "created: ${file}"
