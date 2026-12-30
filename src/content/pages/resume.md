---
title: Resume
seo:
  title: Nik Ogura - Resume
  description: Distinguished engineer, CIO, and hands-on builder with 28+ years in platform engineering, security, and infrastructure automation.
---

## Professional Summary

- **Distinguished engineer, executive engineering leader, and hands-on builder — Director of Infrastructure and Security, promoted to CIO, and Founder of [KATN Solutions](https://katn-solutions.io) — with 28+ years in technology**, across fintech, cryptocurrency, healthcare, and financial services. Built and led infrastructure, platform, security, SRE and DevOps organizations while staying credible in the code, the dashboards, the incident channels, and the test suites.

- **Platform & Cloud Architecture** — multi-cloud Kubernetes across AWS, GCP, Azure, and bare-metal, built on deterministic GitOps as a repeatable standard. Built bare-metal Kubernetes from the hardware up — reconciled fleet-wide from a cloud control plane — and a private OpenStack cloud for Apple on bare metal. Drove capital efficiency eliminating $1.2M+ in annual recurring costs and a 76% infrastructure cost reduction — enterprise-grade capability on a startup budget.

- **Reliability & Operations** — authored multiple organizations' production-readiness gates covering observability, quality, resilience, performance, and disaster recovery. Built federated open-source observability at 2M+ events a day and led IMS-based incident response across organizations. At one, a former executive with privileged access seized the company's source-control org and production data and locked everyone out — directed the forensic response and rebuilt production from secured backups in hours, with zero customer data loss and the zero-trust architecture, designed for exactly this, holding under live attack from the ultimate insider threat.

- **Quality & Delivery Engineering** — designed and taught automated testing programs (unit, integration, acceptance, TDD, BDD) and established continuous acceptance testing that proves the running system matches intent. Built AI-assisted diagnostics cutting MTTR 85% and DORA delivery metrics that replace subjective debate with evidence.

- **Engineering Standards & Discipline** — authored the standards organizations run on: coding standards across multiple languages, Kubernetes and GitOps, documentation, and security and third-party-risk frameworks — for both human engineers and the AI coding agents now writing production code. Wrote custom linters that enforce them, published canonical engineering and documentation standards, and author the 60+-article [engineering blog](/blog) on this very site — GitOps, observability, incident management, security, supply-chain integrity, Go design, testing discipline, hiring, and engineering culture, distilled from 28 years of practice.

- **Security & Compliance** — founded security teams, ran U.S. Bank's web-perimeter security over five years with zero breaches, and automated the FedRAMP compliance that qualified an AWS service for U.S. federal government use. Built the controls hands-on — HashiCorp Vault, KMS/HSM key management, PKI, Zero-Trust, and passwordless identity — and treated SOC 2, PCI, FedRAMP, and HIPAA as one compliance-as-code discipline where audit evidence is generated automatically by continuous tests, not hand-assembled at audit time.

- **Engineering Leadership & Board Partnership** — built and led a globally distributed engineering organization, designed the hiring and onboarding system, and mentored engineers into leadership, including one now a CTO. Briefed directors on posture, readiness, cost, benefit, and limits of options and directions in plain terms non-technical audiences can understand.

- **Deep Technical Build & AI** — re-architected a flagship platform to produce results in as little as microseconds with a 100x increase in capacity, and designed a distributed data-curation platform for the world's cryptocurrency pairs in near real-time (4.1M+ entities). Shipped production AI tooling (agent skills, MCP, RAG) and authored 50+ open-source projects, two listed in awesome-go.

## Experience

### [KATN Solutions](https://katn-solutions.io) | Distinguished Engineer & Founder | Mar 2025 - Present

- Founded an infrastructure, security, and DevOps consulting practice; lead an enterprise client's SRE and Release Engineering teams in a dual-director engagement — managing both teams, leading incident command, and fielding the largest single share of frontline SRE support — while owning SRE, release engineering, DevOps, and infrastructure across a hybrid multi-cloud and bare-metal platform, hands-on

- Authored a growing, self-service body of organization-wide production-readiness standards — the bar a workload meets before SRE accepts operational responsibility: observability, CI/quality gates, resilience, and tested disaster recovery — and stood up a role-based Incident Management (IMS) practice with Rootly paging and runbook-driven actionable alerts, proven live through a production cloud incident

- Designed a self-hosted SLSA L3 build platform (Tekton) as a written architecture, then operationalized and verified it in production — hermetic builds with per-leg egress isolation, SBOMs and provenance signed by owned keys and logged to a self-hosted transparency log, and fail-closed admission gates verifying signature, provenance, builder identity, transparency-log inclusion, and signed SBOM at the point of use — build integrity the organization owns end to end, with no public-Sigstore or vendor dependency

- Built a body of reusable Terraform libraries with compliance and live-cloud acceptance testing — post-deploy tests that query the actual cloud to prove reality matches intent — treating compliance as continuous, machine-generated evidence (evidence-as-test-output) rather than an audit-week scramble

- Delivered federated multi-cloud observability (Grafana, Prometheus, Thanos, Loki, Tempo) across AWS, bare-metal, and Kubernetes, and built AI-backed tooling computing DORA delivery metrics from Jira, GitLab, and Slack, replacing subjective debate with objective delivery measurement

- Built deterministic FluxCD + strict GitOps + Crossplane platforms as a repeatable standard, designed and led the migration of AWS resource management onto them and the move from fragmented long-lived AWS access to centralized IAM Identity Center (SSO); built org-wide CloudTrail audit dashboards and retired AWS Detective (~$120k/year saved); and diagnosed runaway cloud data-transfer costs, architecting the fix by rationalizing the data paths and service-to-service routing to cut cost and improve latency

- Built Kubernetes operators that spin up a complete, isolated environment on demand — a whole private world for the life of a test, demo, or trial migration — which then auto-expires and tears itself down completely, so it costs only while it's in use and never leaves stray resources quietly running up the bill. Designed to run the same way anywhere — public cloud, private cloud, on-prem, and fully airgapped — and being productized across all of them. A companion operator for the client's flagship product delivers three strategic outcomes from one codebase — reproducible local development, the product's full Kubernetes migration, and the company's private-cloud offering — built near-single-handedly

- Operate a parallel-agent delivery model — ~5–6 AI agents running concurrently, every workday, across platform build, migration, code review, incident forensics, and documentation — compounding to on the order of ~139 agent-session-hours of work per calendar day (concurrent session-time, not wall-clock), multiplying one operator's throughput to a team's — borne out on the delivery side: one 8-month window shipped scope an external consulting shop would staff at 4–6 engineers, concurrent with managing two teams, incident command, and frontline support

### [Terrace](https://app.terrace.fi) | Director of Infrastructure and Security, Promoted to CIO | Jun 2023 - Mar 2025

- Briefed the board of directors on security posture and readiness — articulating what was in place, what was still needed, and the cost/benefit and limits of each option so non-technical directors could make informed risk decisions — and surfaced the absence of a QA function and its downstream impact on quality, release readiness, and security so the board could fund remediation

- Designed the architecture, wrote the full application, and personally presented it to Bermuda's regulator for Terrace's digital-asset business license; the application was accepted with no issues raised

- Designed and taught the organization's automated testing program (unit, integration, acceptance, TDD, BDD) and established continuous acceptance testing that distills "customer happiness" into a signal a computer can measure — verifying the contract (shape, types, content) continuously in production — and brought TDD and BDD discipline to infrastructure code, not just applications

- Built AI-powered security and incident response (24/7 coverage, 80% less manual triage) on a federated multi-cluster observability platform processing 2M+ security events daily — 85% MTTR reduction, 60-80% of routine diagnostics automated — and led the company through a critical insider-threat incident that halted operations, directing forensic response and full recovery within hours with zero customer data loss

- Built and led a globally distributed engineering organization spanning five continents (async-first) with consistent quality standards, designed the contract-to-hire hiring and onboarding system, and mentored engineers into leadership, including one who has since become a CTO

- Owned the flagship platform re-architecture under a sub-3-month deadline — cutting server-side trading pair discovery from 20 minutes to as low as 1 microsecond with a 100x data-capacity increase — and designed the distributed data-curation platform (4.1M+ trading pairs, sub-10ms change detection, adopted by 27+ services, $500k saved)

- Built and operated a self-hosted Temporal durable-workflow platform (Kubernetes, hand-written Jsonnet + strict GitOps, PostgreSQL on the CloudNativePG operator, S3 workflow-history archival with lifecycle tiering) that application teams built the organization's financial workflows on — owning the platform end-to-end while product teams authored the workflows

- Set the multi-cloud platform strategy (AWS, GCP, Azure, bare-metal) that cut infrastructure spend 76% and eliminated vendor lock-in, and drove capital efficiency eliminating $1.2M+ in annual recurring costs (a ~$60k/month commercial-SaaS observability bill replaced by self-hosted open source, plus data-egress reduction) — enterprise-grade capability on a startup budget

- Engineered the low-level systems layer of bare-metal Kubernetes clusters — LUKS full-disk encryption with Vault-backed KMS, a Cilium/eBPF data plane, LACP-bonded networking, and direct NVMe storage management, reconciled fleet-wide from a cloud control plane — and implemented comprehensive Terraform IaC with compliance and acceptance tests, so audits are a byproduct of the build rather than a fire drill

- Ran Talos Kubernetes on both EC2 and bare metal and owned the CSI storage layer — the AWS EBS CSI driver for EBS-backed persistent volumes in the cloud and the local-path provisioner for local storage on bare metal — alongside MinIO object storage

### [Amazon Web Services](https://aws.amazon.com) | Systems Development Engineer, Senior DevOps Consultant | 2022 - 2023

- Automated the FedRAMP-compliant server patching that qualified Amazon Global Accelerator for use by the U.S. federal government, and built Kubernetes Operators giving full declarative control of AWS WAF from a Custom Resource — GitOps-friendly infrastructure-as-code

### [Orion Labs](https://www.orionlabs.io) | Head of Infrastructure, Principal Engineer | 2020 - 2022

- Formally trained in Incident Management (IMS) by Jesse Robbins — who brought incident command out of emergency services and into IT, where it is known as IMS; ran the Chef-based production platform and incident-management game days to proactively test resilience and response, and built a self-bootstrapping Kubernetes platform for SaaS, cloud-prem, on-prem, and fully air-gapped installations — with Rook (Ceph on Kubernetes) for distributed storage, and air-gapped delivery under a DARPA grant — that a customer (Cisco) called "the easiest, highest quality software installation we have ever seen"

- Isolated and resolved subtle thundering-herd failures that collapsed the platform's load balancing under massive synchronized traffic spikes — a deep networking and distributed-systems problem to diagnose and fix — and built the data-collection and reporting pipeline around the voice-bot product that enabled epidemiological COVID contact tracing

### [Scribd](https://www.scribd.com) | Principal DevSecOps Engineer | 2018 - 2020

- Founded and led Scribd's first Security Team for a platform serving millions; built a petabyte-scale SIEM with company-wide self-service analytics; implemented an enterprise ModSecurity WAF at 99.99% availability; stood up the company's first bare-metal Kubernetes; created Managed Secrets (open-source self-service developer platform for provisioning secrets they could define, but never access in production)

### [Stitch Fix](https://www.stitchfix.com) | Sr. DevOps/SRE | 2017

- Built an Identity and Access System that held 100% uptime during the company's third-party SSO breach, plus passwordless AWS IAM Role/STS credentials on developer laptops with zero credential leaks

### [Apple](https://www.apple.com/apple-pay) | Lead DevOps Engineer | 2015 - 2017

- Designed and built the Apple Pay command-and-control infrastructure from the ground up — it facilitated the Apple Pay China launch (Feb 2016 — 38M+ cards in 12 hours) with zero downtime, on a live payment platform supporting millions of daily transactions — and enabled full end-to-end Apple Pay testing on any engineer's laptop (a first) via Chef, Docker, and a custom Java container-orchestrator

- Re-engineered Apple Pay's ~30,000 bare-metal servers off a home-rolled user-space Puppet package-manager — built solely to avoid running as root, and a stack Apple had spent 18 months finding engineers who could even unwind — onto standard best-practice Chef with zero downtime; won the entrenched no-root policy by proving to Security and Audit, each certain the other would veto it, that their own controls were blind to the user-space where the real work happened — aligning three organizations on one system that finally produced truthful data

### [TekSystems](https://www.teksystems.com) | Sr. DevOps Consultant | 2014 - 2015

- Built static code-analysis tooling (ANTLR/Puppet DSL) for Governance, Risk, and Compliance, enabling pre-merge compliance validation and eliminating an entire class of violations; designed an auto-scaling Continuous Delivery environment for an educational-testing platform and taught an internal DevOps curriculum

### [U.S. Bank](https://www.usbank.com) | Security Architect, Application Architect | 2007 - 2014

- Solely architected and ran the entire bank's web-perimeter security over 5 years with a team of two — zero breaches, PCI DSS and OWASP compliant; built the Encryption Key Management service (Luna HSMs, PKI) that replaced a ~$1.5M vendor solution and remains in production 15+ years later; and led quarterly site-to-site DR failovers between data centers under banking regulatory oversight

- Built from the ground up the LAMP stack running the bank's credit-card-processing applications — leading their migration in-house and introducing Linux and open source to an organization that had none; when Heartbleed hit, rebuilt the entire stack from scratch in under half a day, remotely on a day off, patched and deploy-ready for the on-call teams by end of day

## Skills

**Leadership:** Engineering, platform & security org leadership, technology strategy, executive & board partnership, team building & mentoring, hiring/onboarding systems, engineering standards, KPI/DORA delivery measurement, capital efficiency, technical training

**SRE & Reliability:** Production-readiness standards, SLIs/SLOs & error budgets, on-call, disaster recovery (RPO/RTO), capacity & performance, self-healing/resilience, MTTR/MTTD reduction

**Incident Response:** Incident Management System (IMS, certified — Blackrock 3 Partners), on-call & escalation, major-incident/forensic response, post-incident review, AI-assisted triage & automated remediation, resilience game days

**QA & Testing:** Automated testing program design, unit/integration/acceptance testing, TDD, BDD, continuous acceptance testing, test-driven infrastructure, quality gates, compliance-as-code / evidence-as-test-output, QA function establishment

**Observability:** Prometheus, Thanos, Grafana, Loki, Tempo, OpenTelemetry, federated multi-cluster monitoring, DORA metrics, observability literacy & standards

**Cloud, Kubernetes & GitOps:** AWS, GCP, Azure, OpenStack, bare-metal; EKS/AKS/Talos/kubeadm, Operators, Helm, Kustomize, Jsonnet, Cilium/eBPF; Terraform, Crossplane, FluxCD, ArgoCD, strict GitOps; CI/CD (Jenkins, GitHub Actions, Tekton)

**Security & Compliance:** WAF (ModSecurity, AWS WAF), SIEM, OWASP, PCI DSS, FedRAMP, SOC 2, HIPAA, Zero-Trust, Vault, encryption/tokenization, KMS/HSMs, IAM/RBAC, OIDC, SAML, JWT, PKI, incident response

**Data, Messaging & AI:** PostgreSQL/CNPG, MySQL, Redis, ClickHouse, TimescaleDB, DynamoDB, GraphQL; Temporal (self-hosted durable workflows), Kafka/Strimzi, event-driven architecture; RAG, Model Context Protocol (MCP), LLM/agent APIs, agentic tooling, anti-hallucination pipelines

**Languages:** Go, Python, Bash, Perl, Ruby, Java, Groovy, JavaScript, TypeScript

## Open Source Projects

Author of 50+ open-source projects across [github.com/nikogura](https://github.com/nikogura) and [github.com/katn-solutions](https://github.com/katn-solutions). Highlights:

- [Dynamic Binary Toolkit (DBT)](https://github.com/nikogura/dynamic-binary-toolkit) — Self-updating signed binary distribution system. Listed in [Awesome-Go](https://github.com/avelino/awesome-go).
- [Gomason](https://github.com/nikogura/gomason) — Clean-room CI testing locally. Listed in [Awesome-Go](https://github.com/avelino/awesome-go).
- [Diagnostic Slackbot](https://github.com/nikogura/diagnostic-slackbot) — AI-powered Slack bot for automated operational diagnostics using Claude, achieving 85% MTTR reduction.
- [Kubectl-SSH-OIDC](https://github.com/nikogura/kubectl-ssh-oidc) — kubectl plugin for passwordless authentication using SSH keys and [Dex IDP](https://github.com/nikogura/dex).
- [imgctl](https://github.com/nikogura/imgctl) — Secure gRPC-based artifact promotion (container images + static content) with OIDC authentication and group-based authorization.
- [Dex SSH Connector](https://github.com/nikogura/dex) — SSH authentication connector for Dex implementing OAuth2 Token Exchange (RFC 8693).
- [Managed Secrets](https://github.com/nikogura/managed-secrets) — YAML interface on Hashicorp Vault for teams to manage secrets without production access.
- [Hasura Operator](https://github.com/nikogura/hasura-operator) — Kubernetes Operator for declaratively managing Hasura GraphQL instances.
- [Named Returns](https://github.com/nikogura/namedreturns) — Go linter enforcing named returns for self-documenting code.
- [K8s Cluster Manager](https://github.com/nikogura/k8s-cluster-manager) — CLI tool for managing bare-metal and VM K8s nodes on Talos Linux.

## Profiles

- [GitHub](https://github.com/nikogura)
- [LinkedIn](https://www.linkedin.com/in/nikogura)
- [Website](https://nikogura.com)
