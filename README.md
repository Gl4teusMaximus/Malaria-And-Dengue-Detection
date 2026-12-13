# MalaDengue — GitHub Pages Edition

A deploy-ready, static website for an academic Malaria & Dengue Rule-Based Expert System. Includes the teal six-screen design, symptom screening, 40 IF–THEN rules, warning-sign and hydration questions, results and rule explanation page. 

**Important:** This is not a clinical diagnosis, medical advice or validated triage system. It runs entirely in the visitor's browser. Do not enter real patient identifiers or use this to make medical decisions.

## Publish to GitHub Pages (existing repository)

1. Extract the ZIP. **Upload the contents, not the ZIP file**, to the root of your GitHub repository (`Malaria-And-Dengue-Detection`). You can keep your existing `MalaDengue_Website/` Python source folder; the new `index.html` must be at the repository root.
2. In the repository open **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**, **Branch** `main`, **Folder** `/(root)` and click **Save**.
4. The site will publish at `https://gl4teusmaximus.github.io/Malaria-And-Dengue-Detection/` if the owner/repo spelling is unchanged. The URL is illustrative until GitHub Pages reports a successful deployment in Settings → Pages.
5. Future edits to HTML/CSS/JS: commit/push them to `main`; Pages will rebuild automatically.

## Run locally

Open `index.html` in a browser (no Python, Node, Flask or installations required). On VS Code you can also use the Live Server extension, but it isn't required.

## File structure

- `index.html` — site shell, icon library and hero graphic.
- `style.css` — layout/teal theme and mobile responsive CSS.
- `app.js` — UI pages, navigation, example test case, validation, results.
- `rules.js` — browser-side implementation of the 40 academic IF–THEN rules.
- `.nojekyll` — instructs Pages to serve static files without Jekyll.

## Difference from the Python Flask version

**This edition uses JavaScript instead of Python for the inference engine, because GitHub Pages cannot run Python.** For a Python server, use the separate Flask edition and a Python-capable hosting service such as Render. The screening logic mirrors the existing Python prototype's 40 proposed rules and is not independently medically validated.

## Privacy and limitations

- Does not send forms to a server or store form data in localStorage; form data is held only in the current page's memory and cleared on refresh.
- Disease screening needs clinical review and laboratory testing.
- A provisional `Low Risk` output only means no *listed* red flags were reported, not that the patient is safe.
- Seek prompt professional care for suspected malaria or dengue and immediate emergency assessment for serious warning signs.
