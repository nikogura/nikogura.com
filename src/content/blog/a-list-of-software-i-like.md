---
title: "A List of Software I Like"
excerpt: "Build or buy isn't the whole menu. There's a third leg you lean on every day and never name in the decision: adopt high-reputation open source — free, auditable, backed by a global community, and hireable off the street. Calling a CNCF project 'a list of software Nik likes' isn't a rebuttal. It's a confession that you never checked what CNCF is."
publishDate: 'Dec 19 2026'
tags:
  - Security
  - Infrastructure
  - DevSecOps
isFeatured: false
---

## "That's Just a List of Software Nik Likes"

I built an authentication edge for a platform: an Envoy Gateway at the front, oauth2-proxy and Dex behind it, Flux reconciling the whole thing out of git. Standard, boring, proven. Three pieces I'd run in production for years, each one a project of the Cloud Native Computing Foundation. It went in, it worked, and it ran — quietly, in production — for the better part of a year.

Then the security and product team noticed it existed, and called it irresponsible.

So I asked what, specifically, was irresponsible about it — about a system that had been doing its job correctly, in the open, for most of a year. The platform they were defending — the one I was supposedly endangering — runs on Kubernetes, fronts its services with Istio, and deploys with Argo: three projects from the exact same foundation as the three I'd built. And here is the detail that should have ended the conversation. At that very moment they were building a new feature on Keycloak — a fourth project from that same foundation, an identity provider, the same category of software they'd just called my choice irresponsible for using. They were adopting from the CNCF with one hand and calling it reckless with the other. When I pointed any of that out — that I wasn't reaching for anything more exotic than the ground they were standing on and actively expanding onto — the rebuttal I got back was that this was "a list of software Nik likes."

That sentence is the whole reason I'm writing this. Not because it stung, but because it's a perfect fossil of a specific, common, and expensive misunderstanding about how you actually choose software — and because the people who said it had, in one phrase, dismissed the foundation their entire company runs on without noticing they'd done it.

## Build, Buy, and the Third Leg

Every technology decision gets drawn as two doors. Build it yourself, or buy it from a vendor.

**Build** means you own it — every line, every bug, every 2 a.m. page. You get total control and total liability in the same box, and the bus factor is you. The moment the person who wrote it leaves, you own a system nobody alive fully understands.

**Buy** means a vendor owns it. You get a support contract and a throat to choke, and in exchange you accept their roadmap, their release cadence, their price increases, their lock-in, and a black box you are contractually not allowed to read. When it breaks at 2 a.m., you don't fix it — you file a ticket and wait.

There's a third door, and the strange part is that everyone already walks through it constantly. They just don't name it when they're drawing the decision on the whiteboard. You **adopt** high-reputation open source.

