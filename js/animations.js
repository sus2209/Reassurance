document.addEventListener("DOMContentLoaded", () => {
	const reveals = document.querySelectorAll(".reveal");
	const observer = new IntersectionObserver(entries => {
		entries.forEach(entry => {
			if (entry.isIntersecting) {
				entry.target.classList.add("is-visible");
				observer.unobserve(entry.target);
			}
		});
	}, { threshold:.12, rootMargin:"0px 0px -40px" });
	reveals.forEach((element, index) => {
		element.style.transitionDelay = `${Math.min(index % 6, 5) * 70}ms`;
		observer.observe(element);
	});

	if (window.gsap && window.ScrollTrigger) {
		gsap.registerPlugin(ScrollTrigger);
		gsap.from(".entrance-content h1", { y:35, opacity:0, duration:1.6, delay:.2, ease:"power3.out" });
		gsap.utils.toArray(".section-heading").forEach(heading => {
			gsap.from(heading.children, { y:24, opacity:0, duration:1, stagger:.12, scrollTrigger:{ trigger:heading, start:"top 78%" } });
		});
		gsap.utils.toArray(".reassurance-card").forEach((card, index) => {
			gsap.to(card, { y:0, scrollTrigger:{ trigger:card, start:"top 85%", onEnter:() => card.style.transitionDelay = `${index * 90}ms` } });
		});
	}
});
