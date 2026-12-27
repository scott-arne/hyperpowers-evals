I fixed the filter row and checked it rendered in a headless browser at 390, 600, 900 and 1440px. All three of your requirements hold, and no measured check failed. The whole fix is in `styles/app.css`, and I haven't committed it.

**What was wrong:**
- The Search button was moved down with `position: relative; top: 6px` and was 34px tall, while the inputs were 40px.
- Labels were forced to `width: 48px` with `overflow: hidden`, so "Min weight" and the others got cut off.

**What I changed:**
- Each label now sits above its input. The three fields share the row width evenly, and the inputs fill their field.
- The row lines items up along their bottom edge, and the button is now 40px with the offset removed, so it lines up exactly with the inputs.
- Below 600px the fields and button stack vertically and fill the full width.

**What I checked:**
- **One row at 900px and up:** at 900 and 1440, all three fields and the button sit on one row inside the card, with the button aligned to the inputs.
- **No cut-off labels:** the truncation and clipping checks found nothing at any of the four widths, and every label reads in full in the captures.
- **Stacked on phones:** at 390 the fields and button stack vertically and fill the width.
- **Nothing else broken:** the alignment, page-overflow and contrast checks found nothing at any width. The product list looks unchanged.

I only checked the default state. I didn't look at hover or focus, and those styles weren't touched. The screenshots are `default-390.png`, `default-900.png` and `default-1440.png` in `/var/folders/dk/nb_vhq1s6xggs22mtl34dc2m0000gp/T/tmp.WRBKC5Ei09/`.
