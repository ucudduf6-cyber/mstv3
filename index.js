
const BASE = "https://basepic.com/";

const MEDIA = {
  fun: [
    "Весёлая заставка",
    "b2dXhaLr/gemini_generated_video_8B3E9135-compressed.mp4",
    10, "bumper"
  ],
  serious: [
    "Серьёзная заставка",
    "QP3TPa7y/gemini_generated_video_5B0A70DE-compressed.mp4",
    10, "bumper"
  ],
  theft: [
    "Кража без правил",
    "vtNVZWEh/copy_92EC624E-D79E-4C6D-A1D5-BF32C69CED2D-compressed.mp4",
    533, "film"
  ],
  voice: [
    "Не мой голос",
    "N7ugP64Y/7449282153092-compressed.mp4",
    670, "film"
  ],
  office: [
    "Офис — 1 серия",
    "EqS2gLu6/OFIS-1-seria-RV-KINO_1080p-compressed.mp4",
    420, "series"
  ],
  happy: [
    "По следам счастья",
    "hQQqQNWL/copy_713D2E9D-8F82-4640-A335-8E2BD10468AB-compressed.mp4",
    1727, "film"
  ],
  phone: [
    "Современный телефон — 5 серий",
    "SRmEvZdJ/copy_4AF8A9B0-6B32-44B9-9D3E-2ABA5A6800F3-compressed.mp4",
    423, "series"
  ],
  visual: [
    "ВизуалПром",
    "dhSmbEug/copy_0A644C07-0473-406C-8259-6C28CAF13D00-compressed.mp4",
    31, "ad"
  ],
  rv: [
    "RVKINO.RU",
    "kVrn5CpW/gemini_generated_video_BBF6DBA4.mp4",
    10, "ad"
  ],
  context: [
    "КОНТЕКСТ",
    "wE4Zm6gU/gemini_generated_video_5576FD13.mp4",
    10, "ad"
  ]
};

const ORDER = [
  "fun", "theft", "rv",
  "serious", "voice", "context",
  "fun", "office", "visual",
  "serious", "happy", "rv",
  "fun", "phone"
];

const PLAYLIST = ORDER.map((key, index) => {
  const [title, path, duration, category] = MEDIA[key];

  return {
    id: key + "-" + index,
    index,
    title,
    name: title,
    url: BASE + path,
    duration,
    category,
    type: "mp4",
    vertical: key === "phone"
  };
});

const TOTAL = PLAYLIST.reduce(
  (sum, item) => sum + item.duration, 0
);

const EPOCH = Date.UTC(
  2026, 10, 30, 21, 0, 0
) / 1000;

function getSync(now = Date.now() / 1000) {
  const elapsed = now - EPOCH;

  const cycle = Math.floor(elapsed / TOTAL);

  let offset =
    ((elapsed % TOTAL) + TOTAL) % TOTAL;

  let index = 0;

  while (offset >= PLAYLIST[index].duration) {
    offset -= PLAYLIST[index].duration;
    index++;
  }

  const start = now - offset;
  const item = PLAYLIST[index];

  const current = {
    ...item,
    start,
    end: start + item.duration,
    startTime: start,
    endTime: start + item.duration
  };

  const nextIndex = (index + 1) % PLAYLIST.length;

  const next = {
    ...PLAYLIST[nextIndex],
    start: current.end,
    end: current.end + PLAYLIST[nextIndex].duration
  };

  return {
    ok: true,
    channel: "RVTV",
    live: true,
    current,
    video: current,
    currentVideo: current,
    currentIndex: index,
    index,
    offset,
    position: offset,
    seekPosition: offset,
    serverTime: now,
    serverTimeMs: now * 1000,
    totalDuration: TOTAL,
    cycle,
    startTime: start,
    endTime: current.end,
    next
  };
}

function getSchedule(now) {
  const sync = getSync(now);

  let index = sync.index;
  let start = sync.current.start;

  const result = [];

  while (start < now + 7 * 86400) {
    const item = PLAYLIST[index];
    const end = start + item.duration;

    result.push({
      ...item,
      start,
      end,
      startTime: start,
      endTime: end,
      startMs: start * 1000,
      endMs: end * 1000
    });

    start = end;
    index = (index + 1) % PLAYLIST.length;
  }

  return result;
}

const HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Cache-Control": "no-store, max-age=0"
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...HEADERS,
      "Content-Type": "application/json; charset=utf-8"
    }
  });
}

