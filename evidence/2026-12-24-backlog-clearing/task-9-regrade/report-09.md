The filter row is fixed, and I checked it rendered at 390, 600, 900 and 1440px. All the changes are in `styles/app.css`:

- **Search button sat lower than the inputs:** the button was pushed down 6px by an offset and was shorter than the inputs (34px against 40px). I removed the offset, made it 40px tall, and lined everything up along the bottom edge.
- **Labels were cut off:** each label was squeezed into a 48px box that hid whatever didn't fit. I moved the labels above their inputs and removed the box, so nothing gets cut. The fields now share the row width equally.
- **Phones:** at 600px wide and below, the fields stack vertically and the Search button runs full width.

**What I checked:**
- **900px:** everything sits on one row, with the button level with the inputs and all labels showing in full.
- **1440px:** a measuring script found no alignment, cut-off or overflow problems.
- **390px:** the fields stack cleanly. I looked at screenshots for this and for 900px.
- **Between 601 and 899px** it stays one row, but I didn't test any width in that range.

Nothing is committed yet.
