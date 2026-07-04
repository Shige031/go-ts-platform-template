resource "google_workflows_workflow" "myapp_worker_pipeline" {
  name            = "myapp-worker-pipeline"
  region          = var.location
  service_account = google_service_account.invoker.id

  source_contents = templatefile(
    "${path.module}/workflows/myapp-worker-pipeline.yml",
    {
      job_location = var.location

      run_publish_scheduled_items_job_name = "namespaces/${var.project}/jobs/${local.cloud_run_jobs.publish_scheduled_items.name}"
    }
  )
}
