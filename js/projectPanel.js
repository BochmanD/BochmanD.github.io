// Scrollable project details and screenshot gallery.
const IMAGE_BASE = new URL("../data/content.json", import.meta.url);

export function createProjectPanel({ onOpen = () => {}, onClose = () => {} } = {}) {
  const host = document.querySelector(".game-shell");
  if (!host) throw new Error("Project panel needs a .game-shell.");
  const overlay = document.createElement("div");
  overlay.className = "project-overlay";
  overlay.hidden = true;
  const panel = document.createElement("section");
  panel.className = "project-panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-modal", "true");
  const header = document.createElement("header");
  header.className = "project-header";
  const title = document.createElement("h2");
  const close = document.createElement("button");
  close.type = "button";
  close.textContent = "Close";
  close.className = "project-close";
  header.append(title, close);
  const description = document.createElement("p");
  const tags = document.createElement("ul");
  tags.className = "project-tags";
  const links = document.createElement("div");
  links.className = "project-links";
  const gallery = document.createElement("div");
  gallery.className = "project-gallery";
  const image = document.createElement("img");
  image.alt = "";
  const alt = document.createElement("p");
  alt.className = "project-image-alt";
  const controls = document.createElement("div");
  controls.className = "project-gallery-controls";
  const previous = document.createElement("button");
  previous.type = "button"; previous.textContent = "Previous";
  const next = document.createElement("button");
  next.type = "button"; next.textContent = "Next";
  const count = document.createElement("span");
  controls.append(previous, count, next);
  gallery.append(image, alt, controls);
  panel.append(header, description, tags, links, gallery);
  overlay.append(panel);
  host.append(overlay);
  let current = null;
  let index = 0;
  const closePanel = () => { if (!overlay.hidden) { overlay.hidden = true; onClose(); } };

  function renderImage() {
    const shot = current?.screenshots?.[index];
    image.hidden = !shot;
    alt.textContent = shot?.alt || "Screenshot unavailable";
    image.alt = shot?.alt || "Screenshot unavailable";
    image.onerror = () => { image.hidden = true; alt.textContent = shot?.alt || "Screenshot unavailable"; };
    image.onload = () => { image.hidden = false; alt.textContent = ""; };
    image.src = shot ? new URL(shot.src, IMAGE_BASE).href : "";
    count.textContent = shot ? `${index + 1}/${current.screenshots.length}` : "No screenshots";
    previous.disabled = next.disabled = !current?.screenshots?.length || current.screenshots.length < 2;
  }
  function open(project) {
    current = project; index = 0;
    title.textContent = project.title || "Project";
    description.textContent = `${project.shortDescription || ""}\n\n${project.description || ""}`;
    const tagEntries = getRenderableTags(project.tags);
    tags.replaceChildren(...tagEntries.map((tag) => { const li = document.createElement("li"); li.textContent = tag; return li; }));
    tags.hidden = tagEntries.length === 0;
    const linkEntries = getRenderableLinks(project.links);
    links.replaceChildren(...linkEntries.map(createProjectLink));
    links.hidden = linkEntries.length === 0;
    renderImage(); overlay.hidden = false; onOpen(); close.focus();
  }
  function move(direction) { if (!current?.screenshots?.length) return; index = (index + direction + current.screenshots.length) % current.screenshots.length; renderImage(); }
  close.addEventListener("click", closePanel);
  previous.addEventListener("click", () => move(-1));
  next.addEventListener("click", () => move(1));
  window.addEventListener("keydown", (event) => {
    if (overlay.hidden) return;
    if (event.key === "Escape") { event.preventDefault(); closePanel(); }
    if (event.key === "ArrowLeft") move(-1);
    if (event.key === "ArrowRight") move(1);
  });
  return { open, close: closePanel, isOpen: () => !overlay.hidden };
}

function getRenderableTags(tags) {
  return Array.isArray(tags)
    ? tags.filter((tag) => typeof tag === "string" && tag.trim() && !tag.trim().startsWith("TODO:"))
    : [];
}

function getRenderableLinks(links) {
  if (!Array.isArray(links)) return [];
  return links.map((entry) => {
    const label = typeof entry?.label === "string" ? entry.label.trim() : "";
    const url = typeof entry?.url === "string" ? entry.url.trim() : "";
    const protocol = /^([a-z][a-z0-9+.-]*):/i.exec(url)?.[1]?.toLowerCase();
    if (!label || label.startsWith("TODO:") || !url || url === "#" || url.startsWith("TODO:")) return null;
    if (protocol && protocol !== "http" && protocol !== "https") return null;
    return { label, url };
  }).filter(Boolean);
}

function createProjectLink(entry) {
  const link = document.createElement("a");
  link.textContent = entry.label;
  link.href = entry.url;
  if (/^(https?:)?\/\//i.test(entry.url)) {
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  }
  return link;
}
