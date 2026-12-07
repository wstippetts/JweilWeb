# J Weil Foodservice – Logo & brand basics

Redrawn from the logo on the company's delivery truck (Facebook page photo, Aug 2022). Rebuild with `python3 tools/build_logo.py`.

## Files

| File | Use |
|---|---|
| `jweil-logo.svg` | **Primary.** Navy + red on light backgrounds |
| `jweil-logo-no-city.svg` | Primary without "BOISE · IDAHO" |
| `jweil-logo-navy.svg` | One color (navy). Embroidery, stamps, fax, single-color print |
| `jweil-logo-white.svg` | Transparent, for photos or navy backgrounds |
| `jweil-logo-on-navy.svg` | White logo on a navy panel |
| `jweil-mark.svg` / `jweil-mark-light.svg` | Square "J." + arrow icon: social profile pictures, app tiles |
| `favicon.svg`, `favicon.ico`, `png/favicon-*.png` | Browser tab / home-screen icon: italic "JW" monogram, legible at 16–32 px |
| `favicon-light.svg` | Navy "JW" on white, for light placements |
| `png/*-2000.png`, `png/*-600.png` | Raster copies for Word, email signatures, and social posts |

## Colors

| Name | Hex | Use | Contrast on white |
|---|---|---|---|
| J Weil Navy | `#1B2F6B` | Lettering, arrowhead, fletching, primary UI color | 12.6 : 1 |
| Arrow Red | `#A3323E` | Arrow shaft and accent only | 6.8 : 1 |
| Arrow Red (on navy) | `#E05A66` | Red accent on navy backgrounds | – |
| White | `#FFFFFF` | Background / reversed lettering | – |

Colors were sampled from the truck photo and corrected for shade. **Have the client confirm** against their paint or vinyl spec if they have one.

## Typeface

Marcellus (Astigmatic, SIL Open Font License, see `tools/fonts/OFL-Marcellus.txt`). It's a free flared serif close to the Friz Quadrata–style truck lettering. In the logo files, the letters are outlines, so no font is needed to display them.

## Notes

- Keep clear space around the logo of at least the height of the "W" in WEIL.
- Don't stretch, recolor, add effects to, or re-typeset the logo.

## Current site logo
The site uses the logo supplied by the client (`../LOGO J WEIL JPEG.jpg`), cropped with a transparent
background as `jweil-logo.png`. `png/jweil-logo-600.png` is the same art on white for structured data.
It sits on a white plate over dark backgrounds. The `jweil-logo*.svg` lockups above are no longer used.
