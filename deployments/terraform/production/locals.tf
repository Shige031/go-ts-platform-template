locals {
  env      = "production"
  project  = "<GCP_PROJECT_ID>"
  location = "asia-northeast1"

  artifact_registry_repository_id = "myapp"

  db = {
    tier          = "db-custom-2-4096"
    setting_flags = []
    white_list    = []
  }

  cloud_run = {
    cloud_sql_volume_mount_path = "/cloudsql"
  }

  # 共有LB側の terraform から参照される（data "google_compute_backend_service"）
  console_backend_services = {
    myapp_frontend = "myapp-frontend-backend"
    myapp_backend  = "myapp-backend-backend"
    myapp_server   = "myapp-server-backend"
  }
}
