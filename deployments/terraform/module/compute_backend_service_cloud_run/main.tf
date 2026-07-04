resource "google_compute_region_network_endpoint_group" "neg" {
  name                  = var.neg_name
  network_endpoint_type = "SERVERLESS"
  region                = var.location

  cloud_run {
    service = var.cloud_run_service_name
  }
}

resource "google_compute_backend_service" "backend" {
  name                  = var.backend_service_name
  load_balancing_scheme = "EXTERNAL"
  protocol              = "HTTP"
  port_name             = "http"
  timeout_sec           = 30

  iap {
    enabled = false
  }

  log_config {
    enable          = true
    sample_rate     = 1
    optional_mode   = "EXCLUDE_ALL_OPTIONAL"
    optional_fields = []
  }

  backend {
    group = google_compute_region_network_endpoint_group.neg.id
  }
}

