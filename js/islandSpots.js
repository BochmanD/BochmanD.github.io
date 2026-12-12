// Interactive lighthouse and mailbox contact points on the island.
import { buildMailto } from "./contact.js";
import { getGroundHeight, ISLAND_FEATURES } from "./world.js";
import { drawSprite } from "./sprites.js";
import { PALETTE } from "./palette.js";

const INTERACTION_RADIUS = 22;
const EMAIL_UNAVAILABLE_MESSAGE = "TODO: Add your email parts in data/content.json to enable Email me.";
const LIGHTHOUSE_HEIGHT = 40;
const MAILBOX_HEIGHT = 10;
const SPOTS = [
  {
    id: "island-lighthouse",
    title: "Island Lighthouse",
    sprite: "lighthouseBase",
    x: ISLAND_FEATURES.lighthouseDoorX + 18,
    y: getGroundHeight(ISLAND_FEATURES.lighthouseDoorX) - LIGHTHOUSE_HEIGHT / 2,
    spriteX: ISLAND_FEATURES.lighthouseDoorX,
    spriteY: getGroundHeight(ISLAND_FEATURES.lighthouseDoorX) - LIGHTHOUSE_HEIGHT,
    scale: 2,
    hitRadius: 27,
  },
  {
    id: "island-mailbox",
    title: "Island Mailbox",
    sprite: "islandMailbox",
    x: ISLAND_FEATURES.mailboxX + 5,
    y: getGroundHeight(ISLAND_FEATURES.mailboxX) - MAILBOX_HEIGHT / 2,
    spriteX: ISLAND_FEATURES.mailboxX,
    spriteY: getGroundHeight(ISLAND_FEATURES.mailboxX) - MAILBOX_HEIGHT,
    scale: 1,
    hitRadius: 20,
  },
];

export function createIslandSpots(content, infoCard) {
  if (!content || !infoCard) throw new Error("Island contact spots need content and the shared info card.");

  function draw(ctx, player) {
    const nearbySpot = findNearbySpot(player);
    SPOTS.forEach((spot) => {
      drawSprite(ctx, spot.sprite, spot.spriteX, spot.spriteY, { scale: spot.scale });
      if (nearbySpot?.id === spot.id) drawPrompt(ctx, spot);
    });
  }

  function openNearby(player) {
    if (infoCard.isOpen()) return false;
    const spot = findNearbySpot(player);
    return spot ? openSpot(spot) : false;
  }

  function openAt(x, y) {
    if (infoCard.isOpen()) return false;
    const spot = SPOTS
      .map((candidate) => ({
        candidate,
        distance: Math.hypot(candidate.x - x, candidate.y - y),
      }))
      .filter(({ candidate, distance }) => distance <= candidate.hitRadius)
      .sort((first, second) => first.distance - second.distance)[0]?.candidate;
    return spot ? openSpot(spot) : false;
  }

  function openSpot(spot) {
    const isLighthouse = spot.id === "island-lighthouse";
    const cardContent = content.contact ?? {};
    const entry = {
      title: spot.title,
      blurb: isLighthouse
        ? cardContent.lighthouseIntro ?? "TODO: Add a lighthouse introduction."
        : cardContent.mailboxMessage ?? "TODO: Add the mailbox invitation line.",
      actions: [{ label: "Email me", onClick: openEmail }],
      showCloseButton: true,
    };
    if (isLighthouse) {
      entry.action = {
        label: "GitHub",
        href: content.site?.repoUrl,
      };
    }
    infoCard.open(entry);
    return infoCard.isOpen();
  }

  function openEmail() {
    const mailto = buildMailto(content.contactEmailParts);
    if (!mailto) return EMAIL_UNAVAILABLE_MESSAGE;
    window.location.href = mailto;
    return undefined;
  }

  return { draw, openNearby, openAt };
}

function findNearbySpot(player) {
  const playerX = player.x + player.width / 2;
  const playerY = player.y + player.height / 2;
  return SPOTS
    .map((spot) => ({ spot, distance: Math.hypot(spot.x - playerX, spot.y - playerY) }))
    .filter(({ distance }) => distance <= INTERACTION_RADIUS)
    .sort((first, second) => first.distance - second.distance)[0]?.spot;
}

function drawPrompt(ctx, spot) {
  const x = Math.round(spot.x);
  const y = Math.round(spot.y - 22);
  ctx.fillStyle = PALETTE.outline;
  ctx.fillRect(x - 7, y - 1, 14, 12);
  ctx.fillStyle = PALETTE.cloud;
  ctx.font = "8px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillText("E", x, y);
  ctx.textAlign = "left";
}
