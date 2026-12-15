---
title: "Placement Is Not Posture"
excerpt: "Moving a service behind the VPN changes who can reach it, not how well it's protected. 'Is it on the internet?' is the wrong question. A host's security is its authentication, its own code, and who's allowed to sign in — never the network it happens to sit on."
publishDate: 'Dec 13 2026'
tags:
  - Security
  - Infrastructure
  - DevSecOps
isFeatured: false
---

## "Is This on the Internet?!"

It's the question that ends the conversation. You've stood up a service — an internal tool, a dashboard, a git mirror, whatever — and someone with "security" in their title finds out some part of it (like maybe the OAuth connector) answers on a public address. The temperature in the room drops. *Is this on the internet?*

And then, before anyone has asked the only question that matters, the remediation is already decided: **put it behind the VPN.** Move it to an internal load balancer. Make it unreachable from outside. Everyone exhales. The ticket closes. The posture is now, supposedly, better.

It isn't. Nothing about how well that service is protected changed. The only thing that changed is *who can get to the front door* — and in a lot of cases, that was never the weak link to begin with.

I want to kill this reflex, because it is one of the most expensive mistakes in the business: it feels like security, it photographs like security, and it quietly trades a real control for a network diagram. Where a service sits on the network is a **reachability** decision. It is not a **posture** decision. Those are different axes, and conflating them is how you end up with a soft, trusting interior that the first person through any door gets to roam.

And underneath the reflex sits a mental model that no longer matches reality. *Put it behind the VPN* pictures a private room — a server closet in a building you control, that an outsider would have to physically break into to reach. That room is mostly gone: your infrastructure lives in a cloud provider's datacenter you've never seen, your users are home and on their phones, and the "private" network itself is just a set of rules in rented, shared hardware riding the same public internet as everyone else. [There was never a private room](/blog/internal-and-private-stopped-existing-long-ago). Set that aside, though — because even granting the room, placement still wouldn't be posture. So let's start there.

## What Actually Determines Posture

A host's security posture reduces to three things:

1. **Its authentication.** Who has to prove who they are before anything behind the door responds, and how forgeable that proof is.
2. **Its own application code.** Input validation, authorization logic, dependency currency — the stuff that gets you SQLi, IDOR, RCE, broken access control *after* a request is authenticated.
3. **Its user population.** Who is allowed to authenticate at all, how trusted they are, and — just as much — *how careful they are.* Privilege is one axis (everyone in the company, a named handful, a single service account); discipline is a different one. A fully trusted user who clicks the phishing link, grants the rogue OAuth consent, or runs the sketchy app is your vector no matter how much you trust their intentions. The careless-but-trusted user is the one who actually gets you, and no network placement touches that.

That's the list. Notice what is not on it: *which load balancer the box sits behind.* Network placement is nowhere in the three things that determine whether a host is safe, because it doesn't touch any of them. A service with no authentication and a stack of unpatched CVEs is exactly as rotten on an internal subnet as it is on a public one. You have not fixed it. You have hidden it from one set of eyes — including, often, your own.

This is the same argument I keep making in [Security Is Infrastructure](/blog/security-is-infrastructure): security isn't a layer you bolt on or a place you move things to. It's a property of how the system is built. Relocating a box doesn't rebuild it.

## Reachability Is Not Protection

Here is the cleanest way I know to say it.

**"VPN-only" is the same authentication with a narrower reach. It is not stronger authentication.**

If the service already authenticates every request, moving it behind the VPN protects you against exactly nothing new — the auth was already doing the work, on the public side or the private one. If the service *doesn't* authenticate every request, then moving it behind the VPN means you are now relying on the network as the authentication. And "you're on the network, so you must be allowed" is not an access control. It's a decade-old assumption that every modern security model exists specifically to kill.

Reach and protection are orthogonal. You can have a wide-open service with a narrow reach (internal-only, no auth — a breach waiting for one foothold) and you can have a tightly-authenticated service with a wide reach (public, every request verified — fine). The reflex treats narrow reach as if it implied strong protection. It implies nothing of the kind.

## Two Models: Layer 7 Identity vs Layer 3 Adjacency

