---
title: 'fluxcd-policyctl'
description: Web UI that lets non-technical project owners choose which container image version Flux CD deploys, while GitOps does the deploying.
publishDate: 'Apr 17 2026'
isFeatured: false
seo:
  title: 'fluxcd-policyctl - Flux CD Image Policy Control'
  description: Browser-based management of Flux CD ImagePolicies for non-technical users, with OIDC and multi-cluster support.
---

fluxcd-policyctl lets non-technical project owners choose which version of a container image gets deployed, through a browser, without touching YAML or git. They pick a version; Flux CD does the actual deployment through its normal GitOps reconciliation loop.

The split is deliberate. Image sources (Flux ImageRepositories) stay under GitOps, reviewed like any other infrastructure. The tool controls only ImagePolicies, the version selection, so handing a product owner the release button doesn't hand them the infrastructure.

It runs locally against your kubeconfig, across multiple clusters, or in-cluster with a Kustomize overlay or a Helm chart, scoped cluster-wide, to a list of namespaces, or to a single one. OIDC authentication plugs into any OpenID Connect provider. The frontend is compiled into one statically linked Go binary with no runtime dependencies.

GitHub: [https://github.com/nikogura/fluxcd-policyctl](https://github.com/nikogura/fluxcd-policyctl)
