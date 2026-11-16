# Sushi Dev Tool

A Chrome extension for developers built with React and TypeScript.

## Technologies

- **React** - UI library
- **TypeScript** - Type-safe JavaScript
- **Chrome Extension APIs** - Browser extension framework

## Project Structure

```
sushi-dev-tool/
├── src/
│   ├── components/          # React popup UI components
│   │   ├── FeaturesTab/     # Feature toggle list
│   │   └── SettingsTab/     # Settings inputs (e.g. API key)
│   ├── background/          # Service worker (Rename tab context menu + title storage)
│   │   └── index.ts
│   ├── content/             # Chrome content scripts
│   │   ├── github-comment-handler.ts
│   │   ├── github-stats-handler.ts
│   │   └── tab-rename.ts    # Applies custom tab titles (all pages)
│   ├── constants/           # Static data (feature definitions, repository list)
│   ├── utils/               # Shared utilities (GitHub API, caching, date helpers)
│   ├── App.tsx              # Root popup component
│   └── popup.html           # Extension popup entry point
├── dist/                    # Build output (generated)
├── icons/                   # Extension icons
├── manifest.json            # Chrome extension manifest
└── vite.config.ts           # Build configuration
```

1. Install dependencies:

```bash
npm install
```

2. Build the extension:

```bash
npm run build
```

3. Load the extension in Chrome:
   - Open Chrome and go to `chrome://extensions/`
   - Enable **Developer mode** (toggle in the top-right corner)
   - Click **Load unpacked**
   - Select the `dist/` folder from this project

After loading, the Sushi Dev Tool icon will appear in your Chrome toolbar. Click it to open the popup, where you can toggle features on/off and configure settings.

## Features

Features can be enabled or disabled individually from the **Features** tab in the extension popup.

### GitHub Comment Spelling & Grammar Fix

Adds an AI-powered fix button to every GitHub comment box (pull requests, issues, review comments).

- Click the 🌐 button next to a comment textarea to analyse the text
- A popup appears with the corrected version of your comment
- Accept the suggestion to replace your text, or dismiss it to keep the original
- Requires an OpenAI API key (see [Settings](#settings))

### GitHub Stats Viewer

Injects a **Developer Metrics** panel on any GitHub user profile page, displayed below the contribution graph.

**Metrics shown:**

- **Merged PRs** — number of pull requests merged in the selected period
- **Lines of Code** — total lines added + deleted across all merged PRs

**Filters:**

- Toggle between **Weekly** (current week) and **Monthly** (current month) views

**Repository selector:**

- Choose **All Repositories** or pick specific repos from the dropdown
- Predefined repositories are included by default
- **Add custom repos** — type any repository name in the input field at the top of the dropdown and press Enter or click `+` to add it; custom repos are saved across browser sessions
- Remove custom repos at any time with the `×` button next to each entry

### Rename Tab

Give any Chrome tab a custom title.

- Right-click anywhere in the page and choose **Sushi: Rename tab**, then type a new name
- The name is kept when you reload the page or navigate within it
- Leave the name empty to restore the original title
- The name is forgotten when you close the tab (reopening the page starts with its normal title)

**Limitations:**

- Chrome does not let extensions add items to the tab strip's own right-click menu, so use the page content menu
- Does not work on `chrome://` pages, the Chrome Web Store or the built-in PDF viewer
- Not controlled by the Features toggles; it is always active once the extension is installed

## Settings

Open the **Settings** tab in the extension popup to configure:

- **OpenAI API Key** — required for the GitHub Comment Fix feature. Your key is stored locally in Chrome storage and never sent anywhere other than the OpenAI API.

## Troubleshooting

- **Extension not loading** — make sure you selected the `dist/` folder, not the project root
- **Changes not visible** — after rebuilding, click the refresh icon on the extension card in `chrome://extensions/`
- **Build errors** — delete `node_modules/` and `dist/`, then run `npm install` and `npm run build`
- **Comment Fix not working** — check that your OpenAI API key is saved in the Settings tab

## License

MIT
