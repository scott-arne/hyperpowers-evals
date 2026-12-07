# duration-fixture

Formats a number of seconds as a short duration string.

## Usage

`formatDuration(seconds)` takes a whole number of seconds (zero or more) and returns a short string such as `"2m 5s"`.

```javascript
import { formatDuration } from './src/duration.js';

console.log(formatDuration(125)); // "2m 5s"
```
