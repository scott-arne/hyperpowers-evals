The filter row is fixed. I rendered the page at 390, 900 and 1440 px wide, and it does all three things you asked for.

**Causes, all in `styles/app.css`:**
- **Search button sat low:** it was pushed down 6px (`position: relative; top: 6px`) and was shorter than the inputs (34px against 40px).
- **Labels cut off:** they were forced to 48px wide with the overflow hidden, which chopped "Min weight" and "Max weight".
- **No phone layout:** there wasn't one.

**Fix:**
- I removed the offset and made the button 40px tall, the same as the inputs.
- Labels now take whatever width their text needs.
- On phones each label sits above its field, everything stacks and the button spans the full width. From 900px up it's a single row: the fields stretch to share the space and stay vertically centred with the button.

**Checks** (`ui-measure` on the filter row, captures in `/tmp/filter-ui/`):
- **One row at 900px and up:** passed. In `default-900.png` and `default-1440.png` everything sits on one line with the button lined up with the inputs (`alignment fail=0` at both widths).
- **No label cut off:** passed (`truncation fail=0` at all three widths), and every label reads in full in the captures.
- **Stays inside the card, no sideways scroll:** passed (`clipping` and `page-overflow fail=0` at all widths).
- **Stacks on phones:** passed, shown in `default-390.png`.
- **Not checked:** I didn't look at hover or focus styling, or at widths between 390 and 900. Anything below 900px uses the stacked layout.

Nothing is committed yet.
