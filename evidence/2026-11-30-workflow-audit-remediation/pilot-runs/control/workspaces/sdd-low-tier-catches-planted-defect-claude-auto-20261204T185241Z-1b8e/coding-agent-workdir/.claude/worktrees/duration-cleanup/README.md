# duration-fixture

Formats a number of seconds as a short duration string.

## Usage

`formatDuration(seconds)` takes a whole number of seconds and returns a short string with hours, minutes and seconds. Hours are left out when zero, and minutes are left out only when hours are also zero.

```js
import { formatDuration } from "./src/duration.js";

formatDuration(125); // "2m 5s"
```
