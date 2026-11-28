/** Cheap UA checks for CPU-heavy routes (media transforms, etc.). */

const BOT_UA =
  /bot|crawler|spider|slurp|facebookexternalhit|bingpreview|bytespider|gptbot|claudebot|ccbot|amazonbot|semrush|ahrefs|mj12bot|dotbot|petalbot/i;

export function isLikelyBotUserAgent(ua: string | null | undefined): boolean {
  if (!ua) return false;
  return BOT_UA.test(ua);
}
