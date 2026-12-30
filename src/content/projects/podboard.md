---
title: 'podboard'
description: Real-time web dashboard for Kubernetes pods, like kubectl get pod --watch in a browser, shipped as a single binary.
publishDate: 'Sep 29 2025'
isFeatured: false
seo:
  title: 'podboard - Kubernetes Pod Dashboard'
  description: Real-time, multi-cluster Kubernetes pod dashboard in a single binary with an embedded web UI.
---

podboard is a web dashboard for watching Kubernetes pods in real time. It gives you what `kubectl get pod --watch` shows, in a browser, for people who need to see what's running without living in a terminal.

It filters by namespace and by label selector, including regular-expression matches, switches between clusters, and refreshes on an adjustable interval. Pods can be deleted from the interface, or the delete action can be switched off entirely with a read-only mode for audiences who should look but not touch.

podboard ships as a single binary with the web UI embedded, for Linux, macOS, and Windows, and as a container image that reads your existing kubeconfig. Run it, open a browser, and the cluster is on screen.

GitHub: [https://github.com/nikogura/podboard](https://github.com/nikogura/podboard)
