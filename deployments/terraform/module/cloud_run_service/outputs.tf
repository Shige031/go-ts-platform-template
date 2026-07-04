output "service" {
  value = google_cloud_run_v2_service.service
}

output "service_account_email" {
  value = google_service_account.service_account.email
}

