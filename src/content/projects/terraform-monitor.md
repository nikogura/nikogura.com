---
title: 'terraform-monitor'
description: Scheduled Terraform drift detection that exposes Prometheus metrics and structured logs, so drift pages someone instead of waiting for the next plan.
publishDate: 'Feb 26 2026'
isFeatured: false
seo:
  title: 'terraform-monitor - Terraform Drift Detection'
  description: Runs terraform plan on a schedule across many projects and exposes drift as Prometheus metrics and JSON logs.
---

Terraform applies once and exits. Nothing keeps checking afterward, so drift goes unnoticed until someone happens to run `terraform plan`, which could be days later or never. terraform-monitor closes that gap. It runs `terraform plan -detailed-exitcode` on a schedule against many directories and exposes the results as Prometheus metrics and structured JSON logs, so drift, failed plans, and stale checks can raise alerts.

It reads Atlantis project definitions directly, so a repository already set up for Atlantis needs no second configuration. Each project can target its own Terraform version, or OpenTofu, and a concurrency limit keeps a large estate from running every plan at once.

It ships Kubernetes-native, with Kustomize manifests, a ServiceMonitor, and a Grafana dashboard. It brings the property behind [DDCRI](/blog/ddcri), where drift pages someone, to infrastructure that still lives in Terraform.

GitHub: [https://github.com/nikogura/terraform-monitor](https://github.com/nikogura/terraform-monitor)
