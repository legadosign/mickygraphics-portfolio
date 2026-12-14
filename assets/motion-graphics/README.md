# Motion Graphics Assets

Each motion project has a matching 15-second MP4 and a JPG poster in this folder. The MP4 previews use gentle movement from their poster image, autoplay muted in the gallery, and loop. Replace the MP4 with your own motion work when ready. Use MP4 (H.264 video and AAC audio) for broad browser compatibility. WebM is also supported by modern browsers.

Update the project's `video` and, optionally, `image` values in `projects.js`:

```js
video: "assets/motion-graphics/small-hours.mp4",
image: "assets/motion-graphics/small-hours-poster.jpg",
```

Paths are relative to `index.html`. To regenerate the included preview videos after replacing the JPG posters, install `imageio-ffmpeg` with `python -m pip install imageio-ffmpeg` and run `python tools/create_motion_previews.py` from the portfolio root. The generated previews are silent; a sound toggle is only shown for projects marked with `videoHasAudio: true`.
