const projects = window.portfolioProjects ?? [];
const projectDialog = document.querySelector("#project-dialog");
const motionDurationSeconds = 15;
let activeVideoCleanup = null;

const htmlProjectCopy = new Map(
  [...document.querySelectorAll("[data-project-copy]")].map((copy) => [
    copy.dataset.projectCopy,
    {
      title: copy.querySelector("[data-project-title]").textContent.trim(),
      description: copy.querySelector("[data-project-description]").textContent.trim(),
      objective: copy.querySelector("[data-project-objective]").textContent.trim(),
      tools: copy.querySelector("[data-project-tools]").textContent.trim()
    }
  ])
);

function getProjectKey(project) {
  return project.image.split("/").pop().replace(/\.[^.]+$/, "");
}

function getProjectCopy(project) {
  return htmlProjectCopy.get(getProjectKey(project));
}

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function projectCard(project, index) {
  const copy = getProjectCopy(project);
  if (!copy) throw new Error(`Missing editable project copy for ${getProjectKey(project)} in index.html`);
  const image = escapeHtml(project.image);
  const alt = escapeHtml(project.imageAlt || copy.title);
  const title = escapeHtml(copy.title);
  const category = escapeHtml(project.category);
  const preview = project.category === "Motion Graphics" && project.video
    ? `<video class="project-video" autoplay muted loop playsinline preload="metadata" poster="${image}" aria-hidden="true"><source src="${escapeHtml(project.video)}" type="video/mp4" /></video>`
    : `<img src="${image}" alt="${alt}" loading="lazy" />`;
  return `<button class="project-card" type="button" data-project-key="${getProjectKey(project)}" aria-label="View project: ${title}">
    <span class="project-image-wrap">${preview}<span class="project-overlay"><span>${category}</span><b aria-hidden="true">↗</b></span></span>
    <span class="project-info"><span><span class="project-info-title">${title}</span><span class="project-info-description">${escapeHtml(copy.description)}</span></span><span class="project-number">${String(index + 1).padStart(2, "0")}</span></span>
  </button>`;
}

function renderProjects() {
  const featured = [projects[0], projects.find((project) => project.category === "Website Design")].filter(Boolean);
  document.querySelector("#featured-projects").innerHTML = featured.map((project) => projectCard(project, projects.indexOf(project))).join("");

  document.querySelectorAll("[data-project-grid]").forEach((grid) => {
    const category = grid.dataset.projectGrid;
    const items = projects.filter((project) => project.category === category);
    grid.innerHTML = items.map((project) => projectCard(project, projects.indexOf(project))).join("");
  });
}

function openProject(project) {
  if (!project || !projectDialog) return;
  const copy = getProjectCopy(project);
  if (!copy) throw new Error(`Missing editable project copy for ${getProjectKey(project)} in index.html`);
  activeVideoCleanup?.();
  activeVideoCleanup = null;
  const media = document.querySelector("#dialog-media");
  const title = escapeHtml(copy.title);
  const image = escapeHtml(project.image);
  const imageAlt = escapeHtml(project.imageAlt || copy.title);
  media.innerHTML = project.video
    ? `<div class="video-player"><video muted playsinline preload="metadata" poster="${image}" aria-label="${title} video"><source src="${escapeHtml(project.video)}" type="video/mp4" /></video><div class="video-controls"><button class="video-toggle" type="button" aria-label="Pause video">Pause</button><input class="video-seek" type="range" min="0" max="${motionDurationSeconds}" step="0.1" value="0" aria-label="Seek video"><span class="video-time" aria-live="off">0:00 / 0:15</span>${project.videoHasAudio === false ? "" : '<button class="video-sound" type="button" aria-label="Turn sound on">Sound on</button>'}</div></div>`
    : `<img src="${image}" alt="${imageAlt}" />`;
  document.querySelector("#dialog-category").textContent = project.category;
  document.querySelector("#dialog-title").textContent = copy.title;
  document.querySelector("#dialog-description").textContent = copy.description;
  document.querySelector("#dialog-objective").textContent = copy.objective;
  document.querySelector("#dialog-tools").textContent = copy.tools;
  const projectLink = document.querySelector("#dialog-link");
  projectLink.hidden = !project.link;
  if (project.link) projectLink.href = project.link;
  projectDialog.showModal();
  if (project.video) {
    activeVideoCleanup = setupTimedVideo(
      media.querySelector("video"),
      media.querySelector(".video-toggle"),
      media.querySelector(".video-seek"),
      media.querySelector(".video-time"),
      media.querySelector(".video-sound")
    );
  }
}

