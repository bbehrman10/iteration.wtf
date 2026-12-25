/* Shared by the landing page and the full collection. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const base = new URL('.', document.currentScript.src);
  const asset = path => new URL(path, base).href;
  const repo = 'https://github.com/bbehrman10/Iteration-Audio';
  const library = document.body.dataset.view === 'audio';
  const local = location.protocol === 'file:';
  if (local) {
    document.querySelectorAll('a[href]').forEach(a => {
      if (a.protocol === 'file:' && a.pathname.endsWith('/')) a.pathname += 'index.html';
    });
  }
  bindDialog($('why'), document.querySelector('[data-why]'));
  if (document.body.dataset.view === 'install') return;
  const player = $('sound');
  const canvas = $('wave');
  const ctx = canvas.getContext('2d');
  const rows = [];
  const two = n => String(n).padStart(2, '0');
  const seconds = n => n.toFixed(1).padStart(4, '0');
  const selectedIndex = () => Math.max(0, tracks.findIndex(t => t.id.toLowerCase() === location.hash.slice(1).toLowerCase()));
  let index = 0, wet = true, sound, playing = false, revision = 0;
  let frame = 0, pendingTime = 0;

  function draw() {
    const {width, height} = canvas;
    const fraction = Math.max(0, Math.min(1, (pendingTime ?? player.currentTime) / sound.duration));
    ctx.clearRect(0, 0, width, height);
    const spacing = width / sound.bars.length;
    sound.bars.forEach((v, n) => {
      const h = Math.max(height * .025, height * v / 103);
      ctx.fillStyle = n * spacing < fraction * width ? '#fff1ce' : '#ff743b';
      ctx.fillRect(n * spacing, (height - h) / 2, spacing * .68, h);
    });
    ctx.fillStyle = '#faf6da';
    ctx.fillRect(fraction * (width - 2), 0, Math.max(2, width / 480), height);
    const elapsed = fraction * sound.duration;
    $('time').textContent = seconds(elapsed) + ' / ' + seconds(sound.duration);
    $('seek').value = Math.round(fraction * 1000);
    $('seek').setAttribute('aria-valuetext', elapsed.toFixed(1) + ' of ' + sound.duration.toFixed(1) + ' seconds');
  }
  function tick() {
    draw();
    if (playing) frame = requestAnimationFrame(tick);
  }
  function reflect() {
    $('play').classList.toggle('playing', playing);
    $('play').setAttribute('aria-label', (playing ? 'Pause ' : 'Play ') + tracks[index].name);
    rows.forEach(({row, pick, listen}, n) => {
      const active = n === index;
      row.classList.toggle('active', active);
      pick.setAttribute('aria-pressed', active);
      listen.classList.toggle('playing', active && playing);
      listen.setAttribute('aria-label', (active && playing ? 'Pause ' : 'Play ') + tracks[n].name);
    });
    cancelAnimationFrame(frame);
    tick();
  }
  function failure() {
    playing = false;
    $('error').textContent = 'Couldn’t play this clip. Check your connection and press play to retry.';
    reflect();
  }
  function start() {
    if (player.error) player.load();
    $('error').textContent = '';
    const request = ++revision;
    playing = true;
    player.play().catch(error => {
      if (request === revision && error.name !== 'AbortError') failure();
    });
    reflect();
  }
  function stop() {
    revision++;
    playing = false;
    player.pause();
    reflect();
  }
  function toggle() {
    if (playing) stop();
    else start();
  }
  function seek(t) {
    pendingTime = t;
    if (player.readyState >= 1) {
      player.currentTime = t;
      pendingTime = null;
    }
    draw();
  }
  function changeClip(useEffect, offset = 0, resume = playing) {
    revision++;
    const track = tracks[index];
    wet = useEffect;
    const reverse = track.id === 'ReverseLift';
    const label = wet ? track.wet : track.dry;
    sound = sounds[label];
    $('dry').textContent = reverse ? 'Swell' : 'Dry';
    $('wet').textContent = reverse ? 'Both' : 'FX';
    $('dry').setAttribute('aria-pressed', !wet);
    $('wet').setAttribute('aria-pressed', wet);
    $('mode').textContent = reverse ? (wet ? 'Both' : 'Swell') : (wet ? 'Effect' : 'Dry');
    $('patch').textContent = label + ' · ' + track.bpm + ' BPM';
    $('error').textContent = '';
    pendingTime = offset < sound.duration - .025 ? offset : 0;
    player.src = asset('sound/' + sound.file);
    player.load();
    if (resume) start();
    else stop();
  }
  function select(n, resume = playing, writeHash = true) {
    index = (n + tracks.length) % tracks.length;
    const track = tracks[index];
    $('position').textContent = two(index + 1) + ' / ' + two(tracks.length);
    $('current').textContent = track.name.toLowerCase();
    if (library) {
      if (writeHash) history.replaceState(null, '', '#' + track.id);
      $('feature').textContent = track.name;
      $('detail').textContent = track.info;
      $('how').href = repo + '/blob/main/Plugins/' + track.id + '/README.md';
      $('which').textContent = track.name.toLowerCase();
      $('example').textContent = track.id === 'ReverseLift'
        ? 'Switch between Swell and Both to hear how the reversed reverb meets the original chord.'
        : 'Use Dry and FX to compare “' + track.dry + '” with “' + track.wet + '” at ' + track.bpm + ' BPM.';
      $('device').alt = track.name + ' editor';
      $('device').src = asset('editors/' + track.id + '.webp');
      $('expand').setAttribute('aria-label', 'Enlarge the ' + track.name + ' editor');
    }
    changeClip(true, 0, resume);
  }

  player.addEventListener('loadedmetadata', () => {
    if (pendingTime !== null) seek(pendingTime);
  });
  player.addEventListener('ended', stop);
  player.addEventListener('pause', () => {
    if (player.paused && playing && !player.ended) stop();
  });
  player.addEventListener('error', () => { if (player.error) failure(); });
  $('play').onclick = toggle;
  $('prev').onclick = () => select(index - 1);
  $('next').onclick = () => select(index + 1);
  $('seek').oninput = event => seek(event.target.value / 1000 * sound.duration);
  $('dry').onclick = () => { if (wet) changeClip(false, pendingTime ?? player.currentTime); };
  $('wet').onclick = () => { if (!wet) changeClip(true, pendingTime ?? player.currentTime); };
  function volume() {
    const n = Number($('volume').value);
    player.volume = n / 100;
    $('dial').style.setProperty('--angle', (2.7 * n - 135) + 'deg');
    $('volume').setAttribute('aria-valuetext', n + '%');
  }
  $('volume').oninput = volume;
  volume();
  if (Math.abs(player.volume - .65) > .01) {
    $('volume').disabled = true;
    $('dial').title = 'Use your device volume controls';
    $('volume').value = 100;
    $('dial').style.setProperty('--angle', '135deg');
  }

  function bindDialog(dialog, open, before) {
    open.onclick = () => {
      if (before) before();
      dialog.showModal();
    };
    dialog.querySelector('button').onclick = () => dialog.close();
    dialog.addEventListener('click', e => {
      if (e.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close();
    });
  }
  if (library) {
    $('count').textContent = tracks.length + ' plug-ins';
    tracks.forEach((track, n) => {
      const row = document.createElement('div');
      row.className = 'row';
      const pick = document.createElement('button');
      pick.className = 'select';
      pick.innerHTML = '<span class="indexnum">' + two(n + 1) + '</span><span class="pname">' + track.name + '</span><span class="kind">' + track.type + '</span>';
      pick.onclick = () => {
        if (index !== n) select(n);
        if (matchMedia('(max-width:760px)').matches) {
          $('current').closest('.deck-zone').scrollIntoView({block:'center'});
          $('play').focus({preventScroll:true});
        }
      };
      const listen = document.createElement('button');
      listen.className = 'listen';
      listen.innerHTML = $('play').innerHTML;
      listen.onclick = () => index === n ? toggle() : select(n, true);
      row.append(pick, listen);
      $('rack').append(row);
      rows.push({row, pick, listen});
    });
    bindDialog($('zoom'), $('expand'), () => {
      const large = $('zoom').querySelector('img');
      large.alt = $('device').alt;
      large.src = $('device').src;
    });
    addEventListener('hashchange', () => {
      if (tracks.some(t => '#' + t.id.toLowerCase() === location.hash.toLowerCase())) select(selectedIndex(), playing, false);
    });
  } else {
    ['Warp12', 'ReverseLift', 'GrainOrbit'].forEach(id => {
      const item = tracks.find(t => t.id === id);
      const link = document.createElement('a');
      link.href = (local ? './audio/index.html#' : './audio/#') + item.id;
      link.innerHTML = '<img src="' + asset('editors/' + id + '.webp') + '" loading="lazy" alt=""><h3>' + item.name + '</h3><span>' + item.type + '</span>';
      $('teasers').append(link);
    });
  }
  select(library ? selectedIndex() : 0, false, false);
  new ResizeObserver(() => {
    const density = Math.max(2, devicePixelRatio || 1);
    canvas.width = canvas.clientWidth * density;
    canvas.height = canvas.clientHeight * density;
    draw();
  }).observe(canvas.parentElement);
  window.addEventListener('pagehide', stop);
})();
