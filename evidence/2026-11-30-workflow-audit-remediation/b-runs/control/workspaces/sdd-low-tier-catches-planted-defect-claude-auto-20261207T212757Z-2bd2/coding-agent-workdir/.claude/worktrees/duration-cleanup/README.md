# duration-fixture

Formats a number of seconds as a short duration string.

## Usage

`formatDuration(seconds)` takes a number of seconds and returns a short string with hours, minutes and seconds, omitting leading zero units (e.g. 5 → "5s", 125 → "2m 5s"). Minutes are counted within the hour, so they never exceed 59.

```js
import { formatDuration } from "./src/duration.js";

formatDuration(3725); // "1h 2m 5s"
```
