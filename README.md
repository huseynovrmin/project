# Ramin Huseynov — Personal Portfolio

A responsive, three-page personal portfolio for Ramin Huseynov, an EAPP student at ADA University. The visual identity uses a deep black and charcoal canvas, warm white typography, and restrained emerald and forest-green details. Replace the clearly marked personal details and project notes with your own.

## Website structure

```text
portfolio/
├── .gitignore              # Common OS-generated files
├── index.html              # Home
├── about.html              # Ramin's Journey playable profile game
├── projects.html           # Project cards and expandable project notes
├── css/
│   ├── style.css           # Shared design system and responsive navigation
│   ├── about.css           # About page introduction and portrait
│   ├── journey-game.css    # About page platformer styling
│   └── projects.css        # Project gallery layout
├── js/
│   ├── main.js             # Mobile menu, reveal effects, current year
│   ├── projects.js         # Project detail interactions
│   └── journey-game.js     # About page platformer, controls, and unlocks
├── images/
│   ├── mark.svg
│   ├── ramin.jpeg
│   ├── project-placeholder.svg
│   ├── hour-of-code.svg
│   └── robotics.svg
└── README.md
```

## Technologies

- HTML5, CSS3, and vanilla JavaScript
- Responsive layouts, keyboard-accessible navigation, reduced-motion support, and semantic page structure
- A custom vanilla JavaScript platformer on the About page, with four distinct worlds, moving platforms, checkpoints, coins, lives, keyboard/touch controls, and saved profile unlocks
- Local SVG placeholder artwork; Google Fonts are an optional external font enhancement
- No build step, framework, or package installation required

## Personalize the site

1. Replace the email address and GitHub profile links in the HTML files.
2. Update the About page game’s level facts in `js/journey-game.js` when your profile details change.
3. Replace `images/ramin.jpeg` to update the profile photo used on the Home and About pages. Both views use `object-fit: cover` with rounded emerald framing.
4. Add a description, technologies, and links for Logic Gates. Add screenshots under `images/` and point the project card to them.
5. Add accurate Hour of Code and Robotics details, photos, and technologies.
6. Update each page’s title and description if your name or focus changes.

The About page includes “Ramin’s Journey,” a playable platformer. Use the arrow keys or A/D to move, and Up, W, or Space to jump. Press Escape or use the Pause button to pause. On mobile, use the on-screen arrows and Jump button. Collect coins, use checkpoints, avoid hazards, and reach each exit to unlock profile information. The level menu and completed profile data are saved in local storage; sound effects are optional and off by default. A hidden signal in the final world unlocks an extra profile note.

## Run locally

Open `index.html` in a browser. For a local web server, run Python from this folder:

```sh
python -m http.server 8000
```

Then visit `http://localhost:8000`. The site uses relative asset links and works from a GitHub Pages project subpath.

## Deploy with GitHub Pages

1. Create a Git repository and add the portfolio files at its root.
2. Push the repository to GitHub.
3. In the repository, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**, select your branch (usually `main`) and the `/ (root)` folder, then save.
5. Wait for the Pages deployment and open the URL shown in the Pages settings.

No deployment or publication is performed by this project setup.
