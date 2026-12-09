
// Wait until the document is ready

document.addEventListener("DOMContentLoaded", () => {

    console.log("Presentation loaded successfully");

    // Select all presentation sections
    const sections = document.querySelectorAll(".section");

    // Observe which section enters the viewport
    const observer = new IntersectionObserver(
        (entries) => {

            entries.forEach((entry) => {

                if (entry.isIntersecting) {

                    console.log(
                        "Current section:",
                        entry.target.id
                    );

                }

            });

        },
        {
            threshold: 0.5
        }
    );

    sections.forEach((section) => {
        observer.observe(section);
    });

});