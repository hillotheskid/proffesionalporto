---
version: 1
slug: "arunika-coffee-demo-index-html"
primary_target: "arunika-coffee-demo/index.html"
related_targets: []
---

## Scope

Arunika Coffee demo landing page (`arunika-coffee-demo/index.html`). Mode: Persuade. Fictional specialty roastery in South Jakarta. The visitor is a coffee drinker deciding whether to come by or order on WhatsApp; the demo also has to convince service prospects that this is premium Three.js work.

## Direction contract

THESIS: The page is the roastery floor at night. Arunika ("first light") roasts through the night until dawn, so the scroll runs from the drum's ember light to the first light of morning. It refuses the category default of a cup photo on cream with a serif headline.

OWN-WORLD: Cast-iron black ground (#141110) and soot (#2c2622). Ember orange (#e2622b) is the heat and the primary action. Gas-flame blue (#4c7fd6) is the rim light and live state. Bone (#efe6da) is the text. Components are cast-iron plates with rivets at the corners, stamped condensed caps (Big Shoulders Display), and Hanken Grotesk body text. Numbers (°C, grams, prices) are tabular, like gauges.

STORY: The visitor sees beans become coffee: origin, then the drum, then the cup. They believe the roasting is done with care: temperature, first crack, origin altitude. They act: "Pesan via WhatsApp" (order on WhatsApp) or come by and check today's hours.

FIRST VIEWPORT: Full-bleed WebGL. A bone-white ceramic cup is centred slightly high, with roasted beans floating around it, lit from below by ember light and rimmed in blue flame. The steam bends away from the cursor. Bottom left: a headline about two lines long plus the WhatsApp action (ember plate) and a menu link. Bottom right: a "Drum 01" gauge plate showing the live temperature. Top: the ARUNIKA wordmark plate and nav.

FORM: The Roastery Floor at Night, position 1 on my grounded list (IMPECCABLE'S PICK, chosen by the user). seed:431f1beb64d475fa

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Signature

Cursor = heat: the ember light follows the pointer and the steam is pushed aside. In the roasting beat, the beans turn from green to brown while the bean-temperature gauge climbs with scroll (90 → 212°C) and marks first crack at 196°C. At the end of the story, the scene warms from night to dawn.

## Constraints

Three.js and GSAP via import map from a CDN; geometry fully procedural; pixel ratio ≤2; pause when off-screen; dispose on pagehide; lighter on mobile; reduced motion: static frame, no scroll animation. The user tests it themselves (no captures or review in session).
