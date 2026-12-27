The filter row is fixed. I rendered the page at 390, 600, 900 and 1440px and looked at the screenshots to confirm it.

There were two causes, both in `styles/app.css`:
- **Search button sat low:** it was nudged down 6px and was 34px tall, while the inputs are 40px. I removed the nudge and made it 40px tall to match.
- **Labels cut off:** labels were held to 48px wide with the overflow hidden. I removed that limit so each label takes the width its text needs.
- **Phones:** added a rule for widths under 600px that stacks the label, input and button vertically at full width. I also let the row wrap rather than overflow, but at 900px and up it fits on one line with room to spare.

What I checked:
- **One row at 900px and up:** passed. At 900 and 1440 all three fields and the button sit on one line, and the button lines up with the inputs.
- **No cut-off labels:** passed. The measuring tool found 0 truncated labels at every width, and "Min weight", "Max weight" and "Category" show in full.
- **Stacks on phones:** passed. At 390 the fields stack vertically and the button is full width.
- **Nothing overflows or clips, contrast OK:** passed at all four widths (0 failures).

Screenshots are in `/var/folders/dk/nb_vhq1s6xggs22mtl34dc2m0000gp/T/tmp.2TTjiy5loj/`. I haven't checked hover or focus styling, which this change didn't touch. Nothing is committed yet.
