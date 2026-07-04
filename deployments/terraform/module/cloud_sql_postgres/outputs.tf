output "db_url_secret_manager_secret_id" {
  value       = google_secret_manager_secret.db_url.secret_id
  description = "DB の URL が格納されている secret の id"
}

output "db_url_secret_manager_secret_version" {
  value       = google_secret_manager_secret_version.db_url.version
  description = "DB の URL が格納されている secret の version"
}

output "myapp_db_master_instance" {
  value = google_sql_database_instance.master
}

