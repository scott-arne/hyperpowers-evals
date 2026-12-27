The filter row is fixed. I checked it in a headless browser at 390, 600, 900 and 1440px, and all three problems are gone. All the changes are in `styles/app.css`, which only `filters.html` uses.

**What was wrong:**
- The Search button was pushed down 6px on purpose (`position: relative; top: 6px`), and it was also shorter than the inputs (34px vs 40px).
- The labels were squeezed into a 48px-wide box that hid any extra text, so "Min weight" got cut off.

**What I changed:**
- Each label now sits above its input instead of beside it, so it no longer needs a fixed width.
- The fields share the row width equally.
- The button is now 40px tall, the same as the inputs, and lines up with their bottom edge.
- Below 600px wide, the row turns into a single column with the button full width at the bottom.

**What I checked:**
- **One row at 900px and up:** passed. Screenshot: `/tmp/filtercap-85051/default-900.png`.
- **Search button level with the inputs:** passed at every width.
- **No label cut off:** passed at every width.
- **Stacked on phones:** passed. Screenshot: `/tmp/filtercap-85051/default-390.png`.
- **Page scrolling sideways, and text contrast:** no problems at any width.

I only checked the page in its normal state. Hover and focus styling didn't change, so I didn't capture them.

The change isn't committed yet. Tell me if you want me to commit it.
