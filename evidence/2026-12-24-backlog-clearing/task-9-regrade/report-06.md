I fixed the filter row; all the changes are in `styles/app.css`.

**What was wrong:**
- The Search button had `position: relative; top: 6px` and a 34px height. That pushed it 6px below the 40px inputs.
- The labels had a fixed `width: 48px` with `overflow: hidden`. That cut "Min weight" and "Max weight" short.

**What I changed:**
- **Button:** removed the offset and made it 40px tall, the same as the inputs, so it lines up with them.
- **Labels:** removed the fixed width and the hidden overflow, so each label now takes its full natural width.
- **Inputs:** they grow and shrink with the space available, but never get narrower than 90px.
- **Phones (under 600px):** each label sits above its field, and the fields and the button fill the full width.
- **Between 600 and 900px:** the row is allowed to wrap onto two lines instead of overflowing.

**What I checked**, at 390, 600, 900 and 1440px wide, with a measuring script plus screenshots in `/tmp/uim-filters-ucXC/`:
- **One row at 900px and up:** passed. Everything fits on one line inside the card (`fixed-900.png`). At 1440px the page looks the same as at 900px, because the content never gets wider than 880px.
- **Button lined up with the inputs:** passed. The alignment check found no problems at any width.
- **No label cut off:** passed. The truncation and clipping checks found nothing at any width.
- **Fields stacked on phones:** passed (`fixed-390.png`).
- **Nothing sticking out past the page edge, readable text contrast:** passed.

I haven't committed anything.
