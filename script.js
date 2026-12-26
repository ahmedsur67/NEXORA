// NEXORA PRO — interactive front-end experience
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

// Loader
window.addEventListener("load", () => {
  window.setTimeout(() => $(".page-loader")?.classList.add("loaded"), 450);
});

// Pointer-follow glow, only on devices with a precise pointer
const cursorGlow = $(".cursor-glow");
if (cursorGlow && matchMedia("(pointer: fine)").matches) {
  window.addEventListener("pointermove", (event) => {
    cursorGlow.style.left = `${event.clientX}px`;
    cursorGlow.style.top = `${event.clientY}px`;
  });
}

// Mobile navigation
const menuToggle = $(".menu-toggle");
const nav = $(".nav");
menuToggle?.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
});
$$(".nav a").forEach((link) => link.addEventListener("click", () => {
  nav.classList.remove("open");
  menuToggle?.setAttribute("aria-expanded", "false");
}));

// Theme switch with local preference
const themeToggle = $(".theme-toggle");
const savedTheme = localStorage.getItem("nexora-theme");
if (savedTheme === "light") document.body.classList.add("light-theme");
const updateThemeIcon = () => {
  $(".theme-glyph").textContent = document.body.classList.contains("light-theme") ? "☾" : "☼";
};
updateThemeIcon();
themeToggle?.addEventListener("click", () => {
  document.body.classList.toggle("light-theme");
  localStorage.setItem("nexora-theme", document.body.classList.contains("light-theme") ? "light" : "dark");
  updateThemeIcon();
});

// Scroll reveal animation
const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
$$(".reveal").forEach((element) => revealObserver.observe(element));

// Animated number counters
const countObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const element = entry.target;
    const target = Number(element.dataset.count);
    const start = performance.now();
    const duration = 1300;
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      element.textContent = Math.round(target * (1 - Math.pow(1 - progress, 4))).toLocaleString();
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    observer.unobserve(element);
  });
}, { threshold: 0.65 });
$$("[data-count]").forEach((item) => countObserver.observe(item));

