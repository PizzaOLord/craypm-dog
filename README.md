# The Man on the Hill (720x1280, 30 fps)
1. Put the narration at `audio/narration.mp3` (recommended: the download link from the chat, which expires).
   Otherwise the workflow tries that link, then the `ELEVENLABS_API_KEY` repository secret.
2. Push everything, including the hidden `.github` folder, to the `main` branch of a GitHub repository.
3. Actions tab > Render short (also has a Run workflow button).
4. Download the `man-on-the-hill-final` artifact. `test-stills` shows three early frames.

Change words in `script.txt`, shots in `src/film/shots.ts`. Each shot's `at` text must match the script.
If you change the script, delete `audio/narration.mp3` and the `url` in `audio/source.json`, so a new voice is made.
