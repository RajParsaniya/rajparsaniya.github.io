(function () {
	"use strict";

	const GITHUB_USERNAME = "RajParsaniya";
	const GITHUB_PROFILE_URL = "https://github.com/RajParsaniya";
	const GITHUB_API_BASE_URL = "https://api.github.com";
	const CONTACT_EMAIL = "rajparsaniya55@gmail.com";
	const DEFAULT_LOCATION = "Ahmedabad, Gujarat, India";
	const DEFAULT_NAME = "Raj Parsaniya";
	const DEFAULT_BIO = "Every new day is another chance to change something in your life.";
	const THEME_STORAGE_KEY = "raj_portfolio_theme";
	const SORT_STORAGE_KEY = "raj_portfolio_repo_sort";
	const CACHE_KEY = "github_portfolio_cache_v1_" + GITHUB_USERNAME;
	const CACHE_TTL_MS = 15 * 60 * 1000;
	const FEEDBACK_TIMEOUT_MS = 2000;

	const MARQUEE_ITEMS = ["Web Applications", "TypeScript Apps", "Interactive Games", "Maven Central Libraries", "Open Source", "Live GitHub Pages"];

	const DEFAULT_COVER_COLOR = "#5b78a8";

	const LANGUAGE_COLORS = {
		TypeScript: "#2563EB",
		Java: "#B45309",
		JavaScript: "#D97706",
		CSS: "#4F46E5",
		HTML: "#0F766E",
		Shell: "#475569",
	};

	const FOCUS_AREAS = [
		{
			index: "01.",
			title: "Frontend & Interactive UI",
			description: "Responsive React and TypeScript interfaces designed with clear layout hierarchy, accessible contrast, and smooth client-side state.",
			file: "useResponsiveLayout.ts",
			lang: "TypeScript · React",
			code:
				"export function useRepoFilter(\n" +
				"  repos: GitHubRepo[],\n" +
				"  category: 'all' | 'web' | 'java',\n" +
				"  query: string,\n" +
				") {\n" +
				"  return useMemo(() => {\n" +
				"    const q = query.trim().toLowerCase();\n" +
				"    return repos.filter((repo) => {\n" +
				"      const inCategory =\n" +
				"        category === 'all' ||\n" +
				"        (category === 'java' ? repo.language === 'Java' : repo.language !== 'Java');\n" +
				"      return inCategory && repo.name.toLowerCase().includes(q);\n" +
				"    });\n" +
				"  }, [repos, category, query]);\n" +
				"}",
		},
		{
			index: "02.",
			title: "Browser Game Engineering",
			description:
				"Classic strategy and card games—from Kachufool and Dots & Boxes to Hangman and Tic-Tac-Toe—implemented with deterministic rules and clean state flow.",
			file: "roundState.ts",
			lang: "TypeScript · Game Engine",
			code:
				"const TRUMP_CYCLE = ['spades', 'diamonds', 'clubs', 'hearts'] as const;\n\n" +
				"export function getRoundConfig(roundIndex: number, playerCount: number) {\n" +
				"  const maxHand = Math.floor(52 / playerCount);\n" +
				"  const cardsPerHand =\n" +
				"    roundIndex < maxHand\n" +
				"      ? maxHand - roundIndex\n" +
				"      : roundIndex - maxHand + 2;\n\n" +
				"  return {\n" +
				"    cardsPerHand,\n" +
				"    trumpSuit: TRUMP_CYCLE[roundIndex % TRUMP_CYCLE.length],\n" +
				"  };\n" +
				"}",
		},
		{
			index: "03.",
			title: "Reusable Java Libraries",
			description: "Open-source Spring Boot validation annotations and utility core modules packaged for Maven Central to reduce repetitive boilerplate.",
			file: "ValidIdentifier.java",
			lang: "Java · Spring Boot",
			code:
				"@Documented\n" +
				"@Constraint(validatedBy = IdentifierValidator.class)\n" +
				"@Target({ ElementType.FIELD, ElementType.PARAMETER })\n" +
				"@Retention(RetentionPolicy.RUNTIME)\n" +
				"public @interface ValidIdentifier {\n" +
				'    String message() default "Identifier format is invalid";\n\n' +
				"    Class<?>[] groups() default {};\n\n" +
				"    Class<? extends Payload>[] payload() default {};\n" +
				"}",
		},
	];

	const ICONS = {
		sun: function (cls) {
			return (
				'<svg viewBox="0 0 24 24" class="' +
				cls +
				'" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>'
			);
		},
		moon: function (cls) {
			return '<svg viewBox="0 0 24 24" class="' + cls + '" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
		},
		menu: function () {
			return '<svg viewBox="0 0 24 24" class="icon-md" aria-hidden="true"><path d="M4 12h16M4 6h16M4 18h16"/></svg>';
		},
		close: function () {
			return '<svg viewBox="0 0 24 24" class="icon-md" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
		},
		copy: function (cls) {
			return (
				'<svg viewBox="0 0 24 24" class="' +
				cls +
				'" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>'
			);
		},
		check: function (cls) {
			return '<svg viewBox="0 0 24 24" class="' + cls + '" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
		},
		arrowUpRight: function (cls) {
			return '<svg viewBox="0 0 24 24" class="' + cls + '" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10"/></svg>';
		},
		chevronDown: function (cls) {
			return '<svg viewBox="0 0 24 24" class="' + cls + '" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
		},
	};

	const state = {
		user: null,
		repos: [],
		repoConfig: readRepoConfig(),
		loading: true,
		error: null,
		darkMode: document.documentElement.classList.contains("dark"),
		menuOpen: false,
		activeTab: "profile.ts",
		sortBy: readSortPreference(),
		query: "",
		openAccordion: null,
		selectedRepo: null,
		paletteOpen: false,
		paletteQuery: "",
		paletteIndex: 0,
		prevBodyOverflow: "",
		copyCodeTimer: null,
		copyEmailTimer: null,
		coverRippleTimer: null,
		langAbort: null,
		portfolioAbort: null,
		lastModalTrigger: null,
		lastPaletteTrigger: null,
	};

	function safeExternalUrl(url) {
		if (!url || typeof url !== "string") {
			return "";
		}
		try {
			const parsed = new URL(url);
			return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.href : "";
		} catch (e) {
			return "";
		}
	}

	function escapeHtml(value) {
		return String(value === null || value === undefined ? "" : value)
			.replace(/&/g, "&amp;")
			.replace(/</g, "&lt;")
			.replace(/>/g, "&gt;")
			.replace(/"/g, "&quot;")
			.replace(/'/g, "&#39;");
	}

	function expandHex(hex) {
		const clean = hex.trim();
		if (clean.length === 4) {
			return "#" + clean[1] + clean[1] + clean[2] + clean[2] + clean[3] + clean[3];
		}
		return clean;
	}

	function normalizeLiveUrl(raw) {
		if (!raw || typeof raw !== "string") {
			return "";
		}
		const trimmed = raw.trim();
		if (!trimmed) {
			return "";
		}
		const candidate = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) ? trimmed : "https://" + trimmed;
		return safeExternalUrl(candidate);
	}

	function sanitizeRepoConfigEntry(raw) {
		if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
			return null;
		}
		const entry = {};
		if (typeof raw.title === "string" && raw.title.trim()) {
			entry.title = raw.title.trim();
		}
		if (typeof raw.description === "string" && raw.description.trim()) {
			entry.description = raw.description.trim();
		}
		if (typeof raw.display === "boolean") {
			entry.display = raw.display;
		}
		if (typeof raw.color === "string" && /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(raw.color.trim())) {
			entry.color = expandHex(raw.color);
		}
		if (typeof raw.live === "string") {
			const liveUrl = normalizeLiveUrl(raw.live);
			if (liveUrl) {
				entry.live = liveUrl;
			}
		}
		return Object.keys(entry).length ? entry : null;
	}

	function readRepoConfig() {
		const raw = window.REPO_CONFIG;
		if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
			return {};
		}
		const parsed = {};
		Object.keys(raw).forEach(function (repoName) {
			const entry = sanitizeRepoConfigEntry(raw[repoName]);
			if (entry) {
				parsed[repoName] = entry;
			}
		});
		return parsed;
	}

	function getRepoConfig(name) {
		return Object.prototype.hasOwnProperty.call(state.repoConfig, name) ? state.repoConfig[name] : null;
	}

	function isRepoDisplayed(name) {
		const config = getRepoConfig(name);
		return !config || config.display !== false;
	}

	function getRepoCoverColor(name) {
		const config = getRepoConfig(name);
		return config && config.color ? config.color : DEFAULT_COVER_COLOR;
	}

	function getRepoDescription(repo, fallback) {
		const config = getRepoConfig(repo.name);
		if (config && config.description) {
			return config.description;
		}
		return repo.description || fallback;
	}

	function getRepoLiveUrl(repo) {
		const config = getRepoConfig(repo.name);
		if (config && config.live) {
			return config.live;
		}
		return safeExternalUrl(repo.homepage);
	}

	function hexToRgb(hex) {
		const clean = expandHex(String(hex || "")).replace("#", "");
		if (clean.length !== 6) {
			return "91, 120, 168";
		}
		const r = parseInt(clean.slice(0, 2), 16);
		const g = parseInt(clean.slice(2, 4), 16);
		const b = parseInt(clean.slice(4, 6), 16);
		if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) {
			return "91, 120, 168";
		}
		return r + ", " + g + ", " + b;
	}

	function formatRepoTitle(name) {
		const config = getRepoConfig(name);
		if (config && config.title) {
			return config.title;
		}
		return String(name || "")
			.split("-")
			.map(function (part) {
				return part ? part.charAt(0).toUpperCase() + part.slice(1) : "";
			})
			.join(" ");
	}

	function getLanguageColor(lang) {
		return Object.prototype.hasOwnProperty.call(LANGUAGE_COLORS, lang) ? LANGUAGE_COLORS[lang] : "#64748B";
	}

	function formatShortDate(iso) {
		const d = new Date(iso);
		if (Number.isNaN(d.getTime())) {
			return "—";
		}
		return new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric" }).format(d);
	}

	function formatFullDate(iso) {
		const d = new Date(iso);
		if (Number.isNaN(d.getTime())) {
			return "—";
		}
		return new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" }).format(d);
	}

	function getYear(iso, fallback) {
		if (!iso) {
			return fallback || "2020";
		}
		const d = new Date(iso);
		return Number.isNaN(d.getTime()) ? fallback || "2020" : String(d.getFullYear());
	}

	function sortRepos(list, sortBy) {
		return list.slice().sort(function (a, b) {
			if (sortBy === "name") {
				return String(a.name || "").localeCompare(String(b.name || ""));
			}
			if (sortBy === "stars") {
				const starsDiff = (b.stargazers_count || 0) - (a.stargazers_count || 0);
				if (starsDiff !== 0) {
					return starsDiff;
				}
				return (b.forks_count || 0) - (a.forks_count || 0);
			}
			return (new Date(b.pushed_at).getTime() || 0) - (new Date(a.pushed_at).getTime() || 0);
		});
	}

	function readSortPreference() {
		try {
			const saved = localStorage.getItem(SORT_STORAGE_KEY);
			if (saved === "name" || saved === "stars" || saved === "updated") {
				return saved;
			}
		} catch (e) {}
		return "updated";
	}

	function saveSortPreference(sortBy) {
		try {
			localStorage.setItem(SORT_STORAGE_KEY, sortBy);
		} catch (e) {}
	}

	function readCache(allowStale) {
		try {
			const raw = localStorage.getItem(CACHE_KEY);
			if (!raw) {
				return null;
			}
			const parsed = JSON.parse(raw);
			if (!parsed || !parsed.user || !Array.isArray(parsed.repos)) {
				return null;
			}
			const isFresh = Date.now() - parsed.timestamp < CACHE_TTL_MS;
			if (!isFresh && !allowStale) {
				return null;
			}
			return { user: parsed.user, repos: parsed.repos };
		} catch (e) {
			return null;
		}
	}

	function writeCache(user, repos) {
		try {
			localStorage.setItem(CACHE_KEY, JSON.stringify({ timestamp: Date.now(), user: user, repos: repos }));
		} catch (e) {}
	}

	function copyText(text) {
		if (navigator.clipboard && navigator.clipboard.writeText) {
			return navigator.clipboard.writeText(text);
		}
		return new Promise(function (resolve, reject) {
			try {
				const area = document.createElement("textarea");
				area.value = text;
				area.style.position = "fixed";
				area.style.opacity = "0";
				document.body.appendChild(area);
				area.select();
				document.execCommand("copy");
				document.body.removeChild(area);
				resolve();
			} catch (err) {
				reject(err);
			}
		});
	}

	function getCodeSnippets() {
		const user = state.user;
		const repos = state.repos.filter(function (repo) {
			return isRepoDisplayed(repo.name);
		});
		const locationText = (user && user.location) || DEFAULT_LOCATION;
		const memberSince = getYear(user && user.created_at, "2020");
		const liveDemos = repos.filter(function (r) {
			return Boolean(getRepoLiveUrl(r));
		}).length;
		const langSet = [];
		repos.forEach(function (r) {
			if (r.language && langSet.indexOf(r.language) === -1) {
				langSet.push(r.language);
			}
		});
		const languages = langSet.length ? langSet : ["TypeScript", "Java", "CSS", "HTML"];
		const sorted = sortRepos(repos, "updated");
		const repoNames = sorted.map(function (r) {
			return "  '" + r.name + "',";
		});

		return {
			"profile.ts":
				"export const developer = {\n" +
				"  name: '" +
				((user && user.name) || DEFAULT_NAME) +
				"',\n" +
				"  handle: '@" +
				((user && user.login) || GITHUB_USERNAME) +
				"',\n" +
				"  location: '" +
				locationText +
				"',\n" +
				"  memberSince: " +
				memberSince +
				",\n" +
				"  publicRepos: " +
				(user && typeof user.public_repos === "number" ? user.public_repos : repos.length) +
				",\n" +
				"  liveDemos: " +
				liveDemos +
				",\n" +
				"} as const;",
			"stack.json":
				"{\n" +
				'  "languages": ' +
				JSON.stringify(languages, null, 2).replace(/\n/g, "\n  ") +
				",\n" +
				'  "focus": [\n' +
				'    "React & TypeScript Interfaces",\n' +
				'    "Browser Strategy & Card Games",\n' +
				'    "Spring Boot & Maven Central"\n' +
				"  ]\n" +
				"}",
			"repos.ts": "export const repositories = [\n" + (repoNames.length ? repoNames.join("\n") : "  // Loading repositories...") + "\n] as const;",
		};
	}

	function renderCodeBlock(container, code) {
		const lines = code.split("\n");
		container.innerHTML = lines
			.map(function (line, idx) {
				return '<div class="code-line"><span class="code-ln">' + (idx + 1) + "</span><code>" + escapeHtml(line) + "</code></div>";
			})
			.join("");
	}

	function updateFavicon() {
		const favicon = document.getElementById("site-favicon");
		if (favicon) {
			favicon.setAttribute("href", state.darkMode ? "src/assets/icon.svg" : "src/assets/icon-light.svg");
		}
	}

	function renderThemeButtons() {
		const label = state.darkMode ? "Switch to light mode" : "Switch to dark mode";
		const buttons = document.querySelectorAll("[data-theme-toggle]");
		buttons.forEach(function (btn) {
			const isMobile = btn.classList.contains("mobile-icon-btn");
			btn.setAttribute("aria-label", label);
			btn.setAttribute("aria-pressed", String(state.darkMode));
			btn.innerHTML = state.darkMode
				? ICONS.sun(isMobile ? "icon-theme-mobile" : "icon-theme-desktop")
				: ICONS.moon(isMobile ? "icon-theme-mobile" : "icon-theme-desktop");
		});
		updateFavicon();
	}

	function toggleTheme() {
		state.darkMode = !state.darkMode;
		document.documentElement.classList.toggle("dark", state.darkMode);
		try {
			localStorage.setItem(THEME_STORAGE_KEY, state.darkMode ? "dark" : "light");
		} catch (e) {}
		renderThemeButtons();
		if (state.paletteOpen) {
			renderPalette();
		}
	}

	function setMenuOpen(open) {
		state.menuOpen = open;
		const toggle = document.getElementById("mobile-menu-toggle");
		const drawer = document.getElementById("mobile-drawer");
		toggle.setAttribute("aria-expanded", String(open));
		toggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
		toggle.innerHTML = open ? ICONS.close() : ICONS.menu();
		drawer.classList.toggle("is-open", open);
		drawer.setAttribute("aria-hidden", String(!open));
		drawer.inert = !open;
	}

	function renderMarquee() {
		const track = document.getElementById("marquee-track");
		const items = MARQUEE_ITEMS.concat(MARQUEE_ITEMS, MARQUEE_ITEMS, MARQUEE_ITEMS);
		track.innerHTML = items
			.map(function (item) {
				return '<span class="marquee-item"><span>' + escapeHtml(item) + '</span><span class="dot-sep">·</span></span>';
			})
			.join("");
	}

	function renderHeroAndProfile() {
		const user = state.user;
		const repos = state.repos;
		const githubUrl = safeExternalUrl(user && user.html_url) || GITHUB_PROFILE_URL;
		const locationText = (user && user.location) || DEFAULT_LOCATION;
		const bioText = (user && user.bio) || DEFAULT_BIO;
		const nameText = (user && user.name) || DEFAULT_NAME;
		const memberSince = getYear(user && user.created_at, "2020");

		document.querySelectorAll("[data-github-link]").forEach(function (link) {
			link.setAttribute("href", githubUrl);
		});

		document.getElementById("hero-bio-text").textContent = bioText;

		const hasData = !(state.loading && repos.length === 0);
		const liveDemos = repos.filter(function (r) {
			return Boolean(getRepoLiveUrl(r));
		}).length;
		const mavenCount = repos.filter(function (r) {
			return Array.isArray(r.topics) && r.topics.indexOf("maven-central") !== -1;
		}).length;
		const totalImpact = repos.reduce(function (sum, r) {
			return sum + (r.stargazers_count || 0) + (r.forks_count || 0);
		}, 0);

		document.getElementById("metric-repos").textContent = hasData
			? String(user && typeof user.public_repos === "number" ? user.public_repos : repos.length)
			: "—";
		document.getElementById("metric-demos").textContent = hasData ? String(liveDemos) : "—";
		document.getElementById("metric-maven").textContent = hasData ? String(mavenCount) : "—";
		document.getElementById("metric-since").textContent = memberSince;
		document.getElementById("metric-impact").textContent = totalImpact > 0 ? totalImpact + " stars & forks" : "Continuous open source";

		renderInspector();

		document.getElementById("about-name").textContent = nameText;
		document.getElementById("about-location").textContent = locationText;

		const avatarWrap = document.getElementById("avatar-wrap");
		const avatarUrl = safeExternalUrl(user && user.avatar_url);
		if (avatarUrl) {
			const existingImg = avatarWrap.querySelector("img");
			if (existingImg && existingImg.getAttribute("src") === avatarUrl) {
				existingImg.alt = nameText + " GitHub avatar";
			} else {
				avatarWrap.innerHTML = "";
				const img = document.createElement("img");
				img.src = avatarUrl;
				img.alt = nameText + " GitHub avatar";
				img.referrerPolicy = "no-referrer";
				img.addEventListener("error", function () {
					avatarWrap.innerHTML = '<div class="avatar-fallback">RP</div>';
				});
				avatarWrap.appendChild(img);
			}
		} else {
			avatarWrap.innerHTML = '<div class="avatar-fallback">RP</div>';
		}

		renderPrimaryLanguages();
	}

	function renderInspector() {
		const snippets = getCodeSnippets();
		document.querySelectorAll("[data-inspector-tab]").forEach(function (tab) {
			const active = tab.getAttribute("data-inspector-tab") === state.activeTab;
			tab.classList.toggle("is-active", active);
			tab.setAttribute("aria-selected", String(active));
		});
		renderCodeBlock(document.getElementById("inspector-code"), snippets[state.activeTab] || "");
	}

	function buildLanguageBarHtml(items, minWidth, includeTitle) {
		return items
			.map(function (item) {
				const titleAttr = includeTitle ? ' title="' + escapeHtml(item.language + ": " + item.count) + '"' : "";
				return '<div style="width:' + Math.max(item.percentage, minWidth) + "%;background:" + item.color + '"' + titleAttr + "></div>";
			})
			.join("");
	}

	function buildLanguageLegendHtml(items) {
		return items
			.map(function (item) {
				return (
					'<span class="legend-item"><span class="legend-swatch" style="background:' +
					item.color +
					'" aria-hidden="true"></span><span>' +
					escapeHtml(item.language) +
					'</span><span class="legend-pct">' +
					item.percentage +
					"%</span></span>"
				);
			})
			.join("");
	}

	function showCopyFeedback(timerKey, iconId, labelId, iconClass, tempLabel, defaultLabel) {
		document.getElementById(iconId).innerHTML = ICONS.check(iconClass);
		document.getElementById(labelId).textContent = tempLabel;
		if (state[timerKey]) {
			window.clearTimeout(state[timerKey]);
		}
		state[timerKey] = window.setTimeout(function () {
			document.getElementById(iconId).innerHTML = ICONS.copy(iconClass);
			document.getElementById(labelId).textContent = defaultLabel;
			state[timerKey] = null;
		}, FEEDBACK_TIMEOUT_MS);
	}

	function renderPrimaryLanguages() {
		const block = document.getElementById("languages-block");
		if (!state.repos.length) {
			block.hidden = true;
			return;
		}
		const counts = {};
		state.repos.forEach(function (repo) {
			const lang = repo.language || "Other";
			counts[lang] = (counts[lang] || 0) + 1;
		});
		const total = state.repos.length;
		const items = Object.keys(counts)
			.map(function (lang) {
				return {
					language: lang,
					count: counts[lang],
					percentage: Math.round((counts[lang] / total) * 100),
					color: getLanguageColor(lang),
				};
			})
			.sort(function (a, b) {
				return b.count - a.count;
			});

		block.hidden = false;
		document.getElementById("languages-total").textContent = total + " repositories";
		document.getElementById("languages-bar").innerHTML = buildLanguageBarHtml(items, 4, true);
		document.getElementById("languages-legend").innerHTML = buildLanguageLegendHtml(items);
	}

	function renderRepos() {
		const errorEl = document.getElementById("repos-error");
		const loadingEl = document.getElementById("repos-loading");
		const emptyEl = document.getElementById("repos-empty");
		const listEl = document.getElementById("repos-list");

		if (state.error) {
			errorEl.hidden = false;
			document.getElementById("repos-error-text").textContent = state.error;
		} else {
			errorEl.hidden = true;
		}

		const visibleRepos = state.repos.filter(function (repo) {
			return isRepoDisplayed(repo.name);
		});
		loadingEl.hidden = !(state.loading && visibleRepos.length === 0);

		const q = state.query.trim().toLowerCase();
		const matched = visibleRepos.filter(function (repo) {
			if (!q) {
				return true;
			}
			const title = formatRepoTitle(repo.name).toLowerCase();
			const name = (repo.name || "").toLowerCase();
			const desc = getRepoDescription(repo, "").toLowerCase();
			const lang = (repo.language || "").toLowerCase();
			return title.indexOf(q) !== -1 || name.indexOf(q) !== -1 || desc.indexOf(q) !== -1 || lang.indexOf(q) !== -1;
		});
		const sorted = sortRepos(matched, state.sortBy);

		emptyEl.hidden = !(!state.loading && !state.error && sorted.length === 0);

		listEl.innerHTML = sorted
			.map(function (repo) {
				const liveUrl = getRepoLiveUrl(repo);
				const liveHtml = liveUrl
					? '<a href="' +
						escapeHtml(liveUrl) +
						'" target="_blank" rel="noopener noreferrer" class="repo-live-link"><span>Live</span>' +
						ICONS.arrowUpRight("icon-xs") +
						"</a>"
					: "";
				return (
					'<div class="repo-row">' +
					"<div>" +
					'<button type="button" class="repo-title-btn" data-open-repo="' +
					escapeHtml(repo.name) +
					'">' +
					escapeHtml(formatRepoTitle(repo.name)) +
					"</button>" +
					'<p class="repo-meta">' +
					escapeHtml(repo.language || "Mixed") +
					'<span class="dot-sep" aria-hidden="true">·</span>' +
					escapeHtml(formatShortDate(repo.pushed_at)) +
					"</p>" +
					"</div>" +
					'<p class="repo-desc">' +
					escapeHtml(getRepoDescription(repo, "Open-source repository on GitHub.")) +
					"</p>" +
					'<div class="repo-right">' +
					'<span class="repo-stats">' +
					(repo.stargazers_count || 0) +
					" stars · " +
					(repo.forks_count || 0) +
					" forks</span>" +
					'<div class="repo-links">' +
					liveHtml +
					'<button type="button" class="repo-details-btn" data-open-repo="' +
					escapeHtml(repo.name) +
					'">Details</button></div>' +
					"</div>" +
					"</div>"
				);
			})
			.join("");
	}

	function renderAccordion() {
		const container = document.getElementById("craft-accordion");
		container.innerHTML = FOCUS_AREAS.map(function (area) {
			const panelId = "craft-panel-" + area.index.replace(".", "");
			return (
				'<div class="accordion-card" data-accordion-card="' +
				escapeHtml(area.index) +
				'">' +
				'<button type="button" class="accordion-trigger" aria-expanded="false" aria-controls="' +
				panelId +
				'" data-accordion-toggle="' +
				escapeHtml(area.index) +
				'">' +
				'<div class="accordion-trigger-left">' +
				'<span class="accordion-index">' +
				escapeHtml(area.index) +
				"</span>" +
				"<div>" +
				'<h3 class="accordion-title">' +
				escapeHtml(area.title) +
				"</h3>" +
				'<p class="accordion-desc">' +
				escapeHtml(area.description) +
				"</p>" +
				"</div>" +
				"</div>" +
				ICONS.chevronDown("icon-md accordion-chevron") +
				"</button>" +
				'<div id="' +
				panelId +
				'" role="region" aria-label="' +
				escapeHtml(area.title) +
				' code example" aria-hidden="true" inert class="accordion-panel" data-accordion-panel="' +
				escapeHtml(area.index) +
				'">' +
				'<div class="accordion-clip">' +
				'<div class="snippet-box">' +
				'<div class="snippet-header"><span class="snippet-file">' +
				escapeHtml(area.file) +
				'</span><span class="snippet-lang">' +
				escapeHtml(area.lang) +
				"</span></div>" +
				'<pre class="snippet-code" data-snippet-code="' +
				escapeHtml(area.index) +
				'"></pre>' +
				"</div>" +
				"</div>" +
				"</div>" +
				"</div>"
			);
		}).join("");

		FOCUS_AREAS.forEach(function (area) {
			const pre = container.querySelector('[data-snippet-code="' + area.index + '"]');
			if (pre) {
				renderCodeBlock(pre, area.code);
			}
		});
		updateAccordionState();
	}

	function updateAccordionState() {
		FOCUS_AREAS.forEach(function (area) {
			const isOpen = state.openAccordion === area.index;
			const card = document.querySelector('[data-accordion-card="' + area.index + '"]');
			const trigger = document.querySelector('[data-accordion-toggle="' + area.index + '"]');
			const panel = document.querySelector('[data-accordion-panel="' + area.index + '"]');
			if (card) {
				card.classList.toggle("is-open", isOpen);
			}
			if (trigger) {
				trigger.setAttribute("aria-expanded", String(isOpen));
			}
			if (panel) {
				panel.classList.toggle("is-open", isOpen);
				panel.setAttribute("aria-hidden", String(!isOpen));
				panel.inert = !isOpen;
			}
		});
	}

	function renderCoverGrid() {
		const tray = document.getElementById("cover-tray");
		if (!tray) {
			return;
		}
		const parts = [];
		for (let i = 0; i < 9; i += 1) {
			const row = Math.floor(i / 3);
			const col = i % 3;
			const isCenter = row === 1 && col === 1;
			const delay = ((row + col) * 0.38).toFixed(2);
			parts.push(
				'<div class="cover-stack' +
					(isCenter ? " is-center" : "") +
					'" data-row="' +
					row +
					'" data-col="' +
					col +
					'" style="--float-delay:-' +
					delay +
					's">' +
					'<span class="cover-pane" data-layer="0"></span>' +
					'<span class="cover-pane" data-layer="1"></span>' +
					'<span class="cover-pane" data-layer="2"></span>' +
					"</div>"
			);
		}
		tray.innerHTML = parts.join("");
	}

	function resetCoverTilt() {
		const cover = document.getElementById("modal-cover");
		if (!cover) {
			return;
		}
		cover.classList.remove("is-tilting");
		cover.style.setProperty("--tilt-x", "0deg");
		cover.style.setProperty("--tilt-y", "0deg");
		cover.style.setProperty("--mx", "50%");
		cover.style.setProperty("--my", "44%");
	}

	function triggerCoverRipple(originRow, originCol) {
		const tray = document.getElementById("cover-tray");
		if (!tray) {
			return;
		}
		if (state.coverRippleTimer) {
			window.clearTimeout(state.coverRippleTimer);
		}
		const stacks = tray.querySelectorAll(".cover-stack");
		stacks.forEach(function (stack) {
			stack.classList.remove("is-ripple");
			void stack.offsetWidth;
			const row = Number(stack.getAttribute("data-row"));
			const col = Number(stack.getAttribute("data-col"));
			const distance = Math.abs(row - originRow) + Math.abs(col - originCol);
			stack.style.setProperty("--ripple-delay", distance * 75 + "ms");
			stack.classList.add("is-ripple");
		});
		state.coverRippleTimer = window.setTimeout(function () {
			stacks.forEach(function (stack) {
				stack.classList.remove("is-ripple");
			});
			state.coverRippleTimer = null;
		}, 1050);
	}

	function applyModalRepoDetails(repo) {
		const title = formatRepoTitle(repo.name);
		const cover = document.getElementById("modal-cover");
		const accent = getRepoCoverColor(repo.name);
		cover.style.setProperty("--cover-accent", accent);
		cover.style.setProperty("--cover-rgb", hexToRgb(accent));
		cover.setAttribute("aria-label", title + " interactive repository cover");

		document.getElementById("project-modal-title").textContent = title;
		document.getElementById("modal-description").textContent = getRepoDescription(repo, "Open-source repository hosted on GitHub.");
		document.getElementById("modal-meta").textContent =
			(repo.language || "Mixed") +
			" · Updated " +
			formatFullDate(repo.pushed_at) +
			" · " +
			(repo.stargazers_count || 0) +
			" stars · " +
			(repo.forks_count || 0) +
			" forks";

		const liveLink = document.getElementById("modal-live-link");
		const liveUrl = getRepoLiveUrl(repo);
		if (liveUrl) {
			liveLink.hidden = false;
			liveLink.href = liveUrl;
		} else {
			liveLink.hidden = true;
			liveLink.removeAttribute("href");
		}

		document.getElementById("modal-github-link").href = safeExternalUrl(repo.html_url) || GITHUB_PROFILE_URL;
	}

	function openProjectModal(repo) {
		state.selectedRepo = repo;
		state.lastModalTrigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
		const modal = document.getElementById("project-modal");
		resetCoverTilt();
		applyModalRepoDetails(repo);

		state.prevBodyOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		modal.hidden = false;
		document.getElementById("project-modal-close").focus();

		loadRepoLanguages(repo);
	}

	function closeProjectModal() {
		if (!state.selectedRepo) {
			return;
		}
		state.selectedRepo = null;
		if (state.langAbort) {
			state.langAbort.abort();
			state.langAbort = null;
		}
		if (state.coverRippleTimer) {
			window.clearTimeout(state.coverRippleTimer);
			state.coverRippleTimer = null;
		}
		document.querySelectorAll("#cover-tray .cover-stack.is-ripple").forEach(function (stack) {
			stack.classList.remove("is-ripple");
		});
		document.getElementById("project-modal").hidden = true;
		document.body.style.overflow = state.prevBodyOverflow;
		if (state.lastModalTrigger && document.contains(state.lastModalTrigger)) {
			state.lastModalTrigger.focus();
		}
		state.lastModalTrigger = null;
	}

	function loadRepoLanguages(repo) {
		if (state.langAbort) {
			state.langAbort.abort();
		}
		const controller = new AbortController();
		state.langAbort = controller;
		const loadingEl = document.getElementById("modal-langs-loading");
		const bodyEl = document.getElementById("modal-langs-body");
		loadingEl.hidden = false;
		bodyEl.innerHTML = "";

		fetch(GITHUB_API_BASE_URL + "/repos/" + GITHUB_USERNAME + "/" + encodeURIComponent(repo.name) + "/languages", {
			headers: { Accept: "application/vnd.github+json" },
			signal: controller.signal,
		})
			.then(function (res) {
				if (!res.ok) {
					throw new Error("HTTP " + res.status);
				}
				return res.json();
			})
			.then(function (raw) {
				if (controller.signal.aborted) {
					return;
				}
				const safeRaw = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
				const entries = Object.entries(safeRaw);
				const total = entries.reduce(function (sum, pair) {
					return sum + Math.max(0, Number(pair[1]) || 0);
				}, 0);
				if (!total) {
					bodyEl.innerHTML = '<p class="modal-langs-fallback">Primary language: ' + escapeHtml(repo.language || "Not specified") + "</p>";
					return;
				}
				const items = entries
					.map(function (pair) {
						const bytes = Math.max(0, Number(pair[1]) || 0);
						return {
							language: pair[0],
							bytes: bytes,
							percentage: Math.round((bytes / total) * 1000) / 10,
							color: getLanguageColor(pair[0]),
						};
					})
					.sort(function (a, b) {
						return b.bytes - a.bytes;
					});

				bodyEl.innerHTML =
					'<div class="languages-bar">' +
					buildLanguageBarHtml(items, 2, false) +
					"</div>" +
					'<div class="languages-legend">' +
					buildLanguageLegendHtml(items) +
					"</div>";
			})
			.catch(function (err) {
				if (err && err.name === "AbortError") {
					return;
				}
				bodyEl.innerHTML = '<p class="modal-langs-fallback">Primary language: ' + escapeHtml(repo.language || "Not specified") + "</p>";
			})
			.finally(function () {
				if (!controller.signal.aborted) {
					loadingEl.hidden = true;
				}
			});
	}

	function getPaletteActions() {
		return [
			{
				id: "nav-repos",
				group: "Navigate",
				label: "Jump to All Repositories",
				hint: "#repositories",
				icon: "link",
				run: function () {
					document.getElementById("repositories").scrollIntoView({ behavior: "smooth" });
					closePalette();
				},
			},
			{
				id: "nav-about",
				group: "Navigate",
				label: "Jump to Craft & About",
				hint: "#about",
				icon: "link",
				run: function () {
					document.getElementById("about").scrollIntoView({ behavior: "smooth" });
					closePalette();
				},
			},
			{
				id: "nav-contact",
				group: "Navigate",
				label: "Jump to Contact",
				hint: "#contact",
				icon: "link",
				run: function () {
					document.getElementById("contact").scrollIntoView({ behavior: "smooth" });
					closePalette();
				},
			},
			{
				id: "action-theme",
				group: "Actions",
				label: state.darkMode ? "Switch to Light Mode" : "Switch to Dark Mode",
				hint: "Theme",
				icon: "theme",
				run: function () {
					toggleTheme();
					closePalette();
				},
			},
			{
				id: "action-email",
				group: "Actions",
				label: "Copy Email Address",
				hint: CONTACT_EMAIL,
				icon: "copy",
				run: function () {
					copyText(CONTACT_EMAIL).catch(function () {});
					closePalette();
				},
			},
			{
				id: "action-github",
				group: "Actions",
				label: "Open GitHub Profile",
				hint: "github.com/RajParsaniya",
				icon: "link",
				run: function () {
					window.open(GITHUB_PROFILE_URL, "_blank", "noopener,noreferrer");
					closePalette();
				},
			},
		];
	}

	function getFilteredPaletteActions() {
		const q = state.paletteQuery.trim().toLowerCase();
		const actions = getPaletteActions();
		if (!q) {
			return actions;
		}
		return actions.filter(function (item) {
			return (
				item.label.toLowerCase().indexOf(q) !== -1 || item.group.toLowerCase().indexOf(q) !== -1 || (item.hint || "").toLowerCase().indexOf(q) !== -1
			);
		});
	}

	function renderPalette() {
		const listEl = document.getElementById("palette-list");
		const filtered = getFilteredPaletteActions();
		if (!filtered.length) {
			listEl.innerHTML = '<div class="palette-empty">No matching commands found.</div>';
			return;
		}
		if (state.paletteIndex >= filtered.length) {
			state.paletteIndex = 0;
		}
		listEl.innerHTML = filtered
			.map(function (item, idx) {
				const iconHtml =
					item.icon === "link"
						? ICONS.arrowUpRight("icon-sm")
						: item.icon === "copy"
							? ICONS.copy("icon-sm")
							: state.darkMode
								? ICONS.sun("icon-sm")
								: ICONS.moon("icon-sm");
				return (
					'<button type="button" class="palette-item' +
					(idx === state.paletteIndex ? " is-selected" : "") +
					'" data-palette-idx="' +
					idx +
					'">' +
					'<span class="palette-item-left">' +
					iconHtml +
					'<span class="palette-item-label">' +
					escapeHtml(item.label) +
					"</span></span>" +
					'<span class="palette-item-hint">' +
					escapeHtml(item.hint || item.group) +
					"</span>" +
					"</button>"
				);
			})
			.join("");
	}

	function openPalette() {
		state.paletteOpen = true;
		state.lastPaletteTrigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
		state.paletteQuery = "";
		state.paletteIndex = 0;
		const input = document.getElementById("palette-input");
		input.value = "";
		document.getElementById("command-palette").hidden = false;
		renderPalette();
		window.setTimeout(function () {
			if (state.paletteOpen) {
				input.focus();
			}
		}, 20);
	}

	function closePalette(restoreFocus) {
		state.paletteOpen = false;
		document.getElementById("command-palette").hidden = true;
		if (restoreFocus && state.lastPaletteTrigger && document.contains(state.lastPaletteTrigger)) {
			state.lastPaletteTrigger.focus();
		}
		state.lastPaletteTrigger = null;
	}

	function updatePaletteSelection() {
		const buttons = document.querySelectorAll("#palette-list .palette-item");
		buttons.forEach(function (btn, idx) {
			const selected = idx === state.paletteIndex;
			btn.classList.toggle("is-selected", selected);
			if (selected && typeof btn.scrollIntoView === "function") {
				btn.scrollIntoView({ block: "nearest" });
			}
		});
	}

	function loadPortfolio(forceRefresh) {
		if (state.portfolioAbort) {
			state.portfolioAbort.abort();
		}
		const controller = new AbortController();
		state.portfolioAbort = controller;
		state.loading = true;
		state.error = null;
		renderRepos();

		if (!forceRefresh) {
			const cached = readCache(false);
			if (cached) {
				state.user = cached.user;
				state.repos = cached.repos;
				state.loading = false;
				renderHeroAndProfile();
				renderRepos();
				return Promise.resolve(true);
			}
		}

		const headers = { Accept: "application/vnd.github+json" };
		return Promise.all([
			fetch(GITHUB_API_BASE_URL + "/users/" + GITHUB_USERNAME, { headers: headers, signal: controller.signal }),
			fetch(GITHUB_API_BASE_URL + "/users/" + GITHUB_USERNAME + "/repos?per_page=100&sort=updated", {
				headers: headers,
				signal: controller.signal,
			}),
		])
			.then(function (responses) {
				const userRes = responses[0];
				const reposRes = responses[1];
				if (!userRes.ok || !reposRes.ok) {
					const status = !userRes.ok ? userRes.status : reposRes.status;
					if (status === 403) {
						const stale = readCache(true);
						if (stale) {
							return stale;
						}
						throw new Error("GitHub API rate limit reached. Please try again shortly.");
					}
					throw new Error("Unable to load GitHub profile (HTTP " + status + ").");
				}
				return Promise.all([userRes.json(), reposRes.json()]).then(function (data) {
					if (controller.signal.aborted) {
						return null;
					}
					const ownRepos = (Array.isArray(data[1]) ? data[1] : []).filter(function (r) {
						return r && !r.fork;
					});
					writeCache(data[0], ownRepos);
					return { user: data[0], repos: ownRepos };
				});
			})
			.then(function (result) {
				if (controller.signal.aborted || !result) {
					return false;
				}
				state.user = result.user;
				state.repos = result.repos;
				state.loading = false;
				renderHeroAndProfile();
				renderRepos();
				return true;
			})
			.catch(function (err) {
				if (err && err.name === "AbortError") {
					return false;
				}
				const stale = readCache(true);
				if (stale) {
					state.user = stale.user;
					state.repos = stale.repos;
					state.loading = false;
					renderHeroAndProfile();
					renderRepos();
					return true;
				}
				state.error = err instanceof Error ? err.message : "Unable to load GitHub repositories right now.";
				state.loading = false;
				renderRepos();
				return false;
			});
	}

	function bindEvents() {
		document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
			btn.addEventListener("click", toggleTheme);
		});

		document.getElementById("brand-link").addEventListener("click", function () {
			setMenuOpen(false);
		});

		document.getElementById("mobile-menu-toggle").addEventListener("click", function () {
			setMenuOpen(!state.menuOpen);
		});

		document.querySelectorAll("[data-mobile-nav-link]").forEach(function (link) {
			link.addEventListener("click", function () {
				setMenuOpen(false);
			});
		});

		const heroEl = document.getElementById("top");
		const heroGlow = document.getElementById("hero-glow");
		heroEl.addEventListener("mousemove", function (event) {
			const rect = heroEl.getBoundingClientRect();
			if (!rect.width || !rect.height) {
				return;
			}
			const x = Math.round(((event.clientX - rect.left) / rect.width) * 100);
			const y = Math.round(((event.clientY - rect.top) / rect.height) * 100);
			heroGlow.style.background = "radial-gradient(640px circle at " + x + "% " + y + "%, var(--glow-color), transparent 58%)";
		});

		document.querySelectorAll("[data-inspector-tab]").forEach(function (tab) {
			tab.addEventListener("click", function () {
				state.activeTab = tab.getAttribute("data-inspector-tab");
				renderInspector();
				document.getElementById("inspector-code").scrollTop = 0;
			});
		});

		document.getElementById("copy-code-btn").addEventListener("click", function () {
			const snippets = getCodeSnippets();
			copyText(snippets[state.activeTab] || "")
				.then(function () {
					showCopyFeedback("copyCodeTimer", "copy-code-icon", "copy-code-label", "icon-xs", "Copied", "Copy");
				})
				.catch(function () {});
		});

		document.getElementById("open-palette-btn").addEventListener("click", openPalette);
		document.getElementById("error-retry-btn").addEventListener("click", function () {
			loadPortfolio(true);
		});

		const searchInput = document.getElementById("repo-search");
		searchInput.addEventListener("input", function (event) {
			state.query = event.target.value;
			renderRepos();
		});

		document.getElementById("clear-search-btn").addEventListener("click", function () {
			state.query = "";
			searchInput.value = "";
			renderRepos();
		});

		const sortSelect = document.getElementById("repo-sort");
		sortSelect.value = state.sortBy;
		sortSelect.addEventListener("change", function (event) {
			state.sortBy = event.target.value;
			saveSortPreference(state.sortBy);
			renderRepos();
		});

		document.getElementById("repos-list").addEventListener("click", function (event) {
			const btn = event.target instanceof Element ? event.target.closest("[data-open-repo]") : null;
			if (!btn) {
				return;
			}
			const name = btn.getAttribute("data-open-repo");
			const repo = state.repos.find(function (r) {
				return r.name === name;
			});
			if (repo) {
				openProjectModal(repo);
			}
		});

		document.getElementById("craft-accordion").addEventListener("click", function (event) {
			const btn = event.target instanceof Element ? event.target.closest("[data-accordion-toggle]") : null;
			if (!btn) {
				return;
			}
			const index = btn.getAttribute("data-accordion-toggle");
			state.openAccordion = state.openAccordion === index ? null : index;
			updateAccordionState();
		});

		document.getElementById("copy-email-btn").addEventListener("click", function () {
			copyText(CONTACT_EMAIL)
				.then(function () {
					showCopyFeedback("copyEmailTimer", "copy-email-icon", "copy-email-label", "icon-sm", "Copied", "Copy Email");
				})
				.catch(function () {});
		});

		const modalCover = document.getElementById("modal-cover");
		modalCover.addEventListener("pointermove", function (event) {
			if (event.pointerType === "touch") {
				return;
			}
			const rect = modalCover.getBoundingClientRect();
			if (!rect.width || !rect.height) {
				return;
			}
			const nx = (event.clientX - rect.left) / rect.width;
			const ny = (event.clientY - rect.top) / rect.height;
			const tiltX = ((0.5 - ny) * 14).toFixed(2);
			const tiltY = ((nx - 0.5) * 18).toFixed(2);
			modalCover.classList.add("is-tilting");
			modalCover.style.setProperty("--tilt-x", tiltX + "deg");
			modalCover.style.setProperty("--tilt-y", tiltY + "deg");
			modalCover.style.setProperty("--mx", Math.round(nx * 100) + "%");
			modalCover.style.setProperty("--my", Math.round(ny * 100) + "%");
		});
		modalCover.addEventListener("pointerleave", resetCoverTilt);
		modalCover.addEventListener("click", function (event) {
			const stack = event.target instanceof Element ? event.target.closest(".cover-stack") : null;
			const row = stack ? Number(stack.getAttribute("data-row")) : 1;
			const col = stack ? Number(stack.getAttribute("data-col")) : 1;
			triggerCoverRipple(row, col);
		});

		document.getElementById("project-modal").addEventListener("click", closeProjectModal);
		document.getElementById("project-modal-dialog").addEventListener("click", function (event) {
			event.stopPropagation();
		});
		document.getElementById("project-modal-close").addEventListener("click", closeProjectModal);

		document.getElementById("command-palette").addEventListener("click", function () {
			closePalette(true);
		});
		document.getElementById("command-palette-dialog").addEventListener("click", function (event) {
			event.stopPropagation();
		});
		document.getElementById("palette-close-btn").addEventListener("click", function () {
			closePalette(true);
		});

		document.getElementById("palette-input").addEventListener("input", function (event) {
			state.paletteQuery = event.target.value;
			state.paletteIndex = 0;
			renderPalette();
		});

		document.getElementById("palette-list").addEventListener("mouseover", function (event) {
			const item = event.target instanceof Element ? event.target.closest("[data-palette-idx]") : null;
			if (!item) {
				return;
			}
			const idx = Number(item.getAttribute("data-palette-idx"));
			if (idx !== state.paletteIndex) {
				state.paletteIndex = idx;
				updatePaletteSelection();
			}
		});

		document.getElementById("palette-list").addEventListener("click", function (event) {
			const item = event.target instanceof Element ? event.target.closest("[data-palette-idx]") : null;
			if (!item) {
				return;
			}
			const filtered = getFilteredPaletteActions();
			const idx = Number(item.getAttribute("data-palette-idx"));
			if (filtered[idx]) {
				filtered[idx].run();
			}
		});

		window.addEventListener("keydown", function (event) {
			if (typeof event.key !== "string") {
				return;
			}
			if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
				event.preventDefault();
				if (state.paletteOpen) {
					closePalette(true);
				} else {
					openPalette();
				}
				return;
			}

			if (state.paletteOpen) {
				const filtered = getFilteredPaletteActions();
				if (event.key === "Escape") {
					event.preventDefault();
					closePalette(true);
				} else if (event.key === "ArrowDown") {
					event.preventDefault();
					state.paletteIndex = filtered.length ? (state.paletteIndex + 1) % filtered.length : 0;
					updatePaletteSelection();
				} else if (event.key === "ArrowUp") {
					event.preventDefault();
					state.paletteIndex = filtered.length ? (state.paletteIndex - 1 + filtered.length) % filtered.length : 0;
					updatePaletteSelection();
				} else if (event.key === "Enter" && filtered[state.paletteIndex]) {
					event.preventDefault();
					filtered[state.paletteIndex].run();
				}
				return;
			}

			if (event.key === "Escape") {
				if (state.selectedRepo) {
					closeProjectModal();
				} else if (state.menuOpen) {
					setMenuOpen(false);
				}
			}
		});
	}

	function init() {
		document.getElementById("copy-code-icon").innerHTML = ICONS.copy("icon-xs");
		document.getElementById("copy-email-icon").innerHTML = ICONS.copy("icon-sm");
		renderThemeButtons();
		setMenuOpen(false);
		renderMarquee();
		renderCoverGrid();
		renderAccordion();
		renderHeroAndProfile();
		renderRepos();
		bindEvents();
		loadPortfolio(false);
	}

	init();
})();
