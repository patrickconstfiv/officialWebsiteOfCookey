const revealElements = document.querySelectorAll("[data-reveal]");
const panels = [...document.querySelectorAll(".story-panel")];
const screens = [...document.querySelectorAll(".device-screen")];
const heroStage = document.querySelector(".hero-stage");
const heroPoster = document.querySelector(".hero-poster");
const progressBar = document.querySelector(".progress-bar");
const yearNode = document.querySelector("#year");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (yearNode) {
  yearNode.textContent = new Date().getFullYear();
}

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.16,
      rootMargin: "0px 0px -10% 0px"
    }
  );

  revealElements.forEach((element) => {
    const isInitiallyVisible = element.getBoundingClientRect().top < window.innerHeight * 0.92;

    if (isInitiallyVisible) {
      element.classList.add("is-visible");
    } else {
      revealObserver.observe(element);
    }
  });
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

const setActiveStory = (name) => {
  panels.forEach((panel) => {
    panel.classList.toggle("is-active", panel.dataset.story === name);
  });

  screens.forEach((screen) => {
    screen.classList.toggle("is-active", screen.dataset.screen === name);
  });
};

if ("IntersectionObserver" in window && panels.length && screens.length) {
  const storyObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

      if (visible?.target?.dataset.story) {
        setActiveStory(visible.target.dataset.story);
      }
    },
    {
      threshold: [0.28, 0.48, 0.68],
      rootMargin: "-12% 0px -34% 0px"
    }
  );

  panels.forEach((panel) => storyObserver.observe(panel));
}

const updateScrollUI = () => {
  const scrollTop = window.scrollY;
  const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;

  document.body.classList.toggle("is-scrolled", scrollTop > 12);

  if (progressBar) {
    progressBar.style.width = `${progress}%`;
  }

  if (!prefersReducedMotion && heroStage && window.innerWidth > 900) {
    const offset = Math.min(scrollTop * 0.07, 26);
    heroStage.style.transform = `translateY(${offset}px)`;
  }
};

updateScrollUI();
window.addEventListener("scroll", updateScrollUI, { passive: true });

if (!prefersReducedMotion && heroStage && heroPoster && window.innerWidth > 900) {
  heroStage.addEventListener("pointermove", (event) => {
    const bounds = heroStage.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    const rotateY = x * 7;
    const rotateX = -y * 7;

    heroPoster.style.transform = `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(10px)`;
  });

  heroStage.addEventListener("pointerleave", () => {
    heroPoster.style.transform = "";
  });
}

document.querySelectorAll(".tilt-card").forEach((card) => {
  if (prefersReducedMotion) {
    return;
  }

  card.addEventListener("pointermove", (event) => {
    if (window.innerWidth < 900) {
      return;
    }

    const bounds = card.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;

    card.style.transform = `rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg) translateY(-6px)`;
  });

  card.addEventListener("pointerleave", () => {
    card.style.transform = "";
  });
});
