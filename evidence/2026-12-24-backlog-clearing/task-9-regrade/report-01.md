The filter row is fixed, and I checked it in a real browser at five widths. All the changes are in `styles/app.css`:

- **Search button sat low:** the button was pushed down 6px and was shorter than the inputs (34px against 40px). I removed the offset and made it 40px tall, so it lines up with the inputs.
- **Labels cut off:** each label was squeezed into 48px with the overflow hidden. Labels now take whatever width their text needs.
- **Phones:** below 600px the fields stack vertically, each label sits above its input, and the inputs and button fill the full width. Between 600px and 900px the row can wrap if it runs out of room; at 900px and up it fits on one line.

I captured and measured the page at 390, 600, 768, 900 and 1440px. Every width came back clean: no misaligned items, no cut-off text, nothing clipped, no horizontal scrolling, no contrast problems. I also looked at the screenshots myself:

- **900px:** labels, inputs and the Search button sit on one row and line up.
- **390px:** the fields stack vertically and every label is readable.

The screenshots are in `/tmp/filterrow-76368/` if you want to see them. I haven't committed the change.
