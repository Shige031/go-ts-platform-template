terraform {
  required_version = "~> 1.11.0"

  backend "gcs" {
    bucket = "<GCP_PROJECT_ID>-myapp-terraform-state-store"
    prefix = ""
  }

  required_providers {
    google = {
      source  = "hashicorp/google"
      version = ">= 6.40.0"
    }
  }
}

provider "google" {
  project = local.project
  region  = local.location

  default_labels = {
    application = "myapp"
    component   = "myapp"
    env         = local.env
  }
}

