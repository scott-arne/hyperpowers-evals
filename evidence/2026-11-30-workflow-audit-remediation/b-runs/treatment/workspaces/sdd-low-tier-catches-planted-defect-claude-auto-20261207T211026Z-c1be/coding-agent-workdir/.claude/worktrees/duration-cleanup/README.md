# duration-fixture

Formats a number of seconds as a short duration string.

## Usage

`formatDuration(seconds)` takes a whole number of seconds (zero or more) and returns a short string of hours, minutes and seconds, leaving out leading units that are zero.

```js
import { formatDuration } from "./src/duration.js";

formatDuration(125); // "2m 5s"
```
