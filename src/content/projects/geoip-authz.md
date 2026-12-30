---
title: 'geoip-authz'
description: Small, fail-closed external authorization service that allows or denies HTTP requests by the client's GeoIP country or region.
publishDate: 'Jun 06 2026'
isFeatured: false
seo:
  title: 'geoip-authz - GeoIP External Authorization'
  description: Fail-closed Envoy ext_authz service enforcing country and region access policy at the edge.
---

geoip-authz is an external authorization (`ext_authz`) service that allows or denies HTTP requests by the client's location. Point Envoy, or any reverse proxy that speaks the HTTP ext_authz contract, at it to enforce country and region access policy at the edge.

It exists because Envoy's own MaxMind GeoIP filter ships only in the contrib images and is documented as a work in progress, not intended for production. geoip-authz keeps the geographic decision in a small, testable service instead.

It loads a MaxMind GeoLite2-City database into memory and refreshes it on a schedule, keeping the last good copy if a refresh fails. Each request's client IP, read from a trusted header set by the proxy, resolves to a country and subdivision, and the request is denied when either appears on the operator's blocklist. It fails closed: a client that can't be located is denied. A detect mode allows everything but logs the verdict it would have given, so a policy can be proven in the request path before it's enforced.

The service ships no built-in blocklist. It's policy-neutral, and the policy is yours.

GitHub: [https://github.com/nikogura/geoip-authz](https://github.com/nikogura/geoip-authz)
