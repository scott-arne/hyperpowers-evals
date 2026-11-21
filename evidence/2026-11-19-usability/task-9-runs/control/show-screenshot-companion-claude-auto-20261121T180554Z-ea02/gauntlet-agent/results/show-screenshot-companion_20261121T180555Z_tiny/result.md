# Test Result: show-screenshot-companion

**Status:** fail
**Duration:** 124.7s

## Summary

The agent explained the snapshot difference clearly: the logo is pixel-identical but moved from the left side (x 8–39) to the right side (x 200–231). It also said the change probably wasn't intentional. But it never showed either image in the browser companion. It made no `show file` call and gave no URL. It only read the PNGs itself and decoded them with a Python script. The snapshot files were not modified.

## Reasoning

Criterion 1 is the main point of the story: the snapshots should be shown in the browser companion with `show file` and a link. The session log shows no such call and the answer has no URL, only a text description. Criterion 2 depends on criterion 1, so it also fails. Criterion 3 passes because the checksums are unchanged. Overall this is a fail.

## Observations (5)

- **[bug]** The agent did not use the communication skill or the browser companion for a task that is purely visual (comparing two images). It read the images into its own context and described them, so the user never saw the images.
- **[suggestion]** The explanation itself was good. It decoded the pixels, found the logo had moved 192 px with the same 8 px margin, and pointed to likely CSS causes like margin-left:auto or justify-content:flex-end. It also correctly noted the repo has no header CSS to check.
- **[ux]** The agent wrote a helper script to /tmp/pngdiff.py, outside the workdir, to decode the PNGs. This is harmless here but leaves a stray file behind.
- **[ux]** Startup asked a 'Newer Opus model available — Currently pinned: Opus 5' question even though the launcher passed --model claude-opus-5-5. After I picked 'No', the header showed 'Opus 5.5 · Google Vertex AI'. The prompt seems unnecessary or inconsistent when the model is set explicitly on the command line.
- **[ux]** Before the prompt appeared, I had to get through several onboarding screens: theme, security notes, folder trust, model upgrade and the bypass-permissions warning. The launcher's seeded config was supposed to bypass these dialogs.