// Service card tilt
if (matchMedia("(pointer: fine)").matches) {
  $$(".service-card").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(850px) rotateX(${-y * 5}deg) rotateY(${x * 5}deg) translateY(-4px)`;
    });
    card.addEventListener("pointerleave", () => card.style.transform = "");
  });
}

// Magnetic buttons
if (matchMedia("(pointer: fine)").matches) {
  $$(".magnetic").forEach((button) => {
    button.addEventListener("pointermove", (event) => {
      const rect = button.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      button.style.transform = `translate(${dx * 0.08}px, ${dy * 0.12}px)`;
    });
    button.addEventListener("pointerleave", () => button.style.transform = "");
  });
}

// Project filtering and search
const filterButtons = $$(".filter-btn");
const projectCards = $$(".project-card");
const searchInput = $("#project-search");
let activeFilter = "all";
function filterProjects() {
  const query = searchInput.value.trim().toLowerCase();
  let visibleCount = 0;
  projectCards.forEach((card) => {
    const categoryMatch = activeFilter === "all" || card.dataset.category === activeFilter;
    const searchMatch = card.dataset.title.toLowerCase().includes(query);
    const show = categoryMatch && searchMatch;
    card.hidden = !show;
    if (show) visibleCount++;
  });
  $("#no-results").hidden = visibleCount !== 0;
}
filterButtons.forEach((button) => button.addEventListener("click", () => {
  filterButtons.forEach((item) => item.classList.remove("active"));
  button.classList.add("active");
  activeFilter = button.dataset.filter;
  filterProjects();
}));
searchInput?.addEventListener("input", filterProjects);

// Project detail modal
const projectDetails = {
  aether: { kicker: "DIGITAL EXPERIENCE / 001", title: "Aether — A new dimension", description: "An atmospheric digital world concept exploring immersive storytelling, bold visual direction and a sense of discovery. The visual system pairs luminous gradients with a clear, minimal interface.", tags: ["Digital design", "Art direction", "Motion"] },
  forma: { kicker: "BRAND IDENTITY / 002", title: "Forma — Shape your story", description: "A confident identity concept for a modern creative brand. A warm palette, expressive typography and simple geometric elements create a flexible visual language.", tags: ["Branding", "Typography", "Identity"] },
  pulse: { kicker: "PRODUCT DESIGN / 003", title: "Pulse — Find your rhythm", description: "A product interface concept focused on clarity and momentum. Soft motion, high-contrast data visuals and a focused layout make the experience feel approachable.", tags: ["Product", "UI design", "Prototype"] },
  north: { kicker: "DIGITAL COMMERCE / 004", title: "North — Naturally forward", description: "A digital storefront concept built around a warm editorial aesthetic, confident typography and a simple shopping journey.", tags: ["E-commerce", "Digital", "Art direction"] },
  mono: { kicker: "VISUAL IDENTITY / 005", title: "Mono — Less, but better", description: "A minimal identity study exploring how a small number of strong visual decisions can create a memorable and adaptable brand.", tags: ["Identity", "Minimalism", "Design system"] },
  orbit: { kicker: "PRODUCT CONCEPT / 006", title: "Orbit — Beyond the usual", description: "A futuristic product concept that uses orbital forms, layered depth and a calm interface to make exploration feel intuitive.", tags: ["Product", "Concept", "Interaction"] }
};
const modal = $("#project-modal");
function openModal(key) {
  const project = projectDetails[key];
  if (!project) return;
  $("#modal-kicker").textContent = project.kicker;
  $("#modal-title").textContent = project.title;
  $("#modal-description").textContent = project.description;
  $("#modal-tags").innerHTML = project.tags.map((tag) => `<span>${tag}</span>`).join("");
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  $(".modal-close").focus();
}
function closeModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}
$$(".project-open").forEach((button) => button.addEventListener("click", () => openModal(button.dataset.project)));
$$("[data-close-modal]").forEach((button) => button.addEventListener("click", closeModal));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && modal.classList.contains("open")) closeModal();
});

// Testimonial slider
const testimonials = [
  { quote: "NEXORA made the complicated feel simple. The result wasn't just beautiful — it made our whole idea easier to understand.", name: "Alex Morgan", role: "Creative Director, Concept Partner" },
  { quote: "Every detail felt intentional. The experience had personality without ever getting in the way of what mattered.", name: "Jamie Lee", role: "Founder, Imaginary Ventures" },
  { quote: "A thoughtful mix of creativity and clarity. It reminded us that the best digital work should feel effortless.", name: "Sam Rivera", role: "Product Lead, Studio North" }
];
let testimonialIndex = 0;
function showTestimonial(index) {
  testimonialIndex = (index + testimonials.length) % testimonials.length;
  const item = testimonials[testimonialIndex];
  $("#quote-text").textContent = item.quote;
  $("#quote-name").textContent = item.name;
  $("#quote-role").textContent = item.role;
  $("#quote-index").textContent = `0${testimonialIndex + 1} / 0${testimonials.length}`;
}
$("#quote-prev")?.addEventListener("click", () => showTestimonial(testimonialIndex - 1));
$("#quote-next")?.addEventListener("click", () => showTestimonial(testimonialIndex + 1));

// FAQ accordion
$$(".faq-question").forEach((button) => button.addEventListener("click", () => {
  const item = button.closest(".faq-item");
  const shouldOpen = !item.classList.contains("open");
  $$(".faq-item").forEach((other) => {
    other.classList.remove("open");
    other.querySelector(".faq-question").setAttribute("aria-expanded", "false");
  });
  if (shouldOpen) {
    item.classList.add("open");
    button.setAttribute("aria-expanded", "true");
  }
}));

// Front-end form validation. Connect a backend/form provider to receive real submissions.
$("#contact-form")?.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const feedback = $("#form-feedback");
  if (!form.reportValidity()) {
    feedback.textContent = "Please check the fields and try again.";
    feedback.style.color = "#ffb0b0";
    return;
  }
  const formData = new FormData(form);
  const name = String(formData.get("name")).trim();
  feedback.textContent = `Thanks, ${name}! The demo form is working. Connect a form service to receive messages.`;
  feedback.style.color = "#a7f0cc";
  form.reset();
});

// Back-to-top and active navigation
const backToTop = $("#back-to-top");
window.addEventListener("scroll", () => {
  backToTop.classList.toggle("show", window.scrollY > 650);
}, { passive: true });
backToTop?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

const sections = $$("main section[id]");
const navLinks = $$(".nav a");
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      navLinks.forEach((link) => link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`));
    }
  });
}, { rootMargin: "-35% 0px -55% 0px" });
sections.forEach((section) => sectionObserver.observe(section));

$("#year").textContent = new Date().getFullYear();
