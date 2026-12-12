# Ocean Explorer: Personal Portfolio

**Live site:** https://bochmand.github.io/
**Repository:** https://github.com/BochmanD/BochmanD.github.io

My personal website for SITE 1101 (Individual Project 4). It has two ways to explore it: a classic site (Home, About, Projects) and **Ocean Explorer**, a pixel-art swimming game where you move from the beach to the deep sea and discover my skills, hobbies, timeline and projects along the way.

The classic pages hold everything that matters, so you never need to play the game to read about me. The game is the optional, interactive way to do it.

## Pages

| Page | File | What it is |
|---|---|---|
| Home | `index.html` | Profile photo and a short summary of who I am |
| About | `about.html` | Background, qualifications, activities, languages, hobbies, timeline |
| Projects | `projects.html` | Project 1, Project 2 (Hour of Code) and Project 3 (Robotics), each with a description and screenshots |
| Play Game | `game.html` | The Ocean Explorer game |


## The game

You swim left to right through five zones:

1. **Beach**: start here and meet the sea turtle guide.
2. **Reef**: programming languages shown as fish, with my honest skill levels.
3. **Kelp forest**: my hobbies.
4. **Twilight zone**: my timeline as glowing jellyfish lanterns.
5. **Seabed and deep trench**: three sunken ships, one for each project, then an anglerfish whose lure opens this repository.

At the far right is an island with a chess player. You can challenge a bot (Easy or Normal), and a win earns the **Champion** badge. [Optional: add one sentence about why you chose an ocean theme.]

Along the way there are info spots, treasure chests with ocean fun facts (common, rare and legendary), and collectible badges. Ship 2 has a block puzzle and Ship 3 has a gear-repair puzzle. Both can be skipped.

### Controls

- **A / D** or **Left / Right**: move horizontally
- **W / S** or **Up / Down**: swim up and down
- **E / Enter** (or click/tap): interact with spots, chests and ships
- **B**: open the badge panel; **Esc**: close any panel
- **Relaxed mode** (top navigation): turns off oxygen drain

### Design choices

- No game over. Running out of oxygen returns you gently to your last checkpoint.
- Progress (badges, discoveries, checkpoint, Relaxed mode) is saved in your browser's `localStorage`. You always start on the beach when you reload.
- Every puzzle and the chess game can be skipped, so the game never blocks anything.
- All text comes from `data/content.json`, so the content is separate from the code.

## Tech

- Plain **HTML, CSS and vanilla JavaScript (ES modules)**. No build step, no frameworks.
- The game runs on a `<canvas>` at a fixed internal resolution with integer scaling and a fixed-timestep loop. The pixel art is drawn from palette-based sprite maps.
- Chess rules come from [chess.js](https://github.com/jhlywa/chess.js) (BSD-2-Clause licence in `assets/vendor/CHESS_JS_LICENSE.txt`). The bot is my own minimax search (depth 2). The chess code loads only when you click "Play chess".
- Hosted on **GitHub Pages**, with relative paths throughout.

## Project structure

    index.html, about.html, projects.html, game.html   pages
    css/                                               shared styles
    js/                                                game and site modules
    main.js, world.js, player.js, camera.js            core game loop
    hud.js, oxygen.js, checkpoints.js                  HUD and survival systems
    infospots.js, chests.js, badges.js                 discovery and rewards
    ships.js, projectPanel.js, puzzles/                project ships and puzzles
    chessNpc.js, chess/                                island chess game
    layout.js                                          shared navigation and footer
    data/content.json                                  all portfolio text and data
    assets/                                            photo, project screenshots, vendor code
    docs/PROGRESS.md                                   development log
    AGENTS.md                                          rules I gave the AI coding agent

## Run locally

ES modules need a local server, so opening the file directly may not work. Open the folder in VS Code, install the **Live Server** extension, then right-click `index.html` and choose **Open with Live Server**.

## Editing the content

All text lives in `data/content.json`: profile, about, projects, languages, hobbies, timeline, fun facts and NPC dialogue. Change the text there without touching the code.

My email is not written in plain text anywhere on the site. It is assembled from three parts in JavaScript only when a visitor clicks the contact button, to reduce spam.

## How I built it

This project was built with AI coding agents, as the assignment requires. I wrote the concept, the content and the requirements, and tested and reviewed everything. The AI wrote the code from my prompts.

- **GitHub Copilot** for the first stages
- **OpenAI Codex** (VS Code extension) for most of the later features
- **Claude** for planning, writing prompts, and debugging advice

The full conversations are in the exported chat files submitted with the project. The commit history shows the work step by step. At the end when I tried to make the design better, codex messed up and crashed so I did not commit that one (thankfully) I was able to save the project. I learned that overloading ai can lead to worse results than doing nothing at all. From now on I will use several chats so that context window doesn't get overloaded.

## Credits

- Pixel art: drawn in code for this project
- Chess engine: chess.js (BSD-2-Clause)
- Made by Bochman D. for SITE 1101, Fall 2026
