(function () {
	"use strict";

	try {
		if (localStorage.getItem("raj_portfolio_theme") === "light") {
			document.documentElement.classList.remove("dark");
			const favicon = document.getElementById("site-favicon");
			if (favicon) {
				favicon.setAttribute("href", "src/assets/icon-light.svg");
			}
		}
	} catch (e) {}
})();
