// === VILLALBAS KÄRLEKSBEKÄNNELSE SOM ETT VACKERT ÖGONBLICK (elite_melee_villalba_karlek.js) ===
// Salt i kolan: medan resten av spelet är högljutt och absurt får hennes bekännelse stanna upp på riktigt.
//   • Sakta, varm gitarr-arpeggio och stråkpad (guarania-känsla, a-moll), som viker undan när hon talar.
//   • Hon talar långsammare, och scenen väntar in varje rad i stället för att rusa förbi.
//   • Mjukt ljus, kronblad och eldflugor, biobalkar – inget skojas bort.
//   • Så: musiken tvärstannar med ett nålskrap när Pombero frågar efter flaskan.
window.EliteMelee = window.EliteMelee || {};
(function () {
    'use strict';
    const EM = window.EliteMelee;
    if (!EM.startPomberoCanaSearchCutscene || !EM._VILLALBA_TEXT) return;
    const TAU = Math.PI * 2, SH = EM.POMB_SHIFT || 0;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const rnd = (i) => { const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); };

    // ───────────── musiken ─────────────
    let AC = null, M = null;
    function ac() { try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { return null; } return AC; }
    const HZ = (n) => 440 * Math.pow(2, (n - 69) / 12);
    // a-moll, 6/8: Am – Am/G – F – E7 – Am – Dm – E7 – Am (bastoner + brutet ackord)
    const ACK = [[57, [64, 69, 72]], [55, [62, 67, 71]], [53, [60, 65, 69]], [52, [59, 64, 68]], [57, [64, 69, 72]], [50, [62, 65, 69]], [52, [59, 64, 68]], [57, [64, 69, 72]]];
    const MEL = [76, 0, 74, 72, 0, 71, 69, 0, 0, 72, 0, 71, 68, 0, 0, 69, 0, 0];
    function pluck(c, dst, t, note, vol) {
        const o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter();
        o.type = 'triangle'; o2.type = 'sine'; o.frequency.value = HZ(note); o2.frequency.value = HZ(note) * 2.003;
        f.type = 'lowpass'; f.frequency.setValueAtTime(3200, t); f.frequency.exponentialRampToValueAtTime(500, t + 0.9);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);
        o.connect(f); o2.connect(f); f.connect(g); g.connect(dst); o.start(t); o2.start(t); o.stop(t + 1.6); o2.stop(t + 1.6);
    }
    function startaMusik() {
        const c = ac(); if (!c || M) return;
        const master = c.createGain(); master.gain.value = 0.0001; master.gain.linearRampToValueAtTime(0.34, c.currentTime + 3.5); master.connect(c.destination);
        const rev = c.createDelay(0.5); rev.delayTime.value = 0.23; const fb = c.createGain(); fb.gain.value = 0.38; const wet = c.createGain(); wet.gain.value = 0.35;
        rev.connect(fb); fb.connect(rev); rev.connect(wet); wet.connect(master);
        const bus = c.createGain(); bus.connect(master); bus.connect(rev);
        const oscs = [];
        // pad: två lätt förstämda stråkar på grundackordet, långsam attack
        const pad = c.createGain(); pad.gain.value = 0.04; const pf = c.createBiquadFilter(); pf.type = 'lowpass'; pf.frequency.value = 700; pad.connect(pf); pf.connect(master);
        [45, 52, 57, 60, 64].forEach((n, i) => { [-4, 5].forEach((d) => { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = HZ(n); o.detune.value = d; o.connect(pad); o.start(); oscs.push(o); }); });
        M = {}; M.osc = oscs;
        M.c = c; M.master = master; M.bus = bus; M.pad = pad; M.step = 0; M.next = c.currentTime + 0.4; M.duck = 1; M.on = true;
        // Musiken följer hennes känsla: rad 1 stilla, rad 2 stiger, rad 3 driver på, rad 4 når toppen (hjärtslag som skenar)
        const NIVA = { 1: { dt: 0.46, vol: 0.8, pad: 0.04, lp: 700, mel: false, hj: false }, 2: { dt: 0.40, vol: 1.0, pad: 0.06, lp: 1000, mel: true, hj: false },
                       3: { dt: 0.33, vol: 1.15, pad: 0.09, lp: 1500, mel: true, hj: true }, 4: { dt: 0.27, vol: 1.3, pad: 0.12, lp: 2200, mel: true, hj: true } };
        function kick(t, vol) { const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(95, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.16); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24); o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.28); }
        M.timer = setInterval(function () {
            if (!M || !M.on) return;
            const V = (window.EliteMelee && window.EliteMelee._villa) || {}, N = NIVA[clamp(V.line || 1, 1, 4)];
            M.pad.gain.value += (N.pad - M.pad.gain.value) * 0.05; pf.frequency.value += (N.lp - pf.frequency.value) * 0.05;
            while (M.next < c.currentTime + 0.25) {
                const st = M.step, bar = Math.floor(st / 6) % ACK.length, k = st % 6, a = ACK[bar], v = 0.12 * M.duck * N.vol;
                if (k === 0) pluck(c, bus, M.next, a[0], 0.2 * M.duck * N.vol);
                else if (k === 3 && (bar % 2 === 1)) pluck(c, bus, M.next, a[0] + 12, 0.1 * M.duck * N.vol);
                if (k !== 0) pluck(c, bus, M.next, a[1][(k - 1) % 3], v);
                const m = MEL[st % MEL.length]; if (m && N.mel && (Math.floor(st / 18) % 2 === 1 || (V.line || 1) >= 3)) pluck(c, bus, M.next + 0.01, m + ((V.line || 1) >= 4 ? 12 : 0), 0.15 * M.duck * N.vol);
                if (N.hj && (k === 0 || k === 3)) kick(M.next, 0.34 * M.duck * ((V.line || 1) >= 4 ? 1.2 : 0.8));
                M.step++; M.next += N.dt;
            }
            const R = window.ArkadRoster, speaking = !!(R && R.pratar && R.pratar());
            M.duck += ((speaking ? 0.55 : 1) - M.duck) * 0.08;
        }, 90);
    }
    function stoppaMusik(abrupt) {
        const m = M; if (!m) return; M = null; m.on = false; clearInterval(m.timer);
        const c = m.c, t = c.currentTime;
        try { m.master.gain.cancelScheduledValues(t); m.master.gain.setValueAtTime(m.master.gain.value, t); m.master.gain.linearRampToValueAtTime(0.0001, t + (abrupt ? 0.03 : 1.6)); } catch (e) { }
        setTimeout(function () { (m.osc || []).forEach(function (o) { try { o.stop(); } catch (e) { } }); }, abrupt ? 120 : 1800);
        if (abrupt) {   // nålen på skivan
            const n = c.createBufferSource(), b = c.createBuffer(1, c.sampleRate * 0.45, c.sampleRate), d = b.getChannelData(0);
            for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 1.4) * (0.6 + 0.4 * Math.sin(i / 40));
            n.buffer = b; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(3000, t); f.frequency.exponentialRampToValueAtTime(500, t + 0.4); f.Q.value = 0.9;
            const g = c.createGain(); g.gain.value = 0.55; n.connect(f); f.connect(g); g.connect(c.destination); n.start(t);
        }
    }
    EM._stoppaVillalbaMusik = stoppaMusik;

    // ───────────── scenen ─────────────
    const origStart = EM.startPomberoCanaSearchCutscene;
    EM.startPomberoCanaSearchCutscene = function () {
        stoppaMusik(false);
        const r = origStart.apply(this, arguments);
        if (this._villa && Array.isArray(this._pomberoEv)) {
            const self = this;
            this._villa.love = false;
            this._pomberoEv.push({ t: 40.4 + SH, run: function () { self._villa && (self._villa.love = true); self._villa && (self._villa.loveT0 = performance.now()); startaMusik(); } });
            this._pomberoEv.push({ t: 69.3 + SH, run: function () { if (self._villa) { self._villa.love = false; self._villa.cut = performance.now(); } stoppaMusik(true); } });
            this._pomberoEv.sort(function (a, b) { return a.t - b.t; });
        }
        return r;
    };
    // scenen väntar in varje replik medan hon talar (bara med inspelade röster)
    const origUpd = EM.updatePomberoCanaSearch;
    EM.updatePomberoCanaSearch = function () {
        const V = this._villa, T = this.pomberoSearchTimer;
        const r = origUpd.apply(this, arguments);
        const R = window.ArkadRoster;
        if (V && V.love && R && R.aktiv && R.pratar && R.pratar() && typeof T === 'number' && T >= 41.0 + SH && T < 67.8 + SH && !this.academicFreezeActive) this.pomberoSearchTimer = T;
        if (!V && M) stoppaMusik(false);
        return r;
    };

    // ───────────── bilden: ljus, kronblad, eldflugor, biobalkar ─────────────
    const origDraw = EM.drawPomberoCanaSearchScene;
    EM.drawPomberoCanaSearchScene = function (ctx, w, h, now) {
        const r = origDraw.apply(this, arguments);
        const V = this._villa;
        if (V && V.love) {
            const k = clamp((now - (V.loveT0 || now)) / 2500, 0, 1), tt = now / 1000;
            ctx.save();
            const vg = ctx.createRadialGradient(w * 0.5, h * 0.52, h * 0.25, w * 0.5, h * 0.52, h * 0.95);
            vg.addColorStop(0, 'rgba(255,170,120,' + 0.10 * k + ')'); vg.addColorStop(1, 'rgba(18,6,16,' + 0.62 * k + ')');
            ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);
            for (let i = 0; i < 26; i++) {          // eldflugor
                const x = (rnd(i) * w + Math.sin(tt * 0.5 + i) * 30) % w, y = h - ((tt * 14 * (0.4 + rnd(i + 4)) + rnd(i + 9) * h) % h);
                const a = (0.35 + 0.65 * Math.abs(Math.sin(tt * 1.3 + i))) * k;
                ctx.fillStyle = 'rgba(255,225,150,' + 0.8 * a + ')'; ctx.beginPath(); ctx.arc(x, y, 1.8 + rnd(i + 2) * 1.6, 0, TAU); ctx.fill();
                ctx.fillStyle = 'rgba(255,200,120,' + 0.16 * a + ')'; ctx.beginPath(); ctx.arc(x, y, 8, 0, TAU); ctx.fill();
            }
            for (let i = 0; i < 12; i++) {          // kronblad
                const ph = ((tt * 0.07 * (0.6 + rnd(i)) + rnd(i + 20)) % 1), x = ph * (w + 60) - 30 + Math.sin(tt + i) * 20, y = (rnd(i + 30) * h * 0.5) + ph * h * 0.7;
                ctx.save(); ctx.translate(x, y); ctx.rotate(tt * 0.8 + i); ctx.fillStyle = 'rgba(' + (210 + rnd(i) * 40 | 0) + ',70,110,' + 0.6 * k + ')'; ctx.beginPath(); ctx.ellipse(0, 0, 6, 3, 0, 0, TAU); ctx.fill(); ctx.restore();
            }
            const bar = 30 * k; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, bar); ctx.fillRect(0, h - bar, w, bar);
            ctx.restore();
        } else if (V && V.cut && now - V.cut < 140) { ctx.fillStyle = 'rgba(255,255,255,' + (0.8 * (1 - (now - V.cut) / 140)) + ')'; ctx.fillRect(0, 0, w, h); }
        return r;
    };
})();
