
const PLAYLIST = [
  {
    id: "rvtv-main",
    title: "RVTV — Развлекательный эфир",
    url: "https://basepic.com/dx53YBCK/copy_24B1FAAB-1E46-4368-9539-57E3D797956E-compressed.mp4",
    type: "mp4",
    duration: 4843
  }
];

const CHANNEL_EPOCH_MS = 0;

function computeSync(nowMs) {
  const totalDuration = PLAYLIST.reduce(
    (sum, video) => sum + video.duration, 0
  );

  const elapsed = (nowMs - CHANNEL_EPOCH_MS) / 1000;

  const cycle = Math.floor(elapsed / totalDuration);

  const position =
    ((elapsed % totalDuration) + totalDuration)
    % totalDuration;

  let accumulated = 0;
  let currentIndex = 0;
  let seekPosition = 0;

  for (let i = 0; i < PLAYLIST.length; i++) {
    if (position < accumulated + PLAYLIST[i].duration) {
      currentIndex = i;
      seekPosition = position - accumulated;
      break;
    }

    accumulated += PLAYLIST[i].duration;
  }

  const video = PLAYLIST[currentIndex];
  const nextIndex = (currentIndex + 1) % PLAYLIST.length;

  return {
    serverTimeMs: nowMs,
    currentIndex,
    videoId: video.id + "-" + cycle,
    title: video.title,
    url: video.url,
    type: video.type,
    duration: video.duration,
    seekPosition,
    remainingSeconds: video.duration - seekPosition,
    nextIndex,
    nextVideo: PLAYLIST[nextIndex],
    playlistLength: PLAYLIST.length,
    totalLoopDuration: totalDuration
  };
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Cache-Control": "no-store"
    }
  });
}

export default {
  async fetch(request) {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type"
        }
      });
    }

    if (url.pathname === "/sync") {
      return json(computeSync(Date.now()));
    }

    if (url.pathname === "/playlist") {
      return json({
        playlist: PLAYLIST,
        count: PLAYLIST.length
      });
    }

    if (url.pathname === "/health") {
      return json({
        ok: true,
        channel: "RVTV",
        time: Date.now()
      });
    }

    return json({ error: "Not found" }, 404);
  }
};
