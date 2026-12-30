document.addEventListener("DOMContentLoaded", () => {
	const letters = {
		sad: {
			title: "When the day feels heavy",
			message: "Rish, you do not need to be strong every moment. Let this be a quiet reminder that you are allowed to pause, breathe, and let yourself be cared for. This moment will pass, and you do not have to carry it alone. I am here for you."
		},
		doubt: {
			title: "When you forget how remarkable you are",
			message: "Rish, look at how much you have carried and still kept moving. Doubt may speak loudly, but it is not the truth of you. You are worthy, capable, and deeply deserving of kindness—including your own. You are enough and you are loved."
		},
		miss: {
			title: "For the distance between us",
			message: "Rish, missing someone means that closeness has left an imprint. Until we are together again, remember that care can travel quietly through time. You are close to my thoughts and always in my heart."
		},
		smile: {
			title: "A little light for you",
			message: "Rish, pause for a moment. Imagine a tiny, impossible sparkle landing beside you and staying until it makes you smile. You deserve small joys, soft moments, and reasons to laugh without having to explain. Don't forget to let yourself enjoy them, and remember that you've got angels by your side."
		},
		anytime: {
			title: "Just because it's you",
			message: "Rish, there may never be a perfect moment for this, so let this be every moment. You are valued beyond what you produce or prove. Your presence is enough. Your heart is enough. You are enough. I'll always be here for you, and I hope you can be here for yourself too. I love you more than words can say, and I'll always be proud of you."
		}
	};
	const modal = document.querySelector(".letter-modal");
	const title = modal.querySelector("#modal-title");
	const message = modal.querySelector(".modal-message");
	document.querySelectorAll(".envelope-card").forEach(card => {
		card.addEventListener("click", () => {
			const letter = letters[card.dataset.envelope];
			card.classList.add("open");
			title.textContent = letter.title;
			message.textContent = letter.message;
			setTimeout(() => {
				document.body.classList.add("modal-open");
				modal.showModal();
			}, 520);
		});
	});
	modal.querySelector(".modal-close").addEventListener("click", () => modal.close());
	modal.addEventListener("close", () => {
		document.body.classList.remove("modal-open");
		document.querySelectorAll(".envelope-card.open").forEach(card => card.classList.remove("open"));
	});
	modal.addEventListener("cancel", event => { event.preventDefault(); modal.close(); });
	window.addEventListener("pagehide", () => {
		if (modal.open) modal.close();
		document.body.classList.remove("modal-open");
	});
	window.addEventListener("pageshow", () => {
		if (modal.open) modal.close();
		document.body.classList.remove("modal-open");
		document.querySelectorAll(".envelope-card.open").forEach(card => card.classList.remove("open"));
	});
});
