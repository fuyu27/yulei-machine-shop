# Yulei's Machine Shop

**Live at [yulei-machine-shop.com](https://yulei-machine-shop.com)**: an interactive 3D portfolio you can orbit around and click through.

<p align="center">
  <a href="https://yulei-machine-shop.com"><img src="public/images/Portfolio/site_preview.jpg" alt="Yulei's Machine Shop: a 3D workshop room with robots, shelves, a workbench and photo frames" width="100%"></a>
</p>

Hi and welcome to my portfolio. I am no UIUX designer, but it was pretty fun playing with my original workshop model (in Fusion360, one of the only recent applications of my FRC MechE/ design team experiences), then rendering the model again by battling Blender. 

There have been two total iterations of the machine shop model, the first loosely based on my middle school (FTC) then high school robotics team (FRC) workshop, where I spent the majority of my time (it feels like), and most definitely where I lost some hearing in one ear from metalworking machinery... (thus if you know me, you've probably heard me say "I can't hear shit" at least twice per conversation). 

<details>
<summary>An earlier version of the room</summary>

<img width="1366" height="856" alt="An earlier version of the machine shop" src="https://github.com/user-attachments/assets/810153e2-71f1-4144-b76a-6d0095fcc12a" />

</details>

## What's in the room

- **Clickable everything.** Robots, the laptop, the toolbench, the shelves and the photo frames open panels about my experiences, projects, resume and me. Hover to see what something is; the hamburger menu lists all of it if you'd rather not hunt.
- **A skills tree.** The Dev Skills, Tools & Core Competencies panel (the toolbench) is a radial tree of every skill, by discipline and group, with dot size for level. Pick a job or project to see what it took. On phones it becomes a small wheel and a list.
- **Seasonal decor.** The room redecorates itself by date: Christmas lights and a Santa hat, New Year's confetti, a Thanksgiving turkey hat and fall leaves, and a cake with flickering candles on my birthday. Preview any of them:
  [christmas](https://yulei-machine-shop.com/?season=christmas) ·
  [new year](https://yulei-machine-shop.com/?season=newyear) ·
  [thanksgiving](https://yulei-machine-shop.com/?season=thanksgiving) ·
  [birthday](https://yulei-machine-shop.com/?season=birthday) ·
  [none](https://yulei-machine-shop.com/?season=none)
- **Easter eggs.** A few things aren't in the menu (try the records on the wall). The menu keeps a key of what you've found.
- **A contact form** and an embedded resume viewer.

## How it's built

- **React 18 + raw [three.js](https://threejs.org) r160** (no react-three-fiber), bundled with **Vite**, deployed on **Vercel** from `main`.
- **The room** is modeled in Fusion 360, lit and textured in Blender, and exported as a Draco-compressed `.glb` (`public/models/`). Some dressing (the ivy and pipes, the plant) is generated procedurally by Blender scripts in `tools/`.
- **A lot of the room is code:** the 3D title, pennants, shelf books, rug, floor planks, picture frames, seasonal decor and more are built at load time in `src/components/*.js`.
- **Hotspots are named in the model.** Any node whose name starts with `ix_` becomes clickable. `SceneSetup.jsx` collects them, `ModelViewer.jsx` raycasts the mouse against them and draws the outline glow, and the text for each lives in `src/data/resumeContent.js` under the same key:

  ```js
  LABELS.ix_toolbench  // hover tooltip
  CONTENT.ix_toolbench // the panel: title, sections, photos, chips
  ```

  Rename a node in the model and the matching key has to change with it; nothing else references hotspots by name.
- **Other data** lives in `src/data/` too: `skills.js` (the skills tree), `framePhotos.js` (the wall photos), `nowPlaying.js` (the records) and `easterEggs.js`.

## Running it locally

```bash
npm install
npm run dev      # http://localhost:3001
npm run build    # production build in dist/
npm run preview  # serve the build
```

Image paths are case-sensitive on Vercel even though macOS isn't, so match folder and file names exactly.

## License

Code is [MIT](LICENSE). The resume content, photos and the 3D model are my personal work and aren't covered by it. Third-party credits (the Poly Haven HDRI, three.js font and Draco decoder) are in the [LICENSE](LICENSE) file.
