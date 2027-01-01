# Raj Parsaniya

This responsive personal portfolio presents Raj Parsaniya's GitHub profile and public repositories in a static browser interface. It provides a searchable repository index, project details, language breakdowns, engineering focus areas, contact actions, and persistent light/dark themes.

## Key Features

- Fetches the GitHub profile, public repositories, and repository language data from the public GitHub REST API.
- Searches repositories by title, name, description, or primary language.
- Sorts repositories by recent updates, name, stars, or forks.
- Shows repository details in an accessible modal with live-project links and language proportions.
- Displays live profile metrics, repository count, Maven Central topic count, stars and forks, and GitHub member year.
- Provides three code-inspector tabs for profile, stack, and repository snippets.
- Includes responsive desktop and mobile navigation, an expandable engineering-craft section, and an animated repository marquee.
- Offers a keyboard-accessible command palette for section navigation, theme switching, email copying, and opening the GitHub profile.
- Persists theme and repository sort preferences and caches GitHub API results for 15 minutes.
- Handles API loading, stale cache, empty search, and error retry states.

## Tech Stack

- HTML5
- CSS3
- Vanilla JavaScript
- GitHub REST API
- Fetch API
- Web Storage API
- Google Fonts

## Folder / Project Structure

```text
.
├── src
│   ├── assets
│   │   ├── icon-light.svg
│   │   └── icon.svg
│   ├── css
│   │   └── style.css
│   └── js
│       ├── config.js
│       ├── script.js
│       └── theme.js
├── .gitignore
├── .prettierrc
├── LICENSE
├── README.md
└── index.html
```

## Local Installation and Setup

From the repository root, start a static HTTP server:

```bash
python3 -m http.server 8000
```

## Deployment

The repository is configured for GitHub Pages legacy branch deployment from the `main` branch and repository root. The GitHub Pages build source is `/`, and no custom domain or build workflow is configured.

## Production URL

https://rajparsaniya.github.io
