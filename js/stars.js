document.addEventListener("DOMContentLoaded", () => {
	const canvas = document.querySelector("#starfield");
	const context = canvas.getContext("2d");
	let stars = [];
	let animationFrame;
	function resize() {
		const ratio = window.devicePixelRatio || 1;
		canvas.width = canvas.clientWidth * ratio;
		canvas.height = canvas.clientHeight * ratio;
		context.setTransform(ratio,0,0,ratio,0,0);
		stars = Array.from({ length: Math.min(110, Math.floor(canvas.clientWidth / 9)) }, () => ({
			x:Math.random()*canvas.clientWidth,y:Math.random()*canvas.clientHeight,
			r:Math.random()*1.2+.2,alpha:Math.random(),speed:Math.random()*.008+.002
		}));
	}
	function draw() {
		context.clearRect(0,0,canvas.clientWidth,canvas.clientHeight);
		stars.forEach(star => {
			star.alpha += star.speed;
			context.globalAlpha = .25 + Math.abs(Math.sin(star.alpha)) * .65;
			context.fillStyle = Math.random() > .92 ? "#d6b779" : "#e9b8c6";
			context.beginPath(); context.arc(star.x,star.y,star.r,0,Math.PI*2); context.fill();
		});
		context.globalAlpha = 1;
		animationFrame = requestAnimationFrame(draw);
	}
	resize(); draw();
	window.addEventListener("resize", resize);
	document.addEventListener("visibilitychange", () => {
		if (document.hidden) cancelAnimationFrame(animationFrame);
		else draw();
	});

	const message = document.querySelector(".star-message");
	const universeStars = [...document.querySelectorAll(".star")];
	const starMap = document.querySelector(".star-map");
	const constellationPath = document.querySelector(".constellation-lines path");
	let activated = new Set();
	let constellationComplete = false;

	function traceConstellation() {
		const mapBounds = starMap.getBoundingClientRect();
		const points = universeStars.map(star => {
			const bounds = star.getBoundingClientRect();
			return {
				x: bounds.left - mapBounds.left + bounds.width / 2,
				y: bounds.top - mapBounds.top + bounds.height / 2
			};
		});
		const pathData = points.reduce((path, point, index) => {
			const previous = points[(index - 1 + points.length) % points.length];
			const next = points[(index + 1) % points.length];
			const afterNext = points[(index + 2) % points.length];
			const controlOne = {
				x: point.x + (next.x - previous.x) / 6,
				y: point.y + (next.y - previous.y) / 6
			};
			const controlTwo = {
				x: next.x - (afterNext.x - point.x) / 6,
				y: next.y - (afterNext.y - point.y) / 6
			};
			return `${path} C ${controlOne.x} ${controlOne.y}, ${controlTwo.x} ${controlTwo.y}, ${next.x} ${next.y}`;
		}, `M ${points[0].x} ${points[0].y}`);

		const width = Math.max(mapBounds.width, 1);
		const height = Math.max(mapBounds.height, 1);
		const svg = constellationPath.ownerSVGElement;
		svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
		const path = `${pathData} Z`;
		const wasComplete = starMap.classList.contains("complete");
		if (wasComplete) constellationPath.style.transition = "none";
		constellationPath.setAttribute("d", path);
		const length = constellationPath.getTotalLength();
		constellationPath.style.strokeDasharray = String(length);
		constellationPath.style.strokeDashoffset = wasComplete ? "0" : String(length);
		starMap.classList.add("complete");
		if (wasComplete) {
			void constellationPath.getBoundingClientRect();
			constellationPath.style.transition = "";
		} else {
			requestAnimationFrame(() => { constellationPath.style.strokeDashoffset = "0"; });
		}
	}

	universeStars.forEach(star => {
		star.addEventListener("click", () => {
			star.classList.toggle("active");
			star.setAttribute("aria-pressed", String(star.classList.contains("active")));
			message.textContent = star.dataset.message;
			message.classList.add("visible");
			activated.add(star);
			if (activated.size === universeStars.length && !constellationComplete) {
				constellationComplete = true;
				traceConstellation();
				window.registerDiscovery("stars");
				window.registerDiscovery("infinity");
				message.textContent = "Look at that! You connected every little light to create an infinity—just like our relationship. ♡";
			}
		});
	});
	window.addEventListener("resize", () => {
		if (constellationComplete) traceConstellation();
	});
});
