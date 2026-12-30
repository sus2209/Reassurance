document.addEventListener("DOMContentLoaded", () => {
	const letter = document.querySelector(".sealed-letter");
	const replay = document.querySelector(".replay-letter");
	const personalLetterClose = document.querySelector(".personal-letter-close");
	function toggleLetter(forceOpen) {
		const open = typeof forceOpen === "boolean" ? forceOpen : !letter.classList.contains("open");
		letter.classList.toggle("open", open);
		personalLetterClose.classList.toggle("visible", open);
		document.body.classList.toggle("letter-open", open);
		document.body.style.overflow = open ? "hidden" : "";
		if (open) letter.scrollTop = 0;
		letter.setAttribute("aria-expanded", String(open));
		letter.setAttribute("aria-label", open ? "Close the personal letter" : "Open the personal letter");
	}
	letter.addEventListener("click", () => {
		if (!letter.classList.contains("open")) toggleLetter();
	});
	personalLetterClose.addEventListener("click", event => {
		event.stopPropagation();
		toggleLetter(false);
	});
	document.addEventListener("keydown", event => {
		if (event.key === "Escape" && letter.classList.contains("open")) toggleLetter(false);
	});
	window.addEventListener("pagehide", () => toggleLetter(false));
	window.addEventListener("pageshow", () => toggleLetter(false));
	letter.addEventListener("keydown", event => {
		if (event.key === "Enter" || event.key === " ") { event.preventDefault(); toggleLetter(); }
	});
	replay.addEventListener("click", () => {
		toggleLetter(false);
		setTimeout(() => toggleLetter(true), 420);
	});

	document.querySelectorAll(".reassurance-card").forEach(card => {
		const button = card.querySelector("button");
		const toggleCard = () => {
			const open = card.classList.toggle("open");
			button.setAttribute("aria-expanded", String(open));
		};
		card.addEventListener("click", toggleCard);
		card.addEventListener("keydown", event => {
			if (event.key === "Enter" || event.key === " ") { event.preventDefault(); toggleCard(); }
		});
	});

	document.querySelectorAll(".flip-card").forEach(card => {
		card.addEventListener("click", () => {
			card.classList.toggle("flipped");
			card.setAttribute("aria-pressed", String(card.classList.contains("flipped")));
		});
	});

	const flower = document.querySelector(".secret-flower");
	flower.addEventListener("click", () => {
		window.registerDiscovery("flower");
		flower.animate([{ transform:"scale(1)" },{ transform:"scale(1.6) rotate(20deg)" },{ transform:"scale(1)" }],{ duration:700 });
	});
	document.querySelectorAll(".flip-card").forEach(card => card.addEventListener("click", () => {
		if (document.querySelectorAll(".flip-card.flipped").length === document.querySelectorAll(".flip-card").length) {
			window.registerDiscovery("cards");
		}
	}));
});
