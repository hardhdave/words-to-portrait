# In Every Language

An interactive portrait made of words in 24 languages. The opening line zooms out to reveal the face. Hover over a word or drag a finger across the portrait to magnify it and see the language and phrase.

![Opening words, resting portrait and touch zoom](preview.jpg)

## Try it in a minute

1. On GitHub choose **Code → Download ZIP** and extract it.
2. Open **index.html** in a modern browser. Keep the other files beside it.
3. Wait for the portrait to settle. Move your mouse over the face, or touch and drag on a phone. Move away or lift your finger to reset. Refresh to replay.

Everything runs locally in HTML, CSS and JavaScript. No account, API key, build tools or package installation needed.

## Make your own

Replace **portrait.jpg** with a photo you have permission to share. Start with a well-lit face near the centre against a dark background. The canvas takes a square crop from the middle of the image.

Open **scene.js** in a UTF-8 editor, change the values and refresh the page.

| Setting | What it controls |
| --- | --- |
| `photo` | Relative image path. File names and capitalization must match. |
| `title` and `titleLanguage` | Opening phrase and its language label |
| `lines` | Pairs of language names and phrases. Keep at least one pair. |
| `caption` | Line below the portrait |
| `focus` | Centre of the view within the square crop. Try `[0.5, 0.5]` for a centred face. |
| `seconds` | Intro duration, initially 4.8 seconds |
| `hoverZoom` | Magnification on mouse or touch, initially 3.2× |

For example, add a translation inside the `lines` array, keeping commas between entries.

```js
["Gujarati", "હું તને પ્રેમ કરું છું"],
["English", "I love you"]
```

The supplied phrases are editable examples. The browser uses installed fonts. If you see empty squares, check that your device supports that script. If reduced motion is enabled, the portrait appears immediately.

## How the effect works

**bloom.js** draws the phrases on a canvas and uses the photo to colour the letters. It stores each phrase’s position. When you point at the face, the script converts the screen position back to the original canvas coordinates and looks up the word under your finger.

## Customize with a coding assistant

Open this folder in your editor and give your coding assistant this prompt.

> Read SKILL.md. Use my attached photo and change the caption to “My favourite person.” Keep the opening phrase and translations. Check the portrait on narrow and wide screens.

## Share the site

Use the folder containing **index.html** as the root of your static site. The live page needs **index.html**, **scene.js**, **bloom.js** and the photo. The bundled portrait is AI-generated. A public repository exposes the original photo as well as the rendered portrait.
