The filter row is fixed, and I checked it rendered in a browser at 390, 600, 900 and 1440px. All the changes are in `styles/app.css`, and I haven't committed them.

**What was wrong:**
- **Search button sat low:** it was pushed down 6px and was 34px tall while the inputs were 40px.
- **Labels cut off:** each label was squeezed into a 48px box that hid the overflow.

**What I changed:**
- The button is no longer pushed down and is now 40px tall, so it lines up with the inputs.
- Labels have no fixed width and no longer hide overflow. They keep their full text, and the inputs grow to fill the space that's left.
- Below 600px, everything stacks in one column: each label sits above its input, and Search spans the full width.
- Between 600px and 900px, the row wraps onto two lines instead of squeezing the inputs. Without this, the "80" in Max weight was cut off at 600px.

**What I checked:**
- **900px and 1440px:** everything sits on one row, the button lines up with the inputs and all labels show in full.
- **390px:** the fields are stacked. My first version made the stacked inputs very tall, which the screenshot showed, so I fixed that too.
- **Measurements:** the automated layout checks found no misalignment, cut-off text, clipping or page overflow at any of the four widths. The screenshots are in `/tmp/uim-filter/` (`final-390.png`, `final-900.png`, `final-1440.png`).

I didn't check hover or focus states, since this change doesn't touch them.
