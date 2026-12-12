# Add a "Photo" accent colour to UpTab

Add an accent option that takes its colour from the current background photo, so the interface matches the photo behind it. The colour already comes with each photo in the backgrounds catalogue. Your job is to read it and apply it the way UpTab applies its other accents, in the light and dark themes.

Follow this repo's CLAUDE.md. Don't commit; I'll review the diff.

## What already exists

**The catalogue field.** Each image in `catalogue.json` now has an optional `accent`:

- `"#rrggbb"`: the photo's most striking colour, meaning its subject rather than its backdrop (the brick or the sunset, not the sky).
- `null`: a monochrome photo (fog, snow, stars).
- missing: a catalogue built before the field existed.

The contract is in `../uptab-website/src/features/backgrounds/types/catalogue.ts`.

**The colour rules, already written for the website.** The website previews this feature in its `/backgrounds` lightbox. Its code is the reference implementation, in `../uptab-website/src/features/backgrounds/utils/`:

- `oklch.ts`: OKLCH ↔ sRGB conversion, gamut fitting, WCAG contrast, `hexToOklch`.
- `accent.ts`: `accentForColour(color)` returns the full ramp (50 to 950) plus a light and a dark `AccentMode`. Each mode has a fill, text on the fill, link text, strong text, and neutrals. The fill is the photo's colour itself; only very dark or very pale colours get their lightness nudged so they still show up. Link and strong text are pushed until they reach 4.5:1. Text on the fill is white, or dark where white falls below 3.4:1. `pickAccent` is what the catalogue build uses to choose the colour; you only need it for local photos (see the decisions below).
- `neutrals.ts`: `neutralsFor("dark", hue)` leans the dark theme's greys 70% of the way from UpTab's blue-grey (264°) towards the photo's hue in OKLab. Lightness stays the same, so contrast doesn't change.
- `uptab-accents.ts`: a copy of this repo's accent ramps from `src/assets/styles/tailwind.css`. `accentForColour` uses it to blend ramps between the two nearest accents.
- `../uptab-website/src/features/backgrounds/components/AccentPreview.tsx` shows which colour goes where, mimicking UpTab's components.

Port the parts you need. There's a precedent for mirroring website code here: `src/services/backgrounds/measureTone.ts` mirrors the website's `tone.ts`, with a comment saying so. Do the same.

## What to build

1. **Parse the field.** In `src/services/backgrounds/parseCatalogue.ts` and `types.ts`, read `accent` as a hex string, and treat anything else (null, missing, malformed) as `null`. Test it in `parseCatalogue.test.ts`, as for `tone`.
2. **A "Photo" accent option.** Add it to `AccentId`, to `ACCENTS` in `src/services/settings/accents.ts`, and wherever the swatches are listed: the settings entry and `PhotoContextMenu`. It needs a swatch that reads as "from the photo". Keep Blue (`sky`) as the default.
3. **Apply it.** The other accents swap the `sky` ramp through `:root[data-accent=…]` rules in `tailwind.css`. The photo's colours are only known at runtime, so set them as CSS custom properties on `document.documentElement`, following the current background. Map them like this, from `accentForColour`:

   | Variable | Light theme | Dark theme |
   |---|---|---|
   | `--color-sky-50` … `-950` | `ramp[step]` | `ramp[step]`, except as below |
   | `--color-sky-500` | `light.fill` | `dark.fill` |
   | `--color-sky-600` | `light.text` | `dark.text` |
   | `--color-sky-800` | `light.strongText` | `ramp[800]` |
   | `--color-sky-300` | `ramp[300]` | `dark.text` |
   | `--color-sky-50` | `ramp[50]` | `color-mix(in oklab, <dark.fill> 15%, transparent)` |
   | `--color-on-accent` | `light.onFill` | `dark.onFill` |

   Watch out: inline custom properties on `:root` beat the `:root[data-theme="dark"]` overrides in `tailwind.css`, which remap 50 and 600 in the dark theme. So write the values for the active theme, and rewrite them when the theme changes, including when the system theme flips under `theme: "system"`. Clear them all when the user picks another accent.
4. **Dark greys.** With the Photo accent, in the dark theme only, lean `--color-surface`, `--color-black` (the dark theme's text) and `--color-gray-50` … `-950` towards the photo's hue. Use the same 70% OKLab lean as `neutrals.ts`, applied to the values in `tailwind.css`'s dark block. The light theme keeps its greys.
5. **Fallbacks.** When there's no photo colour (`null`, an old catalogue, or the popup, which has no photo), use Blue's colours and the default greys.
6. **No flash on load.** `restoreAccent()` applies the last accent before first paint. For Photo, also store the last photo's hex in `localStorage` and rebuild its colours from that at startup. Otherwise every new tab flashes blue until the background loads.

## Decisions to confirm with me before you start

- **Local photos** (the user's own, `src/services/backgrounds/localPhotos.ts`) have no catalogue colour. I'd fall back to Blue for now. Later, they could get a colour when they're added, the way `tone` is measured there now, by porting `pickAccent`.
- **The swatch's look and label** for the Photo option.

## Verify

- Unit tests: catalogue parsing, the colour maths you port (copy the website's `accent.test.ts` cases that apply), and the light/dark mapping.
- Run the extension. Switch between photos and between light, dark and system themes. Check buttons, links, highlighted menu items, focus rings and progress bars, and that switching back to another accent clears everything.
- In the dark theme, check the greys lean towards the photo, and that a monochrome photo looks exactly like today's Blue.
