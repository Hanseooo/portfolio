import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getDiscordActivity } from "./discord";
import { getGitHubActivity } from "./github";
import { getSpotifyActivity } from "./spotify";

// A provider that accepts the connection and never answers: only an abort ends it.
const hangingFetch = vi.fn<typeof fetch>((_input, init) =>
  new Promise<Response>((_resolve, reject) => {
    const signal = init?.signal;
    if (signal?.aborted) return reject(signal.reason);
    signal?.addEventListener("abort", () => reject(signal.reason));
  }),
);

beforeEach(() => {
  vi.stubGlobal("fetch", hangingFetch);
  // The clock boundary: every time limit has already run out.
  vi.spyOn(AbortSignal, "timeout").mockImplementation(() => {
    const controller = new AbortController();
    controller.abort(new DOMException("The operation timed out.", "TimeoutError"));
    return controller.signal;
  });
  vi.stubEnv("DISCORD_USER_ID", "1");
  vi.stubEnv("GITHUB_TOKEN", "test-token");
  vi.stubEnv("GITHUB_USERNAME", "someone");
  vi.stubEnv("SPOTIFY_CLIENT_ID", "id");
  vi.stubEnv("SPOTIFY_CLIENT_SECRET", "secret");
  vi.stubEnv("SPOTIFY_REFRESH_TOKEN", "refresh");
});

afterEach(() => {
  hangingFetch.mockClear();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("activity providers that never answer", () => {
  it.each([
    ["Discord", () => getDiscordActivity()],
    ["GitHub", () => getGitHubActivity()],
    ["Spotify", () => getSpotifyActivity("all")],
  ])("%s gives up and reports the provider unavailable", async (_name, load) => {
    const result = await load();
    expect(result.ok).toBe(false);
    expect(result.error?.code).toBe("provider_unavailable");
  }, 1000);
});
