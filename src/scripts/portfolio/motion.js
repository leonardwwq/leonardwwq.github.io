let maskPoints;
export function mountMotion({ t, swipe, find, reduced, dispose }) {
  let THREE, createRig;
  const hood = find('.portrait'),
    deck = find('.deck8');
  if (!deck && !hood) return dispose;
  let clean = [],
    redraw = [];
  const prior = dispose;
  const watch = new MutationObserver(() => redraw.forEach((f) => f()));
  watch.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  const noFX = () => document.body.classList.contains('noFX') || reduced.matches;
  const tear = (f) => clean.push(f);
  const listen = (el, k, fn, opt) => {
    el.addEventListener(k, fn, opt);
    tear(() => el.removeEventListener(k, fn, opt));
  };

  // Keep the poster and controls usable while the GPU code loads.
  let alive = true,
    pending = false;
  tear(() => {
    alive = false;
  });
  async function load() {
    if (pending || noFX()) return;
    pending = true;
    try {
      const [lib, machines] = await Promise.all([import('./graphics'), import('./machines')]);
      if (!alive) return;
      THREE = lib;
      createRig = () => machines.createMachines(THREE, createRenderer);
      redraw.forEach((f) => f());
      if (!hood) return;
      // Each point stores two little-endian 16-bit coordinates and RGB.
      if (!maskPoints) {
        const response = await fetch('/visuals/signal.bin');
        if (!response.ok) return;
        const bytes = new Uint8Array(await response.arrayBuffer());
        if (bytes.length !== 39500 * 7) return;
        maskPoints = bytes;
      }
      if (alive) mountMask(hood, { listen, tear, noFX, redraw });
    } catch (err) {
      console.warn('Using static artwork', err);
    }
  }
  redraw.push(load);
  load();
  if (deck) mountDeck(deck, { listen, tear, noFX, redraw });
  return () => {
    watch.disconnect();
    clean.forEach((f) => f());
    prior();
  };
  function createRenderer() {
    const T = THREE;
    if (!T) return null;
    try {
      let renderer = new T.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
        premultipliedAlpha: true,
      });
      renderer.setClearColor(0, 0);
      renderer.domElement.setAttribute('aria-hidden', 'true');
      return renderer;
    } catch (err) {
      return null;
    }
  }
  function mountMask(hood, { listen, tear, noFX, redraw }) {
    const T = THREE,
      face = hood.querySelector('img'),
      h = hood.parentNode;
    let match = matchMedia('(max-width:720px)'),
      canvas,
      renderer,
      scene,
      camera,
      points,
      mat,
      frame = 0,
      started = 0,
      hold = null,
      progress = 0,
      last = 0,
      amount = 0,
      failed = false,
      flags = false;
    hood.removeAttribute('aria-hidden');
    hood.querySelectorAll('img').forEach((el) => (el.draggable = false));
    let ring = document.createElement('span');
    ring.className = 'press15';
    ring.ariaHidden = 'true';
    hood.append(ring);
    const origins = maskPoints;
    function setup() {
      if (renderer) return true;
      if (failed) return false;
      renderer = createRenderer();
      if (!renderer) {
        failed = true;
        prepare();
        return false;
      }
      canvas = renderer.domElement;
      canvas.className = 'vortex15';
      hood.append(canvas);
      listen(canvas, 'webglcontextlost', () => {
        failed = true;
        stop();
        prepare();
      });
      scene = new T.Scene();
      camera = new T.OrthographicCamera(-0.5, 0.5, 0.5, -0.5, 0.01, 5);
      camera.position.z = 2;
      let sheet = document.createElement('canvas');
      sheet.width = 556;
      sheet.height = 376;
      let ctx = sheet.getContext('2d', { willReadFrequently: true });
      ctx.scale(4, 4);
      for (let d of [
        'M44 19L63 0H91L135 44L91 88H60L36 64H57L67 74H85L115 44L85 14H69L64 19Z',
        'M0 26H33L38 44L50 27H60L65 44L79 25H95L70 58H58L53 43L42 58H27L21 37Z',
        'M82 49H100L138 89H117Z',
      ])
        ctx.fill(new Path2D(d));
      let pixels = ctx.getImageData(0, 0, 556, 376).data;
      let count = match.matches ? 20200 : 39500;
      let from = new Float32Array(count * 3),
        colors = new Float32Array(count * 3),
        to = new Float32Array(count * 3),
        rnd = new Float32Array(count * 4);
      let seed = 170003,
        r = () => (seed = (seed * 16807) % 2147483647) / 2147483647,
        at = (i) => origins[i];
      for (let k = 0; k < count; k++) {
        let i = k * 3,
          j = k * 7,
          v = k * 4,
          x = (at(j) + 256 * at(j + 1)) / 65535,
          y = (at(j + 2) + 256 * at(j + 3)) / 65535;
        from[i] = x - 0.5;
        from[i + 1] = 0.5 - y;
        from[i + 2] = (r() - 0.5) * 0.16;
        let rr = at(j + 4),
          gg = at(j + 5),
          bb = at(j + 6),
          lum = Math.max(rr, gg, bb);
        colors[i] = rr / 255;
        colors[i + 1] = gg / 255;
        colors[i + 2] = bb / 255;
        let a, b;
        do {
          a = r();
          b = r();
        } while (!pixels[4 * (((a * 556) | 0) + 556 * ((b * 376) | 0)) + 3]);
        to[i] = a - 0.5;
        to[i + 1] = ((0.5 - b) * 94) / 139;
        to[i + 2] = (r() - 0.5) * 0.015;
        rnd[v] = r();
        rnd[v + 1] = r();
        rnd[v + 2] = r();
        rnd[v + 3] = r();
      }
      let g = new T.BufferGeometry();
      for (let [k, a, s] of [
        ['position', from, 3],
        ['ink', colors, 3],
        ['goal', to, 3],
        ['seed', rnd, 4],
      ])
        g.setAttribute(k, new T.BufferAttribute(a, s));
      mat = new T.ShaderMaterial({
        uniforms: {
          phase: { value: 0 },
          clock: { value: 0 },
          resolution: { value: 1 },
          mobile: { value: 0 },
        },
        vertexShader: `
 attribute vec3 ink,goal;
 attribute vec4 seed;
 uniform float phase,clock,resolution,mobile;
 varying vec3 glow;varying float strength;
 void main(){
 float l=max(ink.r,max(ink.g,ink.b));
 float az=atan(position.y,position.x);
 float delay=seed.y*.085+(.5-position.x)*.22;
 float p=smoothstep(delay,.835+delay*.49,phase);
 float energy=sin(3.1415926*p);
 float pack=smoothstep(.32,1.,p);
 vec3 dst=goal*mix(.78,.71,mobile)+vec3(-.016,.043+.105*mobile,0.);
 float arm=floor(5.*seed.z);
 float u=fract(seed.w*.68+position.y*.35+position.x*.21+.19);
 float lane=seed.x-.5;
 float chaos=step(.84,seed.y);
 float haze=(.016+chaos*.155)*lane;
 float radius=.035+.47*u+haze;
 float a=arm*1.256637+4.7*u+phase*4.8+seed.x*.19+sin(u*7.+arm)*.31+chaos*seed.z*.9;
 vec3 spiral=vec3(cos(a)*radius,sin(a)*radius*.82+mobile*.087,.42*sin(u*3.+arm*2.+phase*4.));
 spiral.x+=.065*sin(arm+u*5.7);
 spiral.y+=.05+lane*.018;
 float combine=smoothstep(.045,.46,p);
 float resolve=smoothstep(.53,.96,p);
 vec3 pt=mix(mix(position,spiral,combine),dst,resolve);
 pt.z+=energy*(seed.x-.5)*.18;
 pt.xy*=1./(1.-pt.z*energy*.33);
 pt.y+=pack*.0021*sin(7.*pt.x+3.*clock+seed.w*4.);
 float stray=step(.95,seed.z);
 pt.xy+=pack*stray*vec2(cos(a+clock*.5),sin(a+clock*.5))*(.03+seed.x*.17);
 vec3 ice=vec3(.025,.88,.99);
 vec3 lemon=vec3(.985,1.,.11);
 vec3 spark=mix(ice,lemon,step(3.5,arm));
 vec3 dest=mix(lemon,vec3(.67,.99,1.),step(.915,seed.w));
 glow=mix(mix(ink,spark,smoothstep(.0,.36,p)*.87),dest,pack);
 strength=mix(.09+.81*pow(l,.7),.15+seed.x*.47,smoothstep(.0,.23,p));
 strength=mix(strength,.35+.36*seed.x,pack);
 strength*=1.-.47*energy*energy;
 strength*=mix(1.,.42+.25*sin(5.*clock+seed.x*38.),stray*pack);
 gl_Position=vec4(pt.xy*1.48,0.,1.);
 gl_PointSize=resolution*(.68+seed.z*.86+energy*seed.w*.34+pack*.3);
 }`,
        fragmentShader: `varying vec3 glow;varying float strength;
 void main(){vec2 uv=gl_PointCoord-.5;float falloff=1.-smoothstep(.27,.51,length(uv));gl_FragColor=vec4(glow,strength*falloff);}`,
        transparent: true,
        blending: T.AdditiveBlending,
        depthTest: false,
        depthWrite: false,
      });
      points = new T.Points(g, mat);
      points.frustumCulled = false;
      scene.add(points);
      size();
      return true;
    }
    function size() {
      if (!renderer) return;
      let base = hood.offsetWidth,
        ratio = Math.min(devicePixelRatio, 1.8, 1250 / (base * 1.351));
      renderer.setPixelRatio(ratio);
      renderer.setSize(base * 1.351, base * 1.351, false);
      mat.uniforms.resolution.value = Math.max(1.65, (base * ratio) / (match.matches ? 215 : 278));
      mat.uniforms.mobile.value = +match.matches;
    }
    function paint(now) {
      frame = 0;
      if (noFX() || failed || !hood.isConnected || document.hidden) {
        stop();
        return;
      }
      let dt = last ? Math.min(170, now - last) : 16;
      last = now;
      progress = Math.min(1, Math.max(0, progress + ((hold ? 1 : -1) * dt) / (hold ? 1040 : 815)));
      if (progress <= 0) {
        stop();
        return;
      }
      hood.style.setProperty('--fade15', Math.max(0, 1 - progress * 3.35));
      canvas.style.opacity = Math.min(1, progress * 6.5);
      mat.uniforms.phase.value = progress;
      mat.uniforms.clock.value = (now - started) / 1000;
      renderer.render(scene, camera);
      frame = requestAnimationFrame(paint);
    }
    function press(e) {
      if (hold || noFX() || failed) return;
      let key = e.type === 'keydown';
      if (key ? ![' ', 'Enter'].includes(e.key) || e.repeat : !e.isPrimary || e.button !== 0) return;
      if (key) e.preventDefault();
      let box = hood.getBoundingClientRect();
      hold = { id: key ? -1 : e.pointerId, x: e.clientX || 0, y: e.clientY || 0 };
      ring.style.left = (key ? box.width * 0.35 : e.clientX - box.left) + 'px';
      ring.style.top = (key ? box.height * 0.38 : e.clientY - box.top) + 'px';
      hood.classList.add('charging15');
      let pending = hold;
      hold.delay = setTimeout(
        () => {
          if (!hold || hold !== pending || noFX()) return;
          if (!setup()) {
            stop();
            return;
          }
          hold.fired = true;
          hood.classList.add('morph15');
          hood.classList.remove('charging15');
          hood.setAttribute('aria-pressed', 'true');
          if (!frame) {
            started = performance.now();
            last = 0;
            frame = requestAnimationFrame(paint);
          }
        },
        progress > 0 ? 0 : 330,
      );
    }
    function release(e) {
      if (!hold || (e && e.pointerId !== undefined && hold.id !== e.pointerId)) return;
      clearTimeout(hold.delay);
      hold = null;
      hood.classList.remove('charging15');
      hood.setAttribute('aria-pressed', 'false');
    }
    function stop() {
      release();
      cancelAnimationFrame(frame);
      frame = last = progress = 0;
      hood.classList.remove('morph15', 'charging15');
      hood.style.removeProperty('--fade15');
      if (canvas) canvas.style.opacity = 0;
    }
    function prepare() {
      const ok = !noFX() && !failed;
      hood.tabIndex = ok ? 0 : -1;
      if (ok) {
        hood.setAttribute('role', 'button');
        hood.setAttribute(
          'aria-label',
          t('按住面罩，粒子聚成 WQ。松开还原。', 'Hold mask to form WQ. Release to restore.'),
        );
        hood.setAttribute('aria-pressed', 'false');
      } else {
        stop();
        hood.removeAttribute('role');
        hood.removeAttribute('aria-label');
        hood.removeAttribute('aria-pressed');
      }
    }
    prepare();
    redraw.push(prepare);
    listen(hood, 'pointerdown', press);
    listen(hood, 'keydown', press);
    listen(window, 'keyup', (e) => {
      if (hold?.id === -1 && ['Enter', ' '].includes(e.key)) release();
    });
    listen(
      window,
      'pointermove',
      (e) => {
        if (
          hold &&
          e.pointerId === hold.id &&
          !hold.fired &&
          Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > 12
        )
          release();
      },
      { passive: true },
    );
    for (let k of ['pointerup', 'pointercancel']) listen(window, k, release);
    listen(hood, 'contextmenu', (e) => {
      if (!noFX()) e.preventDefault();
    });
    listen(hood, 'blur', () => {
      if (hold?.id === -1) release();
    });
    listen(window, 'blur', stop);
    listen(document, 'visibilitychange', stop);
    let ro = new ResizeObserver(size);
    ro.observe(hood);
    let io = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) stop();
    });
    io.observe(hood);
    tear(() => {
      stop();
      ro.disconnect();
      io.disconnect();
      points?.geometry.dispose();
      mat?.dispose();
      renderer?.dispose();
      renderer?.forceContextLoss();
    });
  }

  function mountDeck(deck, { listen, tear, noFX, redraw }) {
    let bar = deck.querySelector('.hub15'),
      tabs = bar.querySelectorAll('.project15'),
      slides = deck.querySelector('.slides8'),
      cards = [...slides.querySelectorAll('.feat')],
      posters = cards.map((c) => c.querySelector('.poster')),
      frames = cards.map((c) => c.querySelector('.device'));
    let selected = Number(deck.dataset.pos),
      position = selected,
      raf = 0,
      prev = 0,
      delta = 0,
      active = false,
      gfx = null,
      failed = false,
      ro,
      tx = 0,
      ty = 0,
      lastPointer = 0;
    const notify = () => {
      tabs.forEach((btn, i) => btn.setAttribute('aria-pressed', i === selected));
      deck.dataset.pos = selected;
      cards[selected].classList.add('in');
    };
    function setup() {
      if (!THREE || gfx || failed || noFX()) return;
      try {
        gfx = createRig();
        if (!gfx) {
          failed = true;
          return;
        }
        listen(gfx.renderer.domElement, 'webglcontextlost', () => {
          failed = true;
          deck.classList.remove('rig15');
          cancelAnimationFrame(raf);
        });
        gfx.renderer.domElement.className = 'render15';
        deck.classList.add('rig15');
      } catch (e) {
        console.warn(e);
        failed = true;
        deck.classList.remove('rig15');
      }
    }
    function draw(t) {
      raf = 0;
      if (!active || failed || noFX() || document.hidden || !deck.isConnected) return;
      if (!gfx) setup();
      if (!gfx || failed) return;
      const frame = frames[selected];
      if (!frame.contains(gfx.renderer.domElement)) frame.append(gfx.renderer.domElement);
      let dt = prev ? Math.max(0, Math.min(135, t - prev)) : 0;
      prev = t;
      if (position !== selected) {
        position += Math.sign(selected - position) * Math.min(Math.abs(selected - position), dt / 1410);
      }
      const width = frame.clientWidth,
        height = frame.clientHeight;
      if (width && height) gfx.draw(width, height, position, t, tx, ty);
      deck.classList.toggle('turn15', position !== selected);
      if (position !== selected || t - lastPointer < 900) raf = requestAnimationFrame(draw);
      else
        raf =
          setTimeout(() => {
            raf = 0;
            prev = 0;
            wake();
          }, 90) * -1;
    }
    function pause() {
      if (raf < 0) clearTimeout(-raf);
      else cancelAnimationFrame(raf);
      raf = prev = 0;
    }
    function wake() {
      if (!active || failed || noFX() || document.hidden) return;
      if (raf < 0) {
        clearTimeout(-raf);
        raf = 0;
      }
      if (!raf) raf = requestAnimationFrame(draw);
    }
    function moveTo(i) {
      if (i === selected) return;
      selected = i;
      notify();
      if (!active || failed || noFX()) position = selected;
      if (gfx && active && !noFX() && !failed) {
        let el = gfx.renderer.domElement;
        frames[selected].append(el);
        deck.classList.add('turn15');
      }
      let el = cards[i].querySelector('.info');
      if (!noFX())
        el.animate(
          [
            { opacity: 0.38, translate: '0 7px' },
            { opacity: 1, translate: '0 0' },
          ],
          { duration: 290, easing: 'ease-out' },
        );
      tx = ty = 0;
      wake();
    }
    function refresh() {
      if (noFX()) {
        pause();
        position = selected;
        deck.classList.remove('rig15', 'turn15');
      } else {
        if (gfx && !failed) deck.classList.add('rig15');
        wake();
      }
    }
    redraw.push(refresh);
    tabs.forEach((btn, i) => (btn.onclick = () => moveTo(i)));
    swipe(slides, bar, (d) => moveTo((selected + 2 + d) % 2));
    listen(bar, 'keydown', (e) => {
      if (['ArrowRight', 'ArrowLeft'].includes(e.key)) {
        e.preventDefault();
        moveTo(1 - selected);
        tabs[selected].focus({ preventScroll: true });
      }
    });
    posters.forEach((a, i) => {
      listen(a, 'pointermove', (e) => {
        if (e.pointerType !== 'mouse' || i !== selected) return;
        let b = a.getBoundingClientRect();
        tx = (2 * (e.clientX - b.left)) / b.width - 1;
        ty = (2 * (e.clientY - b.top)) / b.height - 1;
        lastPointer = performance.now();
        wake();
      });
      listen(a, 'pointerleave', () => {
        tx = ty = 0;
        lastPointer = performance.now();
        wake();
      });
    });
    listen(document, 'visibilitychange', () => {
      if (document.hidden) pause();
      else wake();
    });
    let io = new IntersectionObserver(
      (es) => {
        active = es[0].isIntersecting;
        if (active) wake();
        else {
          pause();
          position = selected;
        }
      },
      { rootMargin: '110px 0px' },
    );
    io.observe(slides);
    ro = new ResizeObserver(wake);
    ro.observe(slides);
    notify();
    tear(() => {
      pause();
      io.disconnect();
      ro.disconnect();
      gfx?.dispose();
    });
  }
}
