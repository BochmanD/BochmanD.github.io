// Builds the shared navigation and footer for every site page.
const REPOSITORY_URL = "https://github.com/BochmanD/Project4";
const NAVIGATION = [
  ["Home", "index.html", "home"],
  ["About", "about.html", "about"],
  ["Projects", "projects.html", "projects"],
  ["Play Game", "game.html", "game"],
];
const GITHUB_PATH = "M8 0C3.58 0 0 3.64 0 8.13c0 3.59 2.29 6.63 5.47 7.71.4.08.55-.18.55-.39v-1.5c-2.23.5-2.7-.97-2.7-.97-.36-.94-.89-1.19-.89-1.19-.73-.51.06-.5.06-.5.8.06 1.22.84 1.22.84.72 1.26 1.9.9 2.36.69.07-.53.28-.9.51-1.11-1.78-.21-3.65-.91-3.65-4.03 0-.89.31-1.61.82-2.18-.08-.21-.36-1.03.08-2.15 0 0 .67-.22 2.2.83a7.5 7.5 0 0 1 4 0c1.53-1.05 2.2-.83 2.2-.83.44 1.12.16 1.94.08 2.15.51.57.82 1.29.82 2.18 0 3.13-1.87 3.82-3.66 4.02.29.26.55.75.55 1.52v2.25c0 .22.14.47.55.39A8.14 8.14 0 0 0 16 8.13C16 3.64 12.42 0 8 0Z";

function init() {
  const page = document.body.dataset.page;
  const header = document.querySelector("[data-site-header]");
  const footer = document.querySelector("[data-site-footer]");
  if (!header || !footer) return;
  header.replaceChildren(createWordmark(), createNavigation(page));
  footer.replaceChildren(createFooter());
}

function createWordmark() {
  const link = document.createElement("a");
  link.className = "wordmark";
  link.href = "index.html";
  link.textContent = "Ocean Explorer";
  return link;
}

function createNavigation(page) {
  const nav = document.createElement("nav");
  nav.setAttribute("aria-label", "Main navigation");
  NAVIGATION.forEach(([label, href, id]) => {
    const link = document.createElement("a");
    link.href = href;
    link.textContent = label;
    if (id === page) link.setAttribute("aria-current", "page");
    nav.append(link);
  });
  if (page === "game") nav.append(createRelaxedToggle());
  return nav;
}

function createRelaxedToggle() {
  const button = document.createElement("button");
  button.id = "relaxed-mode";
  button.className = "relaxed-toggle";
  button.type = "button";
  button.setAttribute("aria-pressed", "false");
  button.textContent = "Relaxed mode: Off";
  return button;
}

function createFooter() {
  const fragment = document.createDocumentFragment();
  const credit = document.createElement("span");
  credit.textContent = "Made for SITE 1101";
  const link = document.createElement("a");
  link.className = "github-link";
  link.href = REPOSITORY_URL;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.setAttribute("aria-label", "Open the GitHub repository in a new tab");
  const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  icon.setAttribute("aria-hidden", "true");
  icon.setAttribute("viewBox", "0 0 16 16");
  icon.setAttribute("width", "16");
  icon.setAttribute("height", "16");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("fill", "currentColor");
  path.setAttribute("d", GITHUB_PATH);
  icon.append(path);
  const label = document.createElement("span");
  label.textContent = "GitHub";
  link.append(icon, label);
  fragment.append(credit, link);
  return fragment;
}

init();
