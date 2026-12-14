# Portfolio Assets

Store your local portfolio media in the category folders here. Keep filenames short and use lowercase letters, numbers and hyphens.

## Replace a project image

1. Copy your image into the matching category folder.
2. Open `projects.js` and find the project by its title.
3. Set its `image` value to a path relative to `index.html`, for example:

```js
image: "assets/graphics/after-hours.jpg",
```

Use `.jpg`, `.png`, `.webp`, or `.svg` as appropriate. WebP is a good choice for large photographic previews.

## Replace a motion video

Copy an MP4 into `assets/motion-graphics/`, then update that motion project's `video` value:

```js
video: "assets/motion-graphics/small-hours.mp4",
```

The site autoplays motion projects muted, offers a sound toggle, and plays each project for a 15-second session. Use an MP4 encoded with H.264 video and AAC audio for broad browser support.

All current project previews are already stored locally in the category folders. Replace a file in place to update it without changing the project data, or choose another filename and update the matching path in `projects.js`.
