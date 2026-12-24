
// ==================================
// 1. SELECT HTML ELEMENTS
// ==================================

const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");
const themeToggle = document.getElementById("theme-toggle");
const typingText = document.getElementById("typing-text");
const scrollTop = document.getElementById("scroll-top");


// ==================================
// 2. MOBILE NAVIGATION
// ==================================

menuToggle.addEventListener("click", function () {

    navLinks.classList.toggle("active");

    const isOpen = navLinks.classList.contains("active");

    menuToggle.setAttribute("aria-expanded", isOpen);

    menuToggle.textContent = isOpen ? "✕" : "☰";

});


// Close mobile menu after clicking a link

document.querySelectorAll(".nav-links a").forEach(function (link) {

    link.addEventListener("click", function () {

        navLinks.classList.remove("active");
        menuToggle.textContent = "☰";
        menuToggle.setAttribute("aria-expanded", "false");

    });

});


// ==================================
// 3. DARK / LIGHT MODE
// ==================================

const savedTheme = localStorage.getItem("portfolio-theme");

if (savedTheme === "light") {
    document.body.classList.add("light-theme");
    themeToggle.textContent = "🌙";
}

themeToggle.addEventListener("click", function () {

    document.body.classList.toggle("light-theme");

    const isLight = document.body.classList.contains("light-theme");

    themeToggle.textContent = isLight ? "🌙" : "☀️";

    localStorage.setItem(
        "portfolio-theme",
        isLight ? "light" : "dark"
    );

});


// ==================================
// 4. TYPING ANIMATION
// ==================================

const roles = [
    "Full Stack Developer",
    "Frontend Developer",
    "React Developer",
    "Web Developer"
];

let roleIndex = 0;
let characterIndex = 0;
let deleting = false;

function typeEffect() {

    const currentRole = roles[roleIndex];

    if (deleting) {
        characterIndex--;
    } else {
        characterIndex++;
    }

    typingText.textContent = currentRole.substring(
        0,
        characterIndex
    );

    let speed = deleting ? 55 : 100;

    if (!deleting && characterIndex === currentRole.length) {

        deleting = true;
        speed = 1200;

    } else if (deleting && characterIndex === 0) {

        deleting = false;

        roleIndex = (roleIndex + 1) % roles.length;

        speed = 400;

    }

    setTimeout(typeEffect, speed);

}

if (typingText) {
    typeEffect();
}


// ==================================
// 5. SCROLL TO TOP
// ==================================

window.addEventListener("scroll", function () {

    if (window.scrollY > 300) {

        scrollTop.classList.add("show");

    } else {

        scrollTop.classList.remove("show");

    }

});

scrollTop.addEventListener("click", function () {

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

});


// ==================================
// 6. WELCOME MESSAGE
// ==================================

console.log("Welcome to Ashwani's Portfolio!");

console.log("JavaScript is working successfully.");
