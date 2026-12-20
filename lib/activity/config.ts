const DEFAULT_SPOTIFY_REVALIDATE_SECONDS = 20;
const DEFAULT_DISCORD_REVALIDATE_SECONDS = 20;

function readNumberEnv(
  value: string | undefined,
  fallback: number,
  min: number,
  max: number
) {
  if (!value) return fallback;

  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed)) return fallback;

  return Math.min(max, Math.max(min, parsed));
}

export const activityConfig = {
  spotifyRevalidateSeconds: readNumberEnv(
    process.env.ACTIVITY_SPOTIFY_REVALIDATE_SECONDS,
    DEFAULT_SPOTIFY_REVALIDATE_SECONDS,
    10,
    120
  ),
  discordRevalidateSeconds: readNumberEnv(
    process.env.ACTIVITY_DISCORD_REVALIDATE_SECONDS,
    DEFAULT_DISCORD_REVALIDATE_SECONDS,
    10,
    120
  ),
};

/** Per provider call: a hung provider ends in a fallback card instead of holding the route open. */
export const PROVIDER_TIMEOUT_MS = 5_000;

/** The rejection `AbortSignal.timeout` produces when the limit runs out. */
export function isTimeout(error: unknown) {
  return error instanceof DOMException && error.name === "TimeoutError";
}
