
// Register ScrollTrigger

gsap.registerPlugin(ScrollTrigger);


// Animate the hero content on page load

gsap.from(".hero-content", {
    opacity: 0,
    y: 80,
    duration: 1.5,
    ease: "power3.out"
});


// Reveal content as the audience scrolls

gsap.utils.toArray(".reveal").forEach((element) => {

    gsap.from(element, {

        opacity: 0,
        y: 80,
        duration: 1.2,

        scrollTrigger: {
            trigger: element,
            start: "top 85%",
            toggleActions: "play none none reverse"
        }

    });

});


// Animate the circles in the visual section

gsap.to(".circle-one", {
    rotation: 360,
    duration: 20,
    repeat: -1,
    ease: "none"
});

gsap.to(".circle-two", {
    rotation: -360,
    duration: 30,
    repeat: -1,
    ease: "none"
});

gsap.to(".circle-three", {
    rotation: 360,
    duration: 40,
    repeat: -1,
    ease: "none"
});


// Animate the hero orb as the audience scrolls

gsap.to(".orb", {
    scale: 0.6,
    rotation: 180,
    opacity: 0.2,

    scrollTrigger: {
        trigger: ".hero",
        start: "top top",
        end: "bottom top",
        scrub: true
    }

});