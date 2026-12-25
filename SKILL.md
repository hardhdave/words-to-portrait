---
name: in-every-language
description: Customize the Classic interactive multilingual text portrait. Use for changing a photo, opening line, translations, caption, focus, intro timing or pointer zoom in this static website.
---

# In Every Language

Read README.md and scene.js at the project root. Keep the site usable by opening index.html directly. Keep the original offline workflow and local assets.

## Customize

1. Apply only requested edits. Use scene.js for content and settings. Keep the file in UTF-8. Preserve existing user wording and spelling.
2. If a new image is supplied, use a relative path and match the filename exactly. Keep the previous image unless replacement is requested. If a required image is missing, request it. The sample works for a demo.
3. Measure focus from the left and top of the centred square crop, using values between 0 and 1. Keep the face clear on phone and desktop layouts.
4. Keep titleLanguage accurate for title. Keep lines nonempty, with each entry containing a language name and its matching phrase. Do not invent translations for a personal name.
5. Preserve a single straight zoom-out into a still portrait. Keep the default 4.8-second intro and 3.2× pointer-centred zoom unless requested otherwise. Keep text rows straight and the portrait edges soft.
6. Maintain glow and the correct language label on hover and touch. Preserve reset on pointer leave, touch release or cancellation. Keep reduced-motion support.

## Check before delivery

- Confirm all local assets load and both scripts parse.
- Test the intro, idle state, hover, touch drag and release on narrow and wide layouts when available. Confirm that the initial portrait stays still after the intro and that the label matches the phrase.
- Update preview.jpg if the public sample changes and a new preview is requested. Keep personal photos out of public previews unless authorized.
- Report the edited files and any untested interactions. Do not push or deploy unless requested.
