from pathlib import Path
import subprocess

import imageio_ffmpeg


ROOT = Path(__file__).resolve().parents[1]
MOTION_ASSETS = ROOT / "assets" / "motion-graphics"
FPS = 30
FRAME_COUNT = 15 * FPS

PROJECTS = [
    ("small-hours-opening-titles.jpg", "small-hours-opening-titles.mp4"),
    ("night-bloom-animated-poster.jpg", "night-bloom-animated-poster.mp4"),
    ("soft-focus-product-film.jpg", "soft-focus-product-film.mp4"),
    ("good-things-grow-brand-animation.jpg", "good-things-grow-brand-animation.mp4"),
    ("open-late-social-motion-set.jpg", "open-late-social-motion-set.mp4"),
    ("common-ground-brand-reel.jpg", "common-ground-brand-reel.mp4"),
]

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()


def create_clip(image_name: str, video_name: str, direction: int) -> None:
    image_path = MOTION_ASSETS / image_name
    video_path = MOTION_ASSETS / video_name
    if not image_path.is_file():
        raise FileNotFoundError(f"Missing motion poster: {image_path}")

    horizontal_pan = "(iw-iw/zoom)*on/449" if direction % 2 == 0 else "(iw-iw/zoom)*(1-on/449)"
    vertical_pan = "(ih-ih/zoom)*on/449" if direction < 3 else "(ih-ih/zoom)*(1-on/449)"
    video_filter = (
        "scale=1280:720:force_original_aspect_ratio=increase,"
        "crop=1280:720,"
        f"zoompan=z='min(1+on*0.00008,1.036)':x='{horizontal_pan}':"
        f"y='{vertical_pan}':d=1:s=1280x720:fps={FPS},"
        "eq=saturation=1.04,format=yuv420p"
    )

    command = [
        FFMPEG,
        "-y",
        "-hide_banner",
        "-loglevel",
        "error",
        "-loop",
        "1",
        "-framerate",
        str(FPS),
        "-i",
        str(image_path),
        "-vf",
        video_filter,
        "-frames:v",
        str(FRAME_COUNT),
        "-an",
        "-c:v",
        "libx264",
        "-preset",
        "medium",
        "-crf",
        "24",
        "-pix_fmt",
        "yuv420p",
        "-movflags",
        "+faststart",
        str(video_path),
    ]
    subprocess.run(command, check=True)
    print(f"Created {video_path.relative_to(ROOT)}")


def main() -> None:
    for index, (image_name, video_name) in enumerate(PROJECTS):
        create_clip(image_name, video_name, index)


if __name__ == "__main__":
    main()