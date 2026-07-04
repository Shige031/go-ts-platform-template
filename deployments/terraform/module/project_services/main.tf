locals {
  services = toset([
    "artifactregistry.googleapis.com",
    "run.googleapis.com",
    "secretmanager.googleapis.com",
    "sqladmin.googleapis.com",
    "iam.googleapis.com",
    "iamcredentials.googleapis.com",
    "compute.googleapis.com",
    "cloudresourcemanager.googleapis.com",
    "serviceusage.googleapis.com",
    "workflows.googleapis.com",
    "cloudscheduler.googleapis.com",
  ])
}

resource "google_project_service" "services" {
  for_each = local.services

  project = var.project
  service = each.value
}

