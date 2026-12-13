# N328 Final Project — A Changing World, One Bubble at a Time

A three-page GitHub Pages website presenting an interactive JavaScript SVG bubble chart of 142 countries from 1952 to 2007. It follows the **Visualization / Documentation / Video** structure in the supplied N328 example, with an original dataset choice, design, chart code, annotations and prose.

## Project pages

- **`index.html` — Visualization:** interactive SVG scatterplot, animated year slider, measure selector, continent filter, country selector, hover/focus details, reset, descriptive statistics.
- **`documentation.html` — Documentation:** design process, original schematic wireframe, rationale, discoveries, data sources, transformations, limitations and implementation.
- **`video.html` — Video:** reserved for the student's recorded demonstration. A real video is not included; `VIDEO_SCRIPT.md` contains a suggested outline.

## File map

```text
N328-Final-Project/
├── index.html
├── documentation.html
├── video.html
├── styles.css
├── script.js
├── data/
│   └── gapminder.csv
├── assets/
│   ├── original-sketch.svg
│   └── project-demo.mp4      # Add your own narrated video
├── VIDEO_SCRIPT.md
├── README.md
└── .nojekyll
```

## Data

The CSV was generated from the public Plotly Express `px.data.gapminder()` sample dataset, originally based on Gapminder data. It has 1,704 rows, representing 142 countries across 12 years (1952–2007). Included columns: `country`, `continent`, `year`, `lifeExp`, `pop`, `gdpPercap`, `iso_alpha`.

Source and data documentation:
- https://www.gapminder.org/data/
- https://plotly.com/python-api-reference/generated/plotly.express.data.html

## Test locally

Because `d3.csv()` fetches a CSV, open the site through a local web server (not directly as a `file://` URL):

```bash
cd N328-Final-Project
python3 -m http.server 8000
```

Visit `http://localhost:8000/`. A live internet connection is needed to load JavaScript SVG from its CDN and, optionally, the web fonts.

## Publish to GitHub Pages

1. Sign in at GitHub and create a **new public repository**, for example `N328-Final-Project`.
2. Upload **all the contents of this folder** to the **root** of the repository. Don't upload only the ZIP file and don't nest this whole project directory inside another folder unless you configure Pages accordingly.
3. Open the repo's **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, branch `main`, folder `/ (root)`, then **Save**.
4. Once GitHub Pages publishes, open `https://YOUR-USERNAME.github.io/N328-Final-Project/`.
5. Verify the **Visualization**, **Documentation**, and **Video** tabs. Test the year slider, continent filter, country selection, and tooltip.
6. Make your screen-and-voice demo, export `assets/project-demo.mp4`, commit it, and verify it plays in the Video tab.
7. Submit the GitHub Pages URL and/or repository URL as required by your instructor.

## Notes / outstanding human-required action

The website source, data, analysis, design sketch, and three-page structure are included. **A genuine student presentation video cannot be manufactured from the screenshots or example link**. The Video page intentionally describes the pending recording rather than implying one already exists. Likewise, you should replace or supplement the digital concept sketch if your rubric specifically asks for a photograph of a hand-drawn early sketch.

## Technology

HTML, CSS, JavaScript, SVG, and JavaScript SVG v7 (loaded from a public CDN). No API keys or backend required.


## Offline preview
Double-click `index.html`: the data is bundled in `data/gapminder-data.js`, so the graph, gridlines, and country selector work without a web server or internet. Publish both `data/gapminder.csv` and `data/gapminder-data.js` to GitHub.
