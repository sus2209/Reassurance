document.addEventListener("DOMContentLoaded", () => {
	const navToggle = document.querySelector(".nav-toggle");
	const navLinks = document.querySelector(".nav-links");
	const links = [...navLinks.querySelectorAll("a")];

	navToggle.addEventListener("click", () => {
		const open = navToggle.classList.toggle("open");
		navLinks.classList.toggle("open", open);
		navToggle.setAttribute("aria-expanded", String(open));
		navToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
	});
	links.forEach(link => link.addEventListener("click", () => {
		navToggle.classList.remove("open");
		navLinks.classList.remove("open");
		navToggle.setAttribute("aria-expanded", "false");
	}));

	const sections = [...document.querySelectorAll("main section[id]")];
	const progress = document.querySelector(".progress-bar span");
	let scrollFrame;
	function updateNavigation() {
		const scrollTop = window.scrollY;
		const max = document.documentElement.scrollHeight - window.innerHeight;
		progress.style.width = `${max > 0 ? (scrollTop / max) * 100 : 0}%`;
		let current = sections[0].id;
		const marker = window.innerHeight * .42;
		sections.forEach(section => {
			const rect = section.getBoundingClientRect();
			if (rect.top <= marker && rect.bottom >= marker) current = section.id;
		});
		links.forEach(link => {
			const active = link.getAttribute("href") === `#${current}`;
			link.classList.toggle("active", active);
			if (active) link.setAttribute("aria-current", "location");
			else link.removeAttribute("aria-current");
		});
	}
	window.addEventListener("scroll", () => {
		if (scrollFrame) return;
		scrollFrame = requestAnimationFrame(() => {
			updateNavigation();
			scrollFrame = null;
		});
	}, { passive:true });
	updateNavigation();
});
