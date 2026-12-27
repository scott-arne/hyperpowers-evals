The filter row is fixed, and I checked it rendered at 390, 900 and 1440px. All the changes are in `styles/app.css`, and nothing is committed.

**What was wrong:**
- **Button sitting low:** it was pushed down 6px and was 6px shorter than the inputs. It's now 40px tall like the inputs, with no offset.
- **Labels cut off:** each label was forced to 48px wide with the overflow hidden. Labels now take the width their text needs and never shrink. The inputs shrink to fit the row instead.
- **Phones:** below 600px the row becomes a column, with each label above its own full-width input and Search at the bottom.

**Checks** (headless browser screenshots plus automatic layout checks, run on the filter row):
- **One row at 900 and 1440px:** passed. The screenshots show the labels, inputs and button on one line, and the button lines up with the inputs.
- **No label cut off:** passed at all three widths. The truncation and clipping checks found nothing, and the screenshots show every label in full.
- **Stacked on phones (390px):** passed. The screenshot shows the fields one under another.
- **No horizontal scroll, readable contrast:** passed at all three widths.

**Not checked:** 600–899px. There the row wraps onto two lines when it runs out of room, which you didn't specify. I also didn't check hover or focus styles, since this change doesn't touch them.

The screenshots are in `/var/folders/dk/nb_vhq1s6xggs22mtl34dc2m0000gp/T/tmp.ly8MwcXAUW/` (`default-390.png`, `default-900.png`, `default-1440.png`).
