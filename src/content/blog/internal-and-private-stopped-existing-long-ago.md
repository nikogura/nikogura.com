---
title: "Internal and Private Stopped Existing Long Ago"
excerpt: "The 'internal network' you picture — a locked room in a building you control — is gone. Your servers live in a cloud datacenter you've never seen, on hardware you share with strangers, and your traffic crosses a mesh of networks nobody owns. A VPC is a label on a flow, not a wall. There is no 'off the internet' to retreat to."
publishDate: 'Dec 14 2026'
tags:
  - Security
  - Infrastructure
isFeatured: false
---

## Internal and Private Stopped Existing Long Ago

Say the words *internal network* out loud and watch the picture that forms. A room. A server closet in a building you control, wired with cable you own, locked behind a door an outsider would have to physically break through to reach. "On the network" means *in the building.* "Private" means *there's a wall, and the bad guys are on the other side of it.*

That picture is where almost every instinct about network security comes from — "put it behind the VPN," "it's internal, so it's fine," "is this on the *internet*?!" And for about two decades it was roughly true. The servers were down the hall. The users were at desks you could see. The wall was a real wall.

It's gone. Not weakened — gone. And a surprising amount of security thinking is still standing guard over a room that no longer exists.

## Where Your Infrastructure Actually Lives

Your servers are in a cloud provider — AWS, GCP, Azure — which is to say a datacenter you have never seen and never will, in a city you might not be able to name, on physical hardware you share with total strangers. The machine running your "private" database is running three other companies' workloads in the next VM over, scheduled onto the same silicon by a hypervisor you don't operate and administered by people you'll never meet to policies you take on faith. Your neighbor on that host might be a hobby project. It might be someone being actively breached right now. You don't know, and you can't ask.

And the "private" network the VPN supposedly drops you into? It's a **VPC** — a Virtual Private Cloud. Read the middle word again. *Virtual.* It is not a place. It's a set of routing and firewall rules the provider enforces on your behalf, a logical overlay drawn on top of the exact same public infrastructure everyone else is using. The packets ride the same fiber as the open internet because they *are* the open internet; they're merely encrypted and grouped under a label that reads *private.*

## How You Get There Changes Constantly

Now follow a single request from a user to one of those servers. "The public internet" badly undersells what it crosses.

Between the two endpoints, every packet hops through a chain of **autonomous systems** — independently operated networks, run by companies you've never heard of, maintained to standards you cannot confirm and that nobody publishes, stitched together by BGP: a routing protocol that, stripped to its core, comes down to operators trusting one another to announce honest routes. Nobody owns the whole path. Nothing says there's even 'a' path — two packets in the same conversation can take different routes through different networks, and the path can shift out from under you mid-stream as some operator you'll never hear about repaths around an outage you'll never see. There is no circuit, no reserved lane, no room: just a best-effort relay across a mesh of strangers, renegotiated continuously, and the fact that it works end to end at all is one of the genuine marvels of the age.

That is the ground everything you call "private" actually runs across. You cross it on faith and encryption, and nothing else.

## So What Is the VPN Doing?

Not building a tunnel. There is no tunnel to build.

A VPN draws a boundary in configuration, inside hardware you rent, over a network you don't own, and names the inside *private.* That is not nothing — the encryption is real, the segmentation is real, and both are worth having. But a label on a flow is not a wall, and a VPC is not a locked closet. The privacy is a property of a config file and a set of keys, not of any physical distance between your data and the rest of the world. Pull the config and the "room" evaporates, because it was never anywhere to begin with.

And yet the phrase persists, because *on the VPN* was never really a claim about where anything sits. It's a claim about how you feel: enclosed, protected, inside. "On the VPN" means *I imagine I'm safe in a room* — and the imagining is the whole of it, because the room isn't there. You encrypted a flow and told yourself a story about walls.

Which drags a buried assumption into the light — the one hiding inside *is this on the internet?!* The question assumes there is an **off** the internet to retreat to. For almost everyone now, there isn't. It is *all* on the internet: the servers, the tunnel, the users, and whoever is trying to get in, all sharing one global best-effort network held together by mutual convenience. The wall you're picturing is a diagram, not a place.

We drew that boundary on a whiteboard to reason about the system — and then we fell for our own drawing. It's like butcher's lines on a cow: the dotted cuts are there for *our* reference, handy for talking about brisket and chuck and round. The cow was never built along those lines, and nothing about the animal changes because we chalked them on. The network is the cow; the VPC boundary is the chalk. The cow doesn't care.

Know who else doesn't care about your diagram? The agent attacking your system — human or AI, and increasingly both.

## What Actually Protects You

If there's no tunnel, no private room, then the thing standing between your systems and the hostile part of that one shared network was never the network itself. It's whatever each door does to check who's knocking.

That's authentication — a real identity, proven on every request, at every service, no matter which side of which "boundary" the request came from. It is the only separation that survives contact with how the internet actually works, because it doesn't lean on a wall that isn't there. The encryption keeps the conversation private in transit; the authentication decides whether the conversation happens at all. Everything else is a label.

So the next time someone reaches to move a service "somewhere safer," it's worth asking what *safer* could even mean when there's no room on either side of the move. The honest answer is that safety was never about where the service sits. [It's about how the service checks identity](/blog/placement-is-not-posture) — a property you build into the thing, not a place you move it to.