function setupTimedVideo(video, playButton, seekBar, timeLabel, soundButton) {
  const controller = new AbortController();
  const { signal } = controller;
  let sourceDuration = 0;
  let elapsedBeforePlay = 0;
  let playbackStartedAt = 0;
  let playbackTimer = null;
  video.loop = true;
  video.muted = true;

  function formatTime(seconds) {
    const total = Math.floor(seconds);
    return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
  }

  function elapsedSeconds() {
    if (!playbackStartedAt) return elapsedBeforePlay;
    return Math.min(motionDurationSeconds, elapsedBeforePlay + (performance.now() - playbackStartedAt) / 1000);
  }

  function updateControls() {
    const elapsed = elapsedSeconds();
    seekBar.value = String(elapsed);
    timeLabel.textContent = `${formatTime(elapsed)} / 0:15`;
    playButton.textContent = video.paused ? "Play" : "Pause";
    playButton.setAttribute("aria-label", video.paused ? "Play video" : "Pause video");
    if (soundButton) {
      soundButton.textContent = video.muted ? "Sound on" : "Mute";
      soundButton.setAttribute("aria-label", video.muted ? "Turn sound on" : "Mute video");
    }
  }

  function onMetadata() {
    sourceDuration = video.duration;
    updateControls();
  }

  function stopPlayback() {
    elapsedBeforePlay = motionDurationSeconds;
    playbackStartedAt = 0;
    window.clearInterval(playbackTimer);
    playbackTimer = null;
    video.pause();
    updateControls();
  }

  function syncTimeline() {
    if (elapsedSeconds() >= motionDurationSeconds) {
      stopPlayback();
      return;
    }
    updateControls();
  }

  function startPlayback() {
    if (elapsedBeforePlay >= motionDurationSeconds) {
      elapsedBeforePlay = 0;
      video.currentTime = 0;
    }
    video.play().then(() => {
      if (video.paused) return;
      playbackStartedAt = performance.now();
      window.clearInterval(playbackTimer);
      playbackTimer = window.setInterval(syncTimeline, 50);
      updateControls();
    }).catch(() => updateControls());
  }

  function pausePlayback() {
    elapsedBeforePlay = elapsedSeconds();
    playbackStartedAt = 0;
    window.clearInterval(playbackTimer);
    playbackTimer = null;
    video.pause();
    updateControls();
  }

  function onSeek() {
    elapsedBeforePlay = Number(seekBar.value);
    playbackStartedAt = 0;
    window.clearInterval(playbackTimer);
    playbackTimer = null;
    video.pause();
    if (sourceDuration) video.currentTime = elapsedBeforePlay % sourceDuration;
    if (elapsedBeforePlay >= motionDurationSeconds) {
      video.pause();
    }
    updateControls();
  }

  playButton.addEventListener("click", () => {
    if (video.paused) startPlayback();
    else pausePlayback();
  }, { signal });
  soundButton?.addEventListener("click", () => {
    video.muted = !video.muted;
    updateControls();
  }, { signal });
  seekBar.addEventListener("input", onSeek, { signal });
  video.addEventListener("loadedmetadata", onMetadata, { signal });
  video.addEventListener("timeupdate", updateControls, { signal });
  if (video.readyState >= 1) onMetadata();
  startPlayback();

  return () => {
    controller.abort();
    window.clearInterval(playbackTimer);
    video.pause();
  };
}

renderProjects();

document.addEventListener("click", (event) => {
  const card = event.target.closest("[data-project-key]");
  if (!card) return;
  openProject(projects.find((project) => getProjectKey(project) === card.dataset.projectKey));
});

document.querySelector(".dialog-close").addEventListener("click", () => projectDialog.close());
projectDialog.addEventListener("click", (event) => {
  if (event.target === projectDialog) projectDialog.close();
});
projectDialog.addEventListener("close", () => {
  activeVideoCleanup?.();
  activeVideoCleanup = null;
  document.querySelector("#dialog-media").replaceChildren();
});

const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector("#main-nav");
menuToggle.addEventListener("click", () => {
  const expanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!expanded));
  menuToggle.setAttribute("aria-label", expanded ? "Open navigation" : "Close navigation");
  mainNav.classList.toggle("is-open", !expanded);
});
mainNav.addEventListener("click", (event) => {
  if (!event.target.closest("a")) return;
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation");
  mainNav.classList.remove("is-open");
});

document.querySelectorAll("[data-contract-print]").forEach((button) => {
  button.addEventListener("click", () => {
    document.body.classList.add(`print-contract-${button.dataset.contractPrint}`);
    window.print();
  });
});

window.addEventListener("afterprint", () => {
  document.body.classList.remove("print-contract-branding", "print-contract-employment");
});