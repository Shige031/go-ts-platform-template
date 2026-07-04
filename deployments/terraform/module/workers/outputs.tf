output "worker_service_account_email" {
  value = google_service_account.worker.email
}

output "invoker_service_account_email" {
  value = google_service_account.invoker.email
}
