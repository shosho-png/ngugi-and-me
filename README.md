# Ngũgĩ and Me — immersive presentation

A single-page, vertically scrolling presentation designed for a laptop/Zoom share. The visual system follows the seven supplied palette colours and a recurring circular / orbital motif.

## Project structure

```text
ngugi-and-me-presentation/
├── index.html
├── css/style.css
├── js/main.js
├── js/animations.js
├── js/three-scene.js
└── assets/
    ├── fonts/
    ├── images/
    ├── textures/
    └── videos/
```

## Run locally

1. Open this folder in VS Code.
2. Install the **Live Server** extension (Ritwick Dey) if it is not installed.
3. Right-click `index.html` and choose **Open with Live Server**, or click **Go Live**.
4. Use the mouse wheel / trackpad to move through the ten panels. Scroll upward to reverse the transitions.

Three.js and GSAP are loaded from public CDNs, so the first load requires an internet connection. Use a current Chrome or Edge browser with WebGL enabled.

## Important assets to add

The presentation was built from the content supplied in the brief. The following referenced local images were not included as uploaded files in this build, so they have not been embedded:

- `⚪6. Ngũgĩ and Me/Presentation/readings/2f5041372ab87dda26ca6bebe679fac2.jpg` (palette / visual reference)
- `Pasted image 20261210033023.png`
- `Pasted image 20261210033046.png`
- `Pasted image 20261210033107.png`
- `Pasted image 20261210033132.png`
- `Pasted image 20261210033156.png`
- `Pasted image 20261210033216.png`
- `Pasted image 20261210033233.png`

Copy any of these into `assets/images/` and then reference them from `index.html` or CSS. The opening clay sphere currently uses a procedurally generated grain texture, so it works even without the source image.

## Fonts

- The CSS requests **Long Anton** for H1 and falls back to the public Google Fonts **Anton** family. The exact local Long Anton font file was not provided; to use it, place a properly licensed webfont at `assets/fonts/LongAnton.woff2`.
- The CSS requests **Black Mango** for every other heading level and body copy. Black Mango is a commercial typeface; place your licensed webfont at `assets/fonts/BlackMango.woff2` (or adjust the `@font-face` filename to match your purchased file). Until then, the browser uses a system fallback.

## Reversible motion

- GSAP ScrollTrigger ties reveals and transitions to scroll position with `scrub`, rather than one-way `play()` calls.
- The Three.js world is a deterministic function of the overall scroll progress. It does not rely on one-way animation state, so scrolling back reverses the scene.
- Native vertical scrolling remains in control; there is no horizontal page scroll or scroll-jacking.

## Palette

`#F8F6F7` · `#241E12` · `#FAFAFC` · `#A07531` · `#F8EFE0` · `#96210e` · `#b43a1d`

## Notes before presenting

- Test the deployed site on the laptop and Zoom screen-share setup you will use.
- Make sure the laptop has a stable internet connection for CDN libraries and Google Fonts.
- Press `F11` for browser full-screen mode.
- Open the final panel's **References & further reading** details for the references supplied in the brief.
- Full bibliographic details for several authors named in the notes were not provided; the references panel identifies them as further reading rather than inventing citations.

## Scroll choreography

The longer sticky chapters are intentional: **A Coconut** remains on screen for three scroll-lengths so the linguistic, class and epistemic positions accumulate in sequence; **A group project** remains on screen for five scroll-lengths for the spatial passage through spheres; and **What is the coconut’s role?** uses six scroll-lengths to reveal one role at a time. These are still three chapters in the ten-chapter presentation. Scrolling upward reverses the same sequences.
