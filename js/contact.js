// Builds a mailto URL only when a visitor activates a contact action.
export function buildMailto(parts) {
  if (!Array.isArray(parts) || parts.length !== 3) return null;
  if (!parts.every((part) => typeof part === "string" && part.trim() && !part.startsWith("TODO:"))) return null;
  return `mailto:${parts[0]}@${parts[1]}.${parts[2]}`;
}