Adopt is its own leg, with its own trade, and it is not a discount version of either neighbor. It is free as in beer — no license, no seat count, no renewal. The source is right there to read and fork, so you are never truly locked out the way a vendor can lock you out. And here is the part the build-or-buy framing hides completely: the support and the labor market *already exist*. A high-reputation project comes with documentation written by thousands of people who hit the problem before you, a mailing list and an issue tracker full of your exact error message, and — this is the one that pays the salary — a hiring pool of engineers who already know it. You can hire someone who already knows Kubernetes on a week's notice. You will wait a very, very long time to hire someone who already knows the bespoke deployment engine your last principal wrote and then took the tribal knowledge of its internals with them when they left. I've made this exact trade in production and written it up: a full [observability platform owned on high-reputation open source rather than rented from a vendor](https://katn-solutions.io/observability-case-study.html) — the support, the resilience, and the economics all on the adopt side of the ledger.

Adopt is not the lazy option or the cheap option. Chosen well, it is the option that arrives with the most support and the least lock-in for the lowest cost. The entire decision turns on that phrase: *chosen well.* Which is the thing the people in that meeting didn't believe was possible to do on anything but taste.

## What "High-Reputation" Actually Means

Here is where "a list of software I like" falls apart, because high reputation is not a vibe. It is a set of external, checkable facts, and for cloud infrastructure the CNCF is the single most legible place to check them.

A CNCF project is not a popularity contest and it is not a logo. To get in and to move up, a project submits to a process:

- **Neutral ownership.** The trademark, the domain, and the assets are held by a vendor-neutral foundation, not by a company that can change the license out from under you or get acquired and disappear. The rug is nailed to the floor. That alone is a category of risk that *buy* can never retire and *build* just relocates onto you.
- **Open governance.** A documented maintainer structure, a Technical Oversight Committee, public decision-making. You can read who decides and how.
- **Independent security work.** Graduation-track projects undergo third-party security audits and continuous fuzzing. Keycloak — their identity provider — [completed a CNCF-funded fuzzing audit](https://www.cncf.io/blog/2024/11/19/keycloak-completes-fuzzing-audit/) in 2024. That is a thing that happened *to* the software they trust, paid for by the foundation, in public. It did not happen to the application their own team wrote.
- **Scale of scrutiny.** Dex — the small one, the one I'd expect a skeptic to go after first — carries [400-plus contributors from 300-plus companies](https://www.cncf.io/projects/dex). That is more independent eyes on one OIDC connector than most companies have engineers. I'm one of those contributors: I have an [open pull request adding an SSH connector to Dex](https://github.com/dexidp/dex/pull/4527), authenticating with SSH keys via RFC 8693 token exchange. Which is the quiet answer to "software Nik likes." I didn't pick Dex off a list — I read it, understood it well enough to extend it, and sent the work back in public. You cannot do that to a vendor's black box, and no one left in the building can do it to the tool your departed principal wrote.

Choosing a project off that list is not an aesthetic act. It is standing on the most externally validated procurement signal available short of writing a vendor a check — and this one is free. Reputation, here, is a document trail you can audit before you adopt. That is the opposite of taste. Taste is what you fall back on when you don't know the trail exists.

## The Tell

So when a decision backed by that trail gets waved away as "software Nik likes," the sentence tells you something — just not about me.

It tells you the speaker evaluates software by familiarity and nothing else. The tools they trust are the tools they happen to have seen before. The tools they distrust are the tools they haven't. "Reputable" collapses into "familiar to me," and the entire apparatus of governance, audits, and global scrutiny — the stuff that makes the choice *checkable* — goes invisible, because they were never looking at it in the first place.

You could read it in the timing. Nothing about my edge changed the day they objected to it. The only thing that changed was that they had finally noticed it was there. Their alarm tracked their own awareness, not the risk — the danger they suddenly perceived was precisely as old as their knowledge of it, and not one day older. The system had authenticated real traffic, correctly, and sat under the same continuous security monitoring as everything else on the platform, that entire time. That monitoring did its job: it flagged issues, and they were fixed — several of them inside a day — which is the ordinary, healthy pulse of a system being run properly, not the silence of one running unwatched. So the verdict, when it came, tracked the day they noticed the system existed, not any finding the monitoring had surfaced — every one of those had long since been handled. "Irresponsible" described what they had just learned, not anything the software or the way it was run had done wrong.

And it refutes itself on contact. The people who said it run Kubernetes, Istio, and Argo, and they are in the middle of building a new feature on Keycloak. Every one a CNCF project, chosen by the identical process I used to choose mine — and the Keycloak decision isn't even inherited history they can disown. They are making it right now, the same week, the same category of choice they called mine irresponsible for. If selecting from the CNCF is nothing but one engineer's personal preference, then their entire platform is one engineer's personal preference, assembled on a whim, and they have just indicted their own foundation and their own roadmap. They can't have it both ways. Either CNCF membership is a meaningful signal — in which case my picks qualify on exactly the terms theirs do — or it's meaningless, in which case they should explain why they bet the company, and their next feature, on a whim.

The sharpest version of this is Flux and Argo. They deploy with Argo. They called my Flux irresponsible. Flux and Argo are two tools for the *same job*, from the *same foundation*, and the choice between them is a genuine engineering question — one I've already laid out in detail in [FluxCD vs ArgoCD](/blog/flux-vs-argo). It is a conversation about controller models, CRD design, and state reconciliation. It is not a conversation about whose taste is better, and the word "irresponsible" does not appear anywhere in it. You can prefer Argo for real reasons. "It isn't the one I've seen before" is not one of them.

## The Scrutiny Is the Product

The reflexive comeback is "but open source has vulnerabilities," and the people who reach for it think it's a trump card. It's the opposite.

Take Keycloak again — the identity provider they're adopting, a CNCF project. In 2026 it shipped a serious one: [CVE-2026-18963](https://nvd.nist.gov/vuln/detail/CVE-2026-18963), a flaw in the reset-credentials flow that let an *unauthenticated* attacker set a new password on any account, administrators included, without the victim ever clicking a link. CVSS 9.1. It had also carried a remote-code-execution path when debug mode was left enabled, [CVE-2025-11538](https://nvd.nist.gov/vuln/detail/CVE-2025-11538). Spoofing, credential theft, account takeover, remote code execution — the serious end of the catalog.

Those are not arguments against Keycloak. They are the receipts that the system works. A global community of researchers *found* those bugs. They got assigned numbers. They got published, in the open, with severity scores and affected versions. And a patched release was sitting there waiting for anyone paying the smallest amount of attention. That is the entire value proposition of high-reputation open source. Not that it has no bugs — nothing has no bugs — but that its bugs get found by the whole world, fixed in public, and handed to you as a version bump. You inherit the labor of every security researcher on earth, for free, and you didn't have to employ a single one of them.

The CVE is not the failure. The CVE is the smoke detector going off. A house with a smoke detector screaming is not more dangerous than a house with no detector at all — it is radically safer, and the only reason it *feels* worse is that now you can hear it.

## Meanwhile, the Swiss Cheese Gets a Pass

Which brings me to the part that turns this from an annoyance into an actual indictment.

The same people auditing my battle-tested, globally-scrutinized dependencies down to the stud wave their own in-house applications straight through the gate. I keep walking into environments like this — I described the shape of it in [Placement Is Not Posture](/blog/placement-is-not-posture): a pristine public edge, and behind it, homegrown services talking to each other with no authentication, running code I'd be embarrassed to put my name on, because for years "it's internal" was treated as a complete sentence.

Run one of those in-house apps through the cheapest security exercise there is. STRIDE — Microsoft's old threat-modeling checklist — asks six questions: can I **S**poof an identity, **T**amper with data, **R**epudiate an action with no audit trail, access **I**nformation I shouldn't, cause a **D**enial of service, or **E**levate my privilege? The honest answer, in app after app I've reviewed, is yes to all six. The same bug classes that became numbered, patched CVEs in Keycloak live permanently and un-numbered in the application nobody outside the building has ever read.

And that is the inversion. The vulnerability in the CNCF project is *transient and public* — found by thousands, fixed in a week, shipped to you as an upgrade. The identical vulnerability in the in-house app is *permanent and invisible* — because the global community auditing Keycloak is not auditing your internal billing service, and the team that could audit it won't, because threat modeling, an afternoon at a whiteboard asking "how would I break this," is "too much work." So the thing they trust least is the thing the entire world watches hardest, and the thing they trust most is the thing nobody watches at all. They have their risk model running exactly backwards.

Anything on that CNCF list, even the least mature project on it, comes with more eyes, more audits, more published fixes, and more people who can be hired to run it than the code they wrote themselves and never threat-modeled once. That is not my preference talking. That is arithmetic.

## Reputation Buys You the Right to Understand It

One thing high reputation is *not*, and I want to be clear about it, because the rest of this blog depends on it: it is not a hall pass. Leaning toward a reputable project does not mean you get to stop understanding what you run. It means you finally *can*.

Look at the three doors through that lens. The vendor's black box you are not *permitted* to understand — you file a ticket and wait, and the internals are a trade secret by design. Your predecessor's undocumented in-house engine you *cannot* understand — the knowledge walked out the door with them, and the code that's left doesn't explain itself. A high-reputation open-source project you *can* understand, all the way to the bottom: the source is published, the design decisions were argued in public, the issue tracker is a decade of other people's hard-won understanding written down, and when the documentation runs out you can read the exact code that runs in production.

So the obligation doesn't disappear. You still have to understand your dependency, because running something you can't reason about is how you get owned, and I would never tell you otherwise. The reputation doesn't excuse you from the work. It just makes the work *possible* instead of forbidden. That is the difference between adopt and buy in one line: buy trades you support in exchange for ignorance; adopt gives you the support and keeps the source in your hands.

Which is why this fits the one rule I apply to everything: verify, don't trust. Of the three doors, high-reputation open source is the only one that *lets* you verify. That isn't a tiebreaker. It's the whole reason to lean through it.

## Build, Buy, or Adopt

So put the third leg where it belongs, next to the other two, and judge it the same way: on evidence.

Adopting high-reputation open source isn't the lazy choice or the cheap-and-nasty choice. It is the choice that arrives with the most receipts — a governance model, a security-audit history, a public bug trail, and a hiring market you can all verify from the outside, before you commit a line of your own. *Build* hands you a box only you can see into. *Buy* hands you a box only the vendor can see into. *Adopt*, from a reputable foundation, hands you a glass box the whole world is already looking into on your behalf — and invites you to look too.

If you want to argue one of my specific picks on the merits — Flux against Argo, Dex against a hosted identity provider, Envoy against something else at the edge — good. Let's. That's a real engineering conversation, and I'll bring my trade-offs and listen to yours. But that is not the conversation I was offered. What I was offered was "a list of software Nik likes," and let's be clear about what that phrase really is. It isn't a rebuttal. It's a confession that you never checked.

So here's the rule, and it's shorter than the argument for it. Lean toward high-reputation open source — not because it's fashionable, and not because I like it, but because it's the one thing on the menu you are actually allowed to understand. 

It doesn't mean you don't have to understand it. It means you can.
