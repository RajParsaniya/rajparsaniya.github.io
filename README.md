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
- Web Storage API
- Google Fonts

## Project Structure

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

## Local Installation

This is a static website with no package dependencies or build step. Open `index.html` in a web browser from the repository root.

## Available Scripts

No package scripts, build scripts, test scripts, lint scripts, or GitHub Actions workflows are configured. Use the tic-tac-toe game directly through `index.html`.

## Deployment

The project is deployed with GitHub Pages. The Pages source is the `main` branch and the `/` repository root.

## Production URL

https://rajparsaniya.github.io
