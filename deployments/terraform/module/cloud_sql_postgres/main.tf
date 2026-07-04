data "google_client_config" "current" {}

resource "google_sql_database_instance" "master" {
  name             = var.instance_name
  database_version = "POSTGRES_16"
  region           = var.location
  project          = var.project_id

  settings {
    # db-g1-small 等の従来Tierを使うため、Enterprise Plus のデフォルト適用を避ける
    # （Enterprise Plus だと db-perf-optimized-* のみ許可される）
    edition = "ENTERPRISE"
    tier    = var.db_tier

    availability_type = var.is_high_availability ? "REGIONAL" : "ZONAL"

    dynamic "database_flags" {
      iterator = flag
      for_each = var.setting_flags
      content {
        name  = flag.value.name
        value = flag.value.value
      }
    }

    ip_configuration {
      # unix socket接続でもメンテ/運用のためにPublic IPは有効化しておく（必要に応じて絞る）
      ipv4_enabled = true

      dynamic "authorized_networks" {
        for_each = var.white_list
        iterator = wl
        content {
          name  = wl.value.name
          value = wl.value.ip
        }
      }
    }

    backup_configuration {
      enabled = true
    }

    user_labels = data.google_client_config.current.default_labels
  }

  deletion_protection = true
}

resource "google_sql_database" "db" {
  name     = var.database_name
  instance = google_sql_database_instance.master.name
  project  = var.project_id
}

resource "random_password" "main" {
  length           = 24
  special          = true
  override_special = "_%@"
}

resource "google_sql_user" "app_user" {
  name     = var.app_user_name
  instance = google_sql_database_instance.master.name
  project  = var.project_id
  password = random_password.main.result
}

resource "google_secret_manager_secret" "db_url" {
  project             = var.project_id
  secret_id           = var.db_url_secret_id
  deletion_protection = true

  replication {
    user_managed {
      replicas {
        location = var.location
      }
    }
  }
}

resource "google_secret_manager_secret_version" "db_url" {
  secret = google_secret_manager_secret.db_url.id

  # unixソケット接続用（Cloud Run専用）
  # node-postgresは host=ディレクトリ を指定すると unix socket を使う
  # socket: /cloudsql/<connection_name>/.s.PGSQL.5432
  secret_data = "postgresql://${google_sql_user.app_user.name}:${urlencode(google_sql_user.app_user.password)}@localhost:5432/${google_sql_database.db.name}?schema=public&host=${var.cloud_run_cloud_sql_volume_mount_path}/${google_sql_database_instance.master.connection_name}"

  depends_on = [google_secret_manager_secret.db_url]
}

