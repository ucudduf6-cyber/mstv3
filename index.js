
const base = 'https://basepic.com/';

const media = {
  fun: ['Весёлая заставка', 'b2dXhaLr/gemini_generated_video_8B3E9135-compressed.mp4', 10, 'bumper'],
  serious: ['Серьёзная заставка', 'QP3TPa7y/gemini_generated_video_5B0A70DE-compressed.mp4', 10, 'bumper'],
  theft: ['Кража без правил', 'vtNVZWEh/copy_92EC624E-D79E-4C6D-A1D5-BF32C69CED2D-compressed.mp4', 533, 'film'],
  voice: ['Не мой голос', 'N7ugP64Y/7449282153092-compressed.mp4', 670, 'film'],
  office: ['Офис — серия 1', 'EqS2gLu6/OFIS-1-seria-RV-KINO_1080p-compressed.mp4', 420, 'series'],
  happy: ['По следам счастья', 'hQQqQNWL/copy_713D2E9D-8F82-4640-A335-8E2BD10468AB-compressed.mp4', 1727, 'film'],
  phone: ['Современный телефон — 5 серий', 'SRmEvZdJ/copy_4AF8A9B0-6B32-44B9-9D3E-2ABA5A6800F3-compressed.mp4', 423, 'series'],
  visual: ['ВизуалПром', 'dhSmbEug/copy_0A644C07-0473-406C-8259-6C28CAF13D00-compressed.mp4', 31, 'ad'],
  rv: ['RVKINO.RU', 'kVrn5CpW/gemini_generated_video_BBF6DBA4.mp4', 10, 'ad'],
  context: ['КОНТЕКСТ', 'wE4Zm6gU/gemini_generated_video_5576FD13.mp4', 10, 'ad']
};

const playlist = [
  'fun',
  'theft',
  'rv',
  'serious',
  'voice',
  'context',
  'fun',
  'office',
  'visual',
  'serious',
  'happy',
  'rv',
  'fun',
  'phone'
].map((key, i) => {
  const [title, path, duration, category] = media[key];

  return {
    id: key + '-' + i,
    title,
    url: base + path,
    duration,
    type: 'mp4',
    category
  };
});

const total = playlist.reduce(
  (s, v) => s + v.duration, 0
);

const epoch = Date.UTC(
  2026, 10, 30, 21, 0, 0
) / 1000;

function sync(now = Date.now() / 1000) {
  let p = ((now - epoch) % total + total) % total;
  let i = 0;

  while (p >= playlist[i].duration) {
    p -= playlist[i++].duration;
  }

  return {
    current: playlist[i],
    video: playlist[i],
    currentVideo: playlist[i],
    currentIndex: i,
    index: i,
    seekPosition: p,
    offset: p,
    position: p,
    serverTime: now,
    totalDuration: total,
    next: playlist[(i + 1) % playlist.length]
  };
}

const html = `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>RVTV — прямой эфир</title>
<style>
body {
  background: #101010;
  color: white;
  font: 16px system-ui;
  margin: 20px;
}
main {
  max-width: 1000px;
  margin: auto;
}
video {
  width: 100%;
  aspect-ratio: 16/9;
  background: black;
}
b {
  color: #ff5252;
}
button {
  padding: 12px;
}
li {
  padding: 5px;
}
</style>
</head>
<body>
<main>
<h1>RVTV <b>● ЭФИР</b></h1>

<video id="v" playsinline controls autoplay muted></video>

<button id="play">Смотреть со звуком</button>

<h2 id="title"></h2>
<p id="status"></p>

<h3>Телепрограмма (Москва)</h3>
<ul id="schedule"></ul>
</main>

<script>
const v = document.getElementById('v');
const status = document.getElementById('status');

let current = '';
let busy = false;

async function update() {
  if (busy) return;
  busy = true;

  try {
    const r = await fetch('/sync', {
      cache: 'no-store'
    });

    if (!r.ok) throw Error();

    const s = await r.json();

    document.getElementById('title').textContent =
      s.current.title;

    let target = s.offset;

    if (current !== s.current.id) {
      current = s.current.id;
      v.src = s.current.url;

      v.onloadedmetadata = () => {
        v.currentTime = Math.min(
          target,
          Math.max(0, v.duration - .2)
        );

        v.play().catch(() => {});
      };

    } else if (
      v.readyState > 0 &&
      Math.abs(v.currentTime - target) > 3
    ) {
      v.currentTime = Math.min(
        target,
        Math.max(0, v.duration - .2)
      );
    }

    status.textContent = '';

  } catch (e) {
    status.textContent =
      'Ошибка синхронизации. Повторяем подключение.';
  } finally {
    busy = false;
  }
}

v.onerror = () => {
  status.textContent =
    'Видео недоступно. Повторяем подключение.';
  current = '';
};

document.getElementById('play').onclick = () => {
  v.muted = false;
  v.play().catch(() => {});
  update();
};

async function schedule() {
  try {
    let r = await fetch('/schedule');
    let a = await r.json();

    document.getElementById('schedule')
      .replaceChildren(
        ...a.slice(0, 30).map(x => {
          let li = document.createElement('li');

          li.textContent =
            new Date(x.start * 1000)
            .toLocaleString('ru-RU', {
              timeZone: 'Europe/Moscow'
            }) + ' — ' + x.title;

          return li;
        })
      );

  } catch {}
}

update();
schedule();

setInterval(update, 2000);
setInterval(schedule, 60000);
</script>
</body>
</html>`;

export default {
  async fetch(request) {
    const path = new URL(request.url).pathname;

    const headers = {
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'no-store'
    };

    const json = (data, status = 200) =>
      Response.json(data, {
        status,
        headers
      });

    if (path === '/') {
      return new Response(html, {
        headers: {
          ...headers,
          'Content-Type': 'text/html; charset=utf-8'
        }
      });
    }

    if (path === '/sync') {
      return json(sync());
    }

    if (path === '/playlist') {
      return json(playlist);
    }

    if (path === '/health') {
      return json({
        ok: true,
        totalDuration: total
      });
    }

    if (path === '/schedule') {
      let now = Date.now() / 1000;
      let s = sync(now);
      let start = now - s.offset;
      let i = s.index;
      let out = [];

      while (start < now + 7 * 86400) {
        let v = playlist[i];

        out.push({
          title: v.title,
          start,
          end: start + v.duration,
          category: v.category
        });

        start += v.duration;
        i = (i + 1) % playlist.length;
      }

      return json(out);
    }

    return json({
      error: 'Not found'
    }, 404);
  }
};
