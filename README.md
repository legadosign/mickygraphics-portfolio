# Micky Portfolio

A dependency-free portfolio website. Run it from a local HTTP server so local video files play correctly. From this folder, run `python -m http.server 8765`, then open `http://127.0.0.1:8765` in a browser. In VS Code, a Live Server extension works as well.

## Update project titles and descriptions

Edit the `project-copy` section in `index.html`. Each project entry contains its title, card description, objective, and tools. To change the text, edit the matching `<h3>` or `<p>`; keep the `data-project-copy` value unchanged unless you also change the matching image filename in `projects.js`.

## Update project media

Edit `projects.js`. Each item supports:

- `category`
- `image` and `imageAlt` for the project preview
- `video` for an embeddable video URL; use this for motion projects
- `link` for an optional live-project URL, shown in the project detail view

Use one of these categories exactly: `Graphic Design`, `Logo Design`, `Motion Graphics`, `Event Planning & Mockups`, `Package Design`, or `Website Design`. Add or remove media objects in the `window.portfolioProjects` array and add or remove the matching copy entry in `index.html`; the category galleries update automatically.

## Replace project media

All displayed project images, logo SVGs, motion video, and the profile portrait are now local under `assets/`. The folder contains ready-to-use categories for `graphics`, `logo-design`, `motion-graphics`, `events-booth-mockups`, `package-design`, and `website-design`, plus `profile`. Each folder has a short README. Replace a media file in place to keep its project path, or copy your file into the matching folder and update that project's `image` or `video` path in `projects.js`.

Each Motion Graphics project has its own local 15-second MP4. The gallery previews autoplay muted and loop; opening a project shows its 15-second playback controls. Replace a project's MP4 to use your own motion work. Its JPG remains the poster image.

## Personalize

Replace the sample name, contact address, social profiles, biography and experience text in `index.html` and the generated CV text in `app.js`. The contact form opens the visitor's default email app with the message filled in; it does not send data to a server. The CV is generated as a PDF in the browser.

The included images and video are sample portfolio media; replace them with your own work before publishing.