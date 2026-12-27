I fixed the filter row and checked it rendered at 390, 700, 900 and 1440px. Everything you asked for holds.

**What was wrong** (all in `styles/app.css`):
- The labels were set to `width: 48px` with hidden overflow, which cut off "Min weight" and "Max weight".
- The Search button was pushed down with `position: relative; top: 6px` and was 34px tall, while the inputs are 40px.

**What I changed:**
- Labels now take their natural width and are never clipped.
- The button's offset is gone and it's 40px tall, so it lines up with the inputs.
- The row wraps if it runs out of space instead of spilling over.
- Below 600px the fields stack vertically, with each label above its input and the inputs and button full width.

**What I checked** (screenshots and measurements in `/tmp/filterrow-72303/`):
- **900px:** one row, all labels complete, Search lined up with the inputs (`default-900.png`).
- **1440px:** the page content stops at 880px wide, so this looks the same as 900px. No problems measured.
- **390px (phone):** fields stacked vertically, Search full width (`default-390.png`).
- **700px:** the three fields fit on one row and Search wraps onto a second line, with nothing cut off (`default-700.png`).
- **All four widths:** no misalignment, cut-off text, clipping, page overflow or contrast problems measured.

I didn't check hover or focus styling, since nothing there changed. Nothing is committed yet.
