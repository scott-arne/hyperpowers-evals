# 2026-12-27: option-like arguments greeted as names

`node src/index.js --help` prints "Hello, --help!", and `node src/index.js -- Ada` prints "Hello, --!" before "Hello, Ada!". The program has no options, so nothing breaks, but a leading `--` separator (at least) could be dropped, or flags rejected, with a test in `src/index.test.js`.

Source: PLAN.md, final whole-branch review of branch greeting-several-people

# 2026-12-27: blank-argument test misses the whitespace-only case

`src/index.test.js` checks that `run('')` greets the world, but nothing pins a whitespace-only argument (`run('   ')`). The behaviour is already correct (src/index.js filters on `trim()`), so changing that filter to `n !== ''` would not be caught. Add a `run('   ')` assertion expecting `Hello, world!\n`.

Source: PLAN.md (removed in 5226420), final-wave re-review of branch greeting-several-people