The reason the reflex is actively *backwards* — not just neutral — comes down to what each model does to your blast radius when something goes wrong.

**The identity-aware proxy (Layer 7).** Every HTTP request hits a gateway that authenticates it against your identity provider — in my stacks, an Envoy Gateway in front of [oauth2-proxy and Dex, federating Google Workspace with its MFA](/blog/dex-in-front-of-google) — *before* it ever reaches an application, no matter which load balancer the host is behind. Machine clients present a bearer token at the same edge. A compromised session reaches only the routes that identity was authorized for. The breach is scoped to an identity and its grants. This is the [BeyondCorp](https://cloud.google.com/beyondcorp) / zero-trust model, and it is fifteen years old — not an exotic invention.

**The network perimeter (Layer 3).** A VPN authenticates you once, at the tunnel, and then hands you a **routable IP inside the subnet.** Now you're *adjacent* to everything. You can scan. You can hit non-HTTP ports. You can reach the services that were built assuming nobody internal would ever be hostile — the ones with no auth of their own, because "it's internal." The VPN gated the tunnel; past it, the network is flat and trusting.

Put those side by side and the counterintuitive truth falls out: **a public, L7-authenticated host is, on compromise, more contained than an internal one reached over an L3 VPN tunnel.** The public host leaks one identity's worth of authorized routes. The VPN leaks network adjacency to everything behind the tunnel. We moved the service "somewhere safer" and enlarged the blast radius.

## Defense in Depth Against What, Exactly?

Here's the objection, and it's a fair one to raise: VPN *plus* identity-aware proxy is more layers than the proxy alone, and defense in depth is real. True. But "defense in depth" is not a magic phrase that blesses any extra layer you feel like adding. A layer earns its place only when it defends a **plausible vector the other layers don't already cover.** So apply that test instead of invoking the slogan. Put the VPN on top of Google-federated MFA and ask the question the reflex skipped: *what, specifically, is this third layer protecting me against?*

Work it through. The identity layer is Google Workspace OIDC with MFA — an industry-standard authentication system that is attacked continuously, by everyone, and hardened continuously in response. For the VPN to earn its keep on top of that, it has to defend the scenario where that layer *fails*: Google's MFA gets defeated, or Google's auth is broken, and someone holds a valid session they should never have had. Could that happen? Sure — and so could the Alvarez event. The asteroid that ended the dinosaurs will, on a long enough timeline, get a sequel, and I am still not pouring the bunker this quarter, because defensive budget is finite and it goes to the *likely* failure, not the extinction-level one. Google's MFA collapsing is about that urgent: a real risk in the sense that a dinosaur-killer is a real risk. And you'd pay the VPN premium *forever* to hedge it — tunnels left open for hours, operational drag, and the security-blanket culture it breeds downstream — while the naive user and the weak app, the things actually coming for you, sit wide open. That's budgeting for the asteroid and leaving the stove on.

But suppose you *do* take that tail seriously — your identity provider genuinely falls over. The VPN is still the wrong answer, for two reasons. First, a VPN is not a defense against auth failing; it's a *second way in that keeps working while auth is broken.* The correct behavior when your trust root fails is to **fail closed** — deny everything until it's restored — not to keep a parallel tunnel that cheerfully grants access straight through the outage you were worried about. "Google is down, so nobody gets in" is the safe failure. "Google is down, but the VPN's still up, so come on through" is the dangerous one, and it's the one the VPN gives you. Second, think about what that tunnel even authenticates against — there are only two options, and both are bad. Either it rides *the same Google identities* the proxy does, in which case it isn't a second independent layer at all but a second copy of the first; if Google's auth is what broke, the VPN broke with it, and the hedge fails in the same instant as the thing it was hedging. Or it's a genuinely *independent* identity system with its own account store — and now you own the second directory nobody remembers to clean out when someone leaves. Their Google account dies on their last day; their VPN credential lives on for months, because deprovisioning the side system is precisely the kind of maintenance task that never actually gets done. "Independent" there doesn't buy you a second lock; it buys you a second set of keys you've lost track of. Either way, the VPN is not the layer you were hoping for.

And that second failure mode isn't a footnote — it's the whole reason the industry consolidated onto central auth in the first place. Multiple competing identity systems is one of the oldest red flags in the book, and I've [been saying so for years](/blog/access-and-identity-made-easy): every extra directory is one more place to forget to revoke, one more orphaned account, one more standing door. Single sign-on exists precisely to collapse all of that into one authoritative identity you provision and deprovision in exactly one place — kill the account, and access is gone everywhere, at once. Standing up a VPN with its own account store to "add a layer" walks that discipline straight back and re-introduces the exact disease central auth was adopted to cure. The move that feels like more security is a quiet regression to less.

Now look at where the breach actually comes from. In *either* topology — public IAP or VPN-fronted — the realistic vector is identical: a naive user, a weak application, or both. Someone authenticates legitimately — through the VPN too, note — and then the app behind the door mishandles the request: broken access control, an injection, a dependency three CVEs stale, an OAuth consent screen they clicked through that they never should have. The VPN does exactly nothing about any of it, because the attacker isn't fighting the connection. They're walking through it on a real user's credentials and hitting the *application*. The presentation and transport bits — the part a VPN actually hardens — were never the weak link.

There is exactly one place the "but the VPN protects the connection layer" argument has teeth, and I'll grant it: **adversary-in-the-middle phishing** — an attacker relays a victim through a lookalike proxy to capture a live, already-MFA'd session token. A VPN-only identity provider does, *in principle*, blunt the cloud-hosted version of that relay. But notice I said in principle. In practice I'd wager real money that most VPNs aren't configured to stop AitM at all — split tunnels, an identity provider that's still reachable, and "it's internal, so we didn't think about it" see to that. The theoretical win mostly goes unclaimed. And even where it's real, relocating the network is still the wrong fix: the right one is **phishing-resistant factors** (FIDO2 / passkeys, where the credential is bound to the real origin and simply won't speak to the proxy), which Google enforces at the same auth layer you already run. Fix the vector where the vector is. The VPN's one genuine win is bought more cheaply, more completely, and more *reliably* one layer down.

So run a VPN if you want to. Just don't call it defense in depth when the layer you're adding armors the strongest thing you have and does nothing for the weakest. Defense in depth means spending your next layer on your next-most-likely failure. A VPN stacked on Google MFA spends it on very nearly your *least*-likely one — and the reflex that reaches for it isn't adding a layer so much as treating the network as a *substitute* for the authentication that was always doing the real work. That substitution is the error. A layer you lean on *instead of* a real control isn't depth. It's a single point of trust wearing camouflage.

## A Placement Made by Reflex

Step back from the auth details for a second. Every one of these decisions — public or internal, one layer or three — is a *placement on a spectrum*, a bet priced against the threats you actually face. I've argued that case on its own terms in [Security Is a Spectrum](/blog/security-is-a-spectrum): both ends are absurd, there is no perfect position at any price, and the only real failure is landing somewhere by accident instead of on purpose.

"Move it behind the VPN" is exactly that accidental placement — a reflexive slide toward the bunker that nobody priced, spending availability and a soft interior to hedge a threat that was never coming. It was a reflex, not a decision. And the same recursion that governs a signing key — an HSM behind Vault behind TLS, with an outermost door that always has to stay openable — governs this: you don't seal the system, you make the run of doors cost more to pass than the prize is worth. A VPN bolted on by reflex isn't that calculation. It's the avoidance of it.

## The VPN Is a Security Blanket

The deepest cost of "put it behind the VPN" isn't the one breach. It's the culture it breeds.

Once a team believes the network is the security boundary, they stop building security into the things on the network. Why authenticate requests — it's internal. Why patch aggressively — it's not exposed. Why enforce authorization — only employees can reach it. Why rotate that credential — nobody outside can see it anyway. Each of those decisions is individually defensible if you believe the perimeter holds. Stack them up and you've built a glass cannon: hard shell, no interior. The day the shell cracks — a phished VPN credential, a compromised laptop with a live tunnel, a contractor's box, a flat-network misconfiguration — the attacker inherits a building full of unlocked rooms.

I have walked into more than one environment like this. The public edge is immaculate. Behind it, services talk to each other with no authentication, running versions I'd be embarrassed to admit to, because for years "it's internal" was treated as a complete sentence. The perimeter didn't make those services secure. It made the team *stop thinking about whether they were secure* — which is worse, because now the rot is invisible and nobody owns it. That's the same no-man's-land I described in [Security Is Infrastructure](/blog/security-is-infrastructure): the gap where neither team believes the problem is theirs.

A VPN is a fine tool for narrowing reach. It is a terrible substitute for a spine.

## The One Real Cost: The Pre-Auth Surface

I'm not going to pretend the identity-aware-proxy model is free, because it isn't, and the one real cost is exactly the thing the "is this on the internet?!" crowd is reacting to.

A public IAP means the **authentication stack itself** — the gateway, the proxy, the identity provider — is reachable from the internet, where a perimeter would keep it unreachable until you were already on-network. That is a genuine, larger pre-auth attack surface, and it deserves a straight answer rather than a hand-wave:

- The exposed surface is the **auth stack, not the applications.** It is small, it is uniform, and it is the most-scrutinized code in the system.
- A **web application firewall** (OWASP CRS) sits at the public edge in front of it.
- The **identity provider has to be internet-facing regardless** — it must serve OIDC to off-network clients, laptops, phones — so your single most sensitive pre-auth component is exposed in *either* model. Hiding your applications behind a VPN does not hide the thing most worth attacking.
- **Patch cadence on that exposed stack is the control** — not network concealment. You keep the small, hard surface current, and you monitor it. That is a real, ongoing obligation, and it's the honest price of the trade.

The deal you're making is explicit: a **larger-but-hardened pre-auth surface** in exchange for a **smaller post-auth blast radius.** You accept that the auth stack is exposed and you harden it relentlessly, and in return a single compromise doesn't hand anyone adjacency to a soft, flat network behind it. I'll take that trade every time — but it's a trade, and anyone who tells you their model has no costs is selling you something.

## How You Actually Harden a Sensitive Host

So a host genuinely needs tightening. Good. Reach for the controls that move posture, not the one that moves the box:

- **Narrow the user population.** This is the real lever. Drop the host from "everyone who can sign in" to a named allowlist — five identities, or one service account — scoped at the proxy. You've shrunk who can even attempt the door. That's a posture change.
- **Fix the application.** Authenticate and authorize every request. Patch the dependencies. Validate the input. Boring, and it's where the risk actually lives once someone is past the edge.
- **Make the exposure readable.** Declare the whole thing in git and reconcile it continuously, so what is exposed and who can reach it is auditable from the [declared state](/blog/control-repositories) at any time, not reverse-engineered from a pile of firewall rules and split-horizon DNS that nobody has understood in full since 2019.
- **Then, if the threat model earns it, add the VPN** — as one more layer on top of real authentication, consciously, not as the thing you're counting on.

Every one of those changes the three things that determine posture. "Move it behind the VPN" changes none of them. If the only thing a hardening ticket does is relocate a service to an internal load balancer, nothing got harder to exploit. Something got harder to *see*.

## Conclusion

Where a service sits on the network governs who can reach it. It does not govern how well it's protected. Those are different questions, and the entire "is this on the internet?!" reflex is the sound of someone answering the second with the first.

A host's security is its authentication, its own code, and its user population. A public service that verifies every request against a real identity provider is safe. An internal service that trusts the network is not — it's just a breach you haven't watched happen yet, hidden one credential away from a flat, trusting interior — an interior that was never the sealed room anyone pictured anyway, just a boundary drawn in config inside somebody else's cloud.

"VPN-only" is a reachability decision. Dressed up as a security decision — reached for instead of *chosen* — it's a security blanket: warm, familiar, and no defense against anything that's actually coming. There's no perfect spot on the spectrum and no buying your way to one; there's only the spot you picked on purpose, priced on both sides, against the threats that are actually plausible. Pick it deliberately, build the posture to match, and expect to move again when the information changes. Then, if the threat model truly earns it, put a wall around it too.