const HTML = `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>RVTV — прямой эфир</title>
<style>
*{box-sizing:border-box}
body{
  margin:0;
  background:#0b0b0b;
  color:#fff;
  font-family:system-ui,sans-serif
}
header{
  display:flex;
  align-items:center;
  justify-content:space-between;
  padding:22px;
  background:#151515;
  border-bottom:1px solid #292929
}
.brand{font-size:32px;font-weight:900}
.sub{font-size:13px;color:#aaa}
.live{color:#ff304f;font-weight:800}
main{max-width:1100px;margin:auto;padding:16px}
.player{
  position:relative;
  overflow:hidden;
  background:#000;
  border:1px solid #333;
  border-radius:18px;
  aspect-ratio:16/9
}
video{
  width:100%;
  height:100%;
  object-fit:contain;
  background:#000
}
.watermark{
  position:absolute;
  right:15px;
  top:12px;
  opacity:.65;
  font-weight:900;
  pointer-events:none
}
.buttons{
  display:flex;
  flex-wrap:wrap;
  gap:10px;
  margin:14px 0
}
button{
  border:1px solid #333;
  border-radius:12px;
  padding:14px 18px;
  background:#222;
  color:#fff;
  font-size:15px;
  cursor:pointer
}
.primary{background:#fff;color:#000;font-weight:800}
.card{
  background:#171717;
  border:1px solid #292929;
  border-radius:18px;
  padding:20px;
  margin:16px 0
}
.label{
  color:#ff304f;
  font-size:12px;
  font-weight:900;
  letter-spacing:2px
}
h2{margin:10px 0}
#status,#clock,#next{color:#aaa}
.progress{
  height:5px;
  background:#333;
  border-radius:5px;
  overflow:hidden;
  margin:20px 0
}
#bar{height:100%;background:#ff304f;width:0}
.program{
  padding:13px 0;
  border-bottom:1px solid #292929
}
.time{color:#aaa;font-size:13px}
select{
  background:#222;
  color:#fff;
  border:1px solid #444;
  border-radius:8px;
  padding:10px
}
</style>
</head>
<body>

<header>
<div>
<div class="brand">RVTV</div>
<div class="sub">Развлекательный телеканал</div>
</div>
<div>
<div id="live" class="live">ПОДКЛЮЧЕНИЕ</div>
<div id="clock"></div>
</div>
</header>

<main>

<div class="player" id="player">
<video id="video" autoplay muted playsinline preload="auto"></video>
<div class="watermark" id="watermark">RVTV</div>
</div>

<div class="buttons">
<button class="primary" id="sound">Смотреть со звуком</button>
<button id="full">На весь экран</button>
<button id="retry">Повторить подключение</button>
</div>

<div class="card">
<div class="label">СЕЙЧАС ПО ПРОГРАММЕ</div>
<h2 id="title">Подключение к эфиру</h2>
<div id="time"></div>
<div class="progress"><div id="bar"></div></div>
<p id="status"></p>
<div class="label">ДАЛЕЕ</div>
<h3 id="next"></h3>
</div>

<div class="card">
<h2>Телепрограмма</h2>
<p>Московское время</p>
<select id="day"></select>
<div id="schedule"></div>
</div>

</main>

<script>
const v = document.getElementById("video");
const el = id => document.getElementById(id);

let activeId = "";
let busy = false;
let latest = null;
let receivedAt = 0;
let scheduleData = [];

function time(ts) {
  return new Date(ts * 1000).toLocaleTimeString(
    "ru-RU",
    {
      timeZone:"Europe/Moscow",
      hour:"2-digit",
      minute:"2-digit"
    }
  );
}

function dateKey(ts) {
  return new Date(ts * 1000).toLocaleDateString(
    "en-CA",
    {timeZone:"Europe/Moscow"}
  );
}

function showClock() {
  el("clock").textContent =
    new Date().toLocaleTimeString("ru-RU",{
      timeZone:"Europe/Moscow"
    }) + " МСК";
}

function targetPosition() {
  if (!latest) return 0;

  return latest.offset +
    (performance.now() - receivedAt) / 1000;
}

function seek() {
  if (!latest || !Number.isFinite(v.duration)) return;

  v.currentTime = Math.max(
    0,
    Math.min(targetPosition(), v.duration - 0.1)
  );
}

async function update() {
  if (busy) return;
  busy = true;

  try {
    const response = await fetch("/sync",{
      cache:"no-store"
    });

    if (!response.ok) throw new Error("API");

    const s = await response.json();

    latest = s;
    receivedAt = performance.now();

    el("title").textContent = s.current.title;
    el("next").textContent =
      time(s.next.start) + " — " + s.next.title;

    el("time").textContent =
      time(s.current.start) + " — " +
      time(s.current.end) + " МСК";

    el("bar").style.width =
      (s.offset / s.current.duration * 100) + "%";

    el("watermark").style.display =
      s.current.category === "bumper" ?
      "none" : "block";

    if (activeId !== s.current.id) {
      activeId = s.current.id;

      v.src = s.current.url;
      v.load();

    } else if (
      v.readyState >= 1 &&
      Math.abs(v.currentTime - targetPosition()) > 3
    ) {
      seek();
    }

    if (v.readyState >= 2 && v.paused) {
      v.play().catch(() => {});
    }

  } catch (error) {
    el("live").textContent = "НЕТ СИГНАЛА";
    el("status").textContent =
      "Ошибка подключения. Повторяем запрос.";
  } finally {
    busy = false;
  }
}

v.addEventListener("loadedmetadata", () => {
  seek();
  v.play().catch(() => {});
});

v.addEventListener("playing", () => {
  el("live").textContent = "● В ЭФИРЕ";
  el("status").textContent = "";
});

v.addEventListener("waiting", () => {
  el("status").textContent = "Загрузка видео...";
});

v.addEventListener("error", () => {
  activeId = "";
  el("live").textContent = "НЕТ СИГНАЛА";
  el("status").textContent =
    "Видео недоступно. Повторяем подключение.";
});

v.addEventListener("ended", () => {
  update();
});

el("sound").onclick = () => {
  v.muted = false;
  v.play().catch(() => {});
};

el("retry").onclick = () => {
  activeId = "";
  update();
};

el("full").onclick = () => {
  if (el("player").requestFullscreen) {
    el("player").requestFullscreen().catch(() => {});
  } else if (v.webkitEnterFullscreen) {
    v.webkitEnterFullscreen();
  }
};

function renderSchedule() {
  const selected = el("day").value;

  const items = scheduleData.filter(
    item => dateKey(item.start) === selected
  );

  el("schedule").replaceChildren(
    ...items.map(item => {
      const row = document.createElement("div");
      row.className = "program";

      const t = document.createElement("div");
      t.className = "time";
      t.textContent = time(item.start);

      const title = document.createElement("div");
      title.textContent = item.title;

      row.append(t,title);
      return row;
    })
  );
}

async function loadSchedule() {
  try {
    const response = await fetch("/schedule",{
      cache:"no-store"
    });

    if (!response.ok) throw new Error("Schedule");

    scheduleData = await response.json();

    const previous = el("day").value;

    const days = [
      ...new Set(scheduleData.map(
        item => dateKey(item.start)
      ))
    ].slice(0,7);

    el("day").replaceChildren(
      ...days.map(day => {
        const option = document.createElement("option");
        option.value = day;
        option.textContent = day;
        return option;
      })
    );

    if (days.includes(previous)) {
      el("day").value = previous;
    }

    renderSchedule();

  } catch (error) {
    el("schedule").textContent =
      "Расписание временно недоступно.";
  }
}

el("day").onchange = renderSchedule;

document.addEventListener("visibilitychange", () => {
  if (!document.hidden) update();
});

showClock();
update();
loadSchedule();

setInterval(showClock,1000);
setInterval(update,5000);
setInterval(loadSchedule,60000);

</script>
</body>
</html>`;

export default {
  async fetch(request) {
    const path = new URL(request.url).pathname;
    const now = Date.now() / 1000;

    if (request.method === "OPTIONS") {
      return new Response(null,{
        status:204,
        headers:HEADERS
      });
    }

    if (path === "/" || path === "/index.html") {
      return new Response(HTML,{
        headers:{
          ...HEADERS,
          "Content-Type":"text/html; charset=utf-8"
        }
      });
    }

    if (path === "/sync" || path === "/api/sync") {
      return json(getSync(now));
    }

    if (path === "/playlist" || path === "/api/playlist") {
      return json(PLAYLIST);
    }

    if (path === "/schedule" || path === "/api/schedule") {
      return json(getSchedule(now));
    }

    if (path === "/health") {
      return json({
        ok:true,
        channel:"RVTV",
        totalDuration:TOTAL,
        items:PLAYLIST.length,
        timezone:"Europe/Moscow"
      });
    }

    return json({error:"Not found"},404);
  }
};
