# Toyboxes Outgrown

## The mark

The [editable SVG](../public/assets/mark.svg) is one lockup. The orange lower line dominates, with the smaller cream Toyboxes line tucked against it. Three shards rise out of an open box. The lightning cut, slanted letterforms and clipped corners carry through to the play buttons. Keep both words together. Never use the second word alone for a label or game title, or put the word “Link” beside it. Use the box alone only for the [favicon](../public/assets/favicon.svg). The [1200 by 630 social card](../public/assets/social.png) uses the complete lockup.

## Ink and type

The family site uses sky paper, rounded lettering and a multicolored toybox. This edition looks like a screen-printed night poster. A torn edge separates the prison illustration from the two smaller prints. Thin grain covers the dark stock. The artwork settles once, and the play triangle nudges forward on hover. Both movements stop with reduced motion.

| Ink | Hex | Use |
| --- | --- | --- |
| Midnight | #120f20 | Page, button text |
| Black plum | #1b1126 | Feature and footer |
| Tangerine | #ff642e | Box, main word, tally, play |
| Paper | #fff5de | Titles and masthead detail |
| Lilac | #cab2ff | Genre, device, warnings, prototype |

Anton sets condensed game titles. Archivo carries body text and controls. The wordmark is drawn in paths and needs no font. Latin WOFF2 files come from Fontsource's Anton and Archivo packages. Both SIL Open Font Licenses are [beside the files](../public/assets/fonts/).

## Pictures and copy

- The line is "You grew up. So did our games." It names a stage of life, like the label, never a content state (owner, 2026-12-15: "some with blood and violence" was a terrible tagline). Say who the games are for (teens and adults) and what they are, and leave blood, gore and violence to each game's short content note.

- Original poster illustrations are separate from the game views. [Art briefs](../.prompts/posters.md) record the three compositions. The prison portrait uses the supplied Jax's Jailbreak title capture for character reference.
- Jax's Jailbreak was built in the designated label clone with Vite, opened locally with `?counts=off`, and captured during the first cellblock encounter. Keep the exact credit. The play address carries `?ref=toyboxes-outgrown` (Measurement, 2026-12-15), a tag on Jax's count list, so its first-touch table shows this site as its own row; never `utm_source=toyboxes.app`. Flatline's address stays untagged.
- Flatline was played at its public address on December 14, 2026. The live version calls itself “a hard-boiled mouse story”. A new case led through hand-drawn corridors and doors. Movement, shooting, the map and cheddar pickup worked. The capture shows the first corridor. The older single-room description in the library inventory conflicts with this build. The 2026-07 reboot (Flatline PR #172) has no blood or gibs in its source, so its note says cartoon shooting, and its README lists touch controls for phones (PRs #173 and #174).
- Not Again has no playable release in the library review. The cabin is a poster only. Keep the prototype text and omit play controls.

## Browser checks

[320 by 568](shots/320x568.png), [390 by 844](shots/390x844.png), [390 full page](shots/390-full.png) and [1440 by 900](shots/1440x900.png) show the local static build at one pixel per CSS pixel. On phones the poster sits above the text and the first play button ends at 532 and 613 CSS pixels respectively.

Chromium and WebKit fit 320, 390, 768 and 1440 CSS pixels at normal and doubled root text size. Verify each native screenshot popover by keyboard and pointer, and check focus and Escape. Neither popover navigates to a game. With reduced motion active the page has zero running animations.

The play label measures 6.38 to 1 against tangerine. The lowest sampled title contrast was 4.74 to 1. Samples compare solid letter pixels against the same rendered background with lettering hidden, from 320 through 2560 CSS pixels.
