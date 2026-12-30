window.addEventListener("DOMContentLoaded", () => {
	const foundDiscoveries = new Set();
	window.registerDiscovery = discovery => {
		if (foundDiscoveries.has(discovery)) return;
		foundDiscoveries.add(discovery);
		document.querySelector(".discovery-counter span").textContent = String(foundDiscoveries.size);
	};

	if (window.lucide) lucide.createIcons();

	const loader = document.querySelector(".loader");
	window.setTimeout(() => {
		loader.classList.add("is-hidden");
		document.body.classList.add("loaded");
	}, 900);

	const dot = document.querySelector(".cursor-dot");
	const ring = document.querySelector(".cursor-ring");
	if (window.matchMedia("(pointer:fine)").matches) {
		document.body.classList.add("custom-cursor");
		window.addEventListener("pointermove", event => {
			dot.style.left = `${event.clientX}px`;
			dot.style.top = `${event.clientY}px`;
			ring.animate({ left: `${event.clientX}px`, top: `${event.clientY}px` }, { duration: 220, fill: "forwards" });
		});
		document.querySelectorAll("a,button,.sealed-letter,.flip-card").forEach(element => {
			element.addEventListener("mouseenter", () => ring.classList.add("hover"));
			element.addEventListener("mouseleave", () => ring.classList.remove("hover"));
		});
	}

	const canvas = document.querySelector(".petal-canvas");
	const context = canvas.getContext("2d");
	let petals = [];
	let active = false;

	function resizeCanvas() {
		const ratio = window.devicePixelRatio || 1;
		canvas.width = canvas.clientWidth * ratio;
		canvas.height = canvas.clientHeight * ratio;
		context.setTransform(ratio, 0, 0, ratio, 0, 0);
	}
	function createPetal() {
		return { x: Math.random() * canvas.clientWidth, y: -30, size: 4 + Math.random() * 7,
			speed: .25 + Math.random() * .7, drift: -.35 + Math.random() * .7, rotation: Math.random() * 6, spin: -.012 + Math.random() * .024 };
	}
	function drawPetals() {
		context.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
		petals.forEach((petal, index) => {
			petal.y += petal.speed; petal.x += petal.drift + Math.sin(petal.y * .012) * .18; petal.rotation += petal.spin;
			context.save(); context.translate(petal.x, petal.y); context.rotate(petal.rotation);
			context.fillStyle = "rgba(233,184,198,.38)";
			context.beginPath(); context.ellipse(0, 0, petal.size * .55, petal.size, 0, 0, Math.PI * 2); context.fill();
			context.restore();
			if (petal.y > canvas.clientHeight + 30) petals[index] = createPetal();
		});
		if (active || petals.length) requestAnimationFrame(drawPetals);
	}
	function startPetals() {
		resizeCanvas();
		petals = Array.from({ length: window.innerWidth < 700 ? 18 : 34 }, createPetal);
		petals.forEach(petal => petal.y = Math.random() * canvas.clientHeight);
		active = true;
		drawPetals();
	}
	resizeCanvas(); startPetals();
	window.addEventListener("resize", resizeCanvas);

	let audioContext;
	let ambientNodes = [];
	let ambientMaster;
	let chordTimer;
	let melodyTimer;
	let stopTimeout;
	let currentPad = [];
	let chordIndex = 0;
	let melodyIndex = 0;
	let soundSession = 0;
	let currentChord;
	let soundFilter;
	let soundReverb;
	const loveChords = [
		{ pad: [130.81, 164.81, 196, 246.94], melody: [392, 329.63, 293.66, 329.63, 392, 329.63, 261.63, 329.63] },
		{ pad: [110, 130.81, 164.81, 196], melody: [329.63, 261.63, 293.66, 329.63, 392, 329.63, 293.66, 261.63] },
		{ pad: [87.31, 110, 130.81, 164.81], melody: [349.23, 293.66, 261.63, 293.66, 349.23, 329.63, 293.66, 261.63] },
		{ pad: [98, 146.83, 196, 261.63], melody: [392, 349.23, 293.66, 261.63, 293.66, 349.23, 392, 349.23] }
	];

	function addAmbientNode(node) {
		ambientNodes.push(node);
		node.onended = () => {
			ambientNodes = ambientNodes.filter(activeNode => activeNode !== node);
		};
	}

	function fadeAndStop(node, gain, now, duration) {
		gain.gain.cancelScheduledValues(now);
		gain.gain.setValueAtTime(Math.max(gain.gain.value, .0001), now);
		gain.gain.exponentialRampToValueAtTime(.0001, now + duration);
		node.stop(now + duration + .05);
	}

	function playChord() {
		if (!audioContext || !ambientMaster) return;
		const now = audioContext.currentTime;
		currentPad.forEach(({ oscillator, gain }) => fadeAndStop(oscillator, gain, now, 2.4));
		const chord = loveChords[chordIndex % loveChords.length];
		chordIndex++;
		currentChord = chord;
		melodyIndex = 0;
		currentPad = chord.pad.map((frequency, index) => {
			const oscillator = audioContext.createOscillator();
			const gain = audioContext.createGain();
			oscillator.type = "sine";
			oscillator.frequency.value = frequency;
			oscillator.detune.value = index % 2 ? -3 : 3;
			gain.gain.setValueAtTime(.0001, now);
			gain.gain.exponentialRampToValueAtTime(index === 0 ? .032 : .019, now + 2.2);
			oscillator.connect(gain);
			gain.connect(soundFilter);
			gain.connect(soundReverb);
			oscillator.start(now);
			addAmbientNode(oscillator);
			return { oscillator, gain };
		});
	}

	function playMelodyNote() {
		if (!audioContext || !ambientMaster) return;
		const chord = currentChord;
		const frequency = chord.melody[melodyIndex % chord.melody.length];
		melodyIndex++;

		const now = audioContext.currentTime;
		const voice = audioContext.createOscillator();
		const voiceGain = audioContext.createGain();
		const overtone = audioContext.createOscillator();
		const overtoneGain = audioContext.createGain();
		voice.type = "sine";
		voice.frequency.value = frequency;
		overtone.type = "sine";
		overtone.frequency.value = frequency * 2;
		voiceGain.gain.setValueAtTime(.0001, now);
		voiceGain.gain.exponentialRampToValueAtTime(.05, now + .07);
		voiceGain.gain.exponentialRampToValueAtTime(.0001, now + 2.5);
		overtoneGain.gain.setValueAtTime(.0001, now);
		overtoneGain.gain.exponentialRampToValueAtTime(.009, now + .08);
		overtoneGain.gain.exponentialRampToValueAtTime(.0001, now + 1.2);
		voice.connect(voiceGain);
		overtone.connect(overtoneGain);
		voiceGain.connect(soundFilter);
		overtoneGain.connect(soundFilter);
		voiceGain.connect(soundReverb);
		overtoneGain.connect(soundReverb);
		voice.start(now);
		overtone.start(now);
		voice.stop(now + 2.6);
		overtone.stop(now + 1.3);
		addAmbientNode(voice);
		addAmbientNode(overtone);
	}

	const soundToggle = document.querySelector(".sound-toggle");
	soundToggle.addEventListener("click", () => {
		const enabled = soundToggle.getAttribute("aria-pressed") === "true";
		if (enabled) {
			window.clearInterval(chordTimer);
			window.clearInterval(melodyTimer);
			const closingSession = ++soundSession;
			const now = audioContext.currentTime;
			ambientMaster.gain.cancelScheduledValues(now);
			ambientMaster.gain.setValueAtTime(Math.max(ambientMaster.gain.value, .0001), now);
			ambientMaster.gain.exponentialRampToValueAtTime(.0001, now + 1.5);
			stopTimeout = window.setTimeout(() => {
				if (closingSession !== soundSession) return;
				ambientNodes.forEach(node => {
					try { node.stop(); } catch (_) {}
				});
				ambientNodes = [];
				currentPad = [];
				currentChord = null;
				ambientMaster = null;
				soundFilter = null;
				soundReverb = null;
			}, 1600);
			soundToggle.setAttribute("aria-pressed", "false");
			soundToggle.setAttribute("aria-label", "Enable soothing music");
			soundToggle.innerHTML = '<i data-lucide="volume-x"></i>';
		} else {
			window.clearTimeout(stopTimeout);
			ambientNodes.forEach(node => {
				try { node.stop(); } catch (_) {}
			});
			ambientNodes = [];
			currentPad = [];
			ambientMaster = null;
			audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
			if (audioContext.state === "suspended") audioContext.resume();
			soundSession++;
			const master = audioContext.createGain();
			ambientMaster = master;
			master.gain.setValueAtTime(.0001, audioContext.currentTime);
			master.gain.exponentialRampToValueAtTime(.3, audioContext.currentTime + 2.5);
			const warmFilter = audioContext.createBiquadFilter();
			warmFilter.type = "lowpass";
			warmFilter.frequency.value = 1100;
			warmFilter.Q.value = .5;
			soundFilter = warmFilter;
			master.connect(audioContext.destination);

			const impulseLength = Math.floor(audioContext.sampleRate * 2.2);
			const impulse = audioContext.createBuffer(2, impulseLength, audioContext.sampleRate);
			for (let channel = 0; channel < impulse.numberOfChannels; channel++) {
				const samples = impulse.getChannelData(channel);
				for (let index = 0; index < impulseLength; index++) {
					const decay = Math.pow(1 - index / impulseLength, 3.2);
					samples[index] = (Math.random() * 2 - 1) * decay;
				}
			}
			const convolver = audioContext.createConvolver();
			const reverbLevel = audioContext.createGain();
			convolver.buffer = impulse;
			reverbLevel.gain.value = .24;
			convolver.connect(reverbLevel);
			reverbLevel.connect(master);
			soundReverb = convolver;
			warmFilter.connect(master);

			chordIndex = 0;
			melodyIndex = 0;
			playChord();
			playMelodyNote();
			chordTimer = window.setInterval(playChord, 9000);
			melodyTimer = window.setInterval(playMelodyNote, 720);
			soundToggle.setAttribute("aria-pressed", "true");
			soundToggle.setAttribute("aria-label", "Turn soothing music off");
			soundToggle.innerHTML = '<i data-lucide="volume-2"></i>';
		}
		if (window.lucide) lucide.createIcons();
	});

	document.querySelector(".enter-button").addEventListener("click", event => {
		const button = event.currentTarget;
		button.animate([{ transform: "scale(1)" }, { transform: "scale(.94)" }, { transform: "scale(1.04)" }], { duration: 600, easing: "cubic-bezier(.16,1,.3,1)" });
		document.querySelector(".entrance").animate([{ filter: "brightness(1)" }, { filter: "brightness(1.45)" }, { filter: "brightness(1)" }], { duration: 1000 });
		petals = Array.from({ length: 75 }, createPetal);
		setTimeout(() => document.querySelector("#introduction").scrollIntoView({ behavior: "smooth" }), 500);
	});

	const backToTop = document.querySelector(".back-to-top");
	window.addEventListener("scroll", () => backToTop.classList.toggle("visible", window.scrollY > window.innerHeight * .7), { passive:true });
	backToTop.addEventListener("click", () => window.scrollTo({ top:0, behavior:"smooth" }));
	document.querySelector(".return-button").addEventListener("click", () => window.scrollTo({ top:0, behavior:"smooth" }));
});
