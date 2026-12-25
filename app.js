(function () {
  'use strict';
  var C = window.DONOR_CONFIG, DATA = window.DONOR_DATA, TXT = window.I18N;
  var SHEETJS = 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';
  var COLORS = { completed: '#12935f', ongoing: '#e8a317', planned: '#5b7fd6' };
  var STATUSES = ['completed', 'ongoing', 'planned'];
  var $ = function (s) { return document.querySelector(s); };

  /* ---------- state ---------- */
  var lang = initialLang();
  var DEFAULT_PROV = { lo: 'ຜົ້ງສາລີ', en: 'Phongsaly' };
  var state = { province: 'all', district: 'all', status: 'all', q: '', selected: null };
  function normalize(D) {   // older data (built-in sample) has no provinces: give everything one default province
    if (!D.provinces || !D.provinces.length) D.provinces = [{ id: 'default', lo: DEFAULT_PROV.lo, en: DEFAULT_PROV.en }];
    var pid = D.provinces[0].id;
    D.districts.forEach(function (d) { if (!d.province) d.province = pid; });
    D.villages.forEach(function (v) { if (!v.province) { var d = D.districts.filter(function (x) { return x.id === v.district; })[0]; v.province = d ? d.province : pid; } });
    return D;
  }
  DATA = normalize(DATA);
  var mapApi = null;

  function initialLang() {
    var p = new URLSearchParams(location.search).get('lang');
    if (p === 'lo' || p === 'en') return p;
    try { var s = localStorage.getItem('donormap-lang'); if (s === 'lo' || s === 'en') return s; } catch (e) {}
    return (navigator.language || '').toLowerCase().indexOf('lo') === 0 ? 'lo' : 'lo'; // Lao by default
  }
  function t(k, vars) {
    var s = (TXT[lang] && TXT[lang][k]) || TXT.en[k] || k;
    if (vars) for (var v in vars) s = s.replace('{' + v + '}', vars[v]);
    return s;
  }
  function vname(v) { return lang === 'lo' ? v.lo : v.en; }
  function dist(id) { return DATA.districts.filter(function (d) { return d.id === id; })[0]; }
  function prov(id) { return DATA.provinces.filter(function (p) { return p.id === id; })[0]; }
  function pname(id) { var p = prov(id); return p ? (lang === 'lo' ? p.lo : p.en) : ''; }
  function multiProv() { return DATA.provinces.length > 1; }
  function dname(id) { var d = dist(id); return d ? (lang === 'lo' ? d.lo : d.en) : ''; }
  function num(n) { return Number(n).toLocaleString(lang === 'lo' ? 'lo-LA' : 'en-US'); }
  var PIPES_CFG = C.showPipes !== false, PIPES_ON = PIPES_CFG, PIPE_DEF = '#d93025';
  try { if (localStorage.getItem('donormap-pipes') === '0') PIPES_ON = false; } catch (e) {}
  function hav(a, b) {
    var R = 6371, rad = Math.PI / 180, dLa = (b[0] - a[0]) * rad, dLo = (b[1] - a[1]) * rad;
    var x = Math.sin(dLa / 2) * Math.sin(dLa / 2) + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLo / 2) * Math.sin(dLo / 2);
    return 2 * R * Math.asin(Math.sqrt(x));
  }
  function partialPipe(pts, f) {
    var target = pipeKm(pts) * f, acc = 0, out = [pts[0]];
    for (var i = 1; i < pts.length; i++) {
      var seg = hav(pts[i - 1], pts[i]);
      if (acc + seg >= target) { var r = seg ? (target - acc) / seg : 0; out.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * r, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * r]); return out; }
      acc += seg; out.push(pts[i]);
    }
    return out;
  }
  function pipeKm(pts) { var k = 0; for (var i = 1; i < pts.length; i++) k += hav(pts[i - 1], pts[i]); return k; }
  function tkParse(x) {
    var o = [], l = Array.isArray(x && x.tk) ? x.tk : [];
    function ok(q) { return Array.isArray(q) && isFinite(q[0]) && isFinite(q[1]) && Math.abs(q[0]) <= 90 && Math.abs(q[1]) <= 180; }
    l.slice(0, 10).forEach(function (k) { if (k && ok(k.p)) o.push({ p: [+k.p[0], +k.p[1]], n: String(k.n || '').slice(0, 60) }); });
    if (!o.length && x && ok(x.t)) o.push({ p: [+x.t[0], +x.t[1]], n: '' });
    return o;
  }
  function parsePipes(str) {
    if (!str) return [];
    try {
      var a = JSON.parse(String(str)); if (!Array.isArray(a)) return [];
      return a.map(function (x) {
        var pts = (x && x.p || []).filter(function (q) { return Array.isArray(q) && isFinite(q[0]) && isFinite(q[1]); }).map(function (q) { return [+q[0], +q[1]]; });
        return { n: String(x && x.n || '').slice(0, 60), c: /^#[0-9a-f]{6}$/i.test(x && x.c || '') ? x.c : PIPE_DEF, p: pts, km: pipeKm(pts), w: [2, 3, 5].indexOf(+(x && x.w)) >= 0 ? +x.w : 3, tk: tkParse(x), s: (x && Array.isArray(x.s) && isFinite(x.s[0]) && isFinite(x.s[1]) && Math.abs(x.s[0]) <= 90 && Math.abs(x.s[1]) <= 180) ? [+x.s[0], +x.s[1]] : null };
      }).filter(function (x) { return x.p.length >= 2; });
    } catch (e) { return []; }
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- filtering ---------- */
  function filtered() {
    var q = state.q.trim().toLowerCase();
    return DATA.villages.filter(function (v) {
      if (state.province !== 'all' && v.province !== state.province) return false;
      if (state.district !== 'all' && v.district !== state.district) return false;
      if (state.status !== 'all' && v.status !== state.status) return false;
      if (q) {
        var pv = prov(v.province) || {}; var hay = (v.lo + ' ' + v.en + ' ' + dist(v.district).lo + ' ' + dist(v.district).en + ' ' + (pv.lo || '') + ' ' + (pv.en || '')).toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    });
  }

  /* ---------- pin svg ---------- */
  function pinSvg(color) {
    return '<svg class="gpin" width="32" height="42" viewBox="0 0 32 42"><path d="M16 1C8 1 2 7 2 15c0 10 14 26 14 26s14-16 14-26C30 7 24 1 16 1z" fill="' + color + '" stroke="#fff" stroke-width="2"/><path d="M16 8c-3 3.500-5 6-5 8.500a5 5 0 0 0 10 0c0-2.500-2-5-5-8.500z" fill="#fff"/></svg>';
  }
  function pinUrl(color) { return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(pinSvg(color).replace('class="gpin" ', '')); }

  /* ---------- Leaflet (free fallback) ---------- */
  function leafletApi(el) {
    var map = L.map(el, { zoomControl: false, attributionControl: true, zoomSnap: 0.25 }).setView(C.center, C.zoom);
    L.control.zoom({ position: 'bottomright' }).addTo(map);
    var street = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap' }).addTo(map);
    var sat = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxZoom: 18, attribution: 'Imagery &copy; Esri' });
    var satLabels = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', { maxZoom: 18, attribution: '' });
    var group = L.layerGroup().addTo(map), markers = {}, selId = null, onPick = null, outLayer = null, placeMk = null, borderLayer = null, pipeLayer = null, pipeAnim = 0;
    function icon(v, sel) {
      return L.divIcon({ className: sel ? 'sel' : '', html: pinSvg(COLORS[v.status]), iconSize: [32, 42], iconAnchor: [16, 40] });
    }
    return {
      name: 'leaflet',
      show: function (list, pick) {
        onPick = pick; group.clearLayers(); markers = {};
        list.forEach(function (v) {
          var m = L.marker([v.lat, v.lng], { icon: icon(v, v.id === selId), title: v.en, keyboard: true });
          m.on('click', function () { onPick(v.id); });
          m.addTo(group); markers[v.id] = m;
        });
      },
      select: function (v) {
        if (selId && markers[selId]) markers[selId].setIcon(icon(DATA.villages.filter(function (x) { return x.id === selId; })[0], false));
        selId = v ? v.id : null;
        if (v && markers[v.id]) markers[v.id].setIcon(icon(v, true));
      },
      focus: function (v) { map.flyTo([v.lat, v.lng], Math.max(map.getZoom(), 13), { duration: .7 }); },
      fit: function (list) {
        if (!list.length) return;
        map.fitBounds(L.latLngBounds(list.map(function (v) { return [v.lat, v.lng]; })), { padding: [60, 60], maxZoom: 13 });
      },
      pipes: function (list, fit, animate) {
        if (pipeAnim) { cancelAnimationFrame(pipeAnim); pipeAnim = 0; }
        if (pipeLayer) { map.removeLayer(pipeLayer); pipeLayer = null; }
        if (!list || !list.length) return;
        var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, anim = !!animate && !reduce, gs = [], items = [], maxKm = 0;
        list.forEach(function (p) {
          var start = anim ? [p.p[0], p.p[0]] : p.p;
          var cas = L.polyline(start, { color: '#ffffff', weight: p.w + 3, opacity: 0.9, lineCap: 'round', lineJoin: 'round', interactive: false });
          var ln = L.polyline(start, { color: p.c, weight: p.w, opacity: 1, lineCap: 'round', lineJoin: 'round' });
          ln.bindTooltip((p.n ? esc(p.n) + ' · ' : '') + p.km.toFixed(2) + ' km', { sticky: true });
          var tip = anim ? L.circleMarker(p.p[0], { radius: 3 + p.w, color: p.c, weight: 2, fillColor: '#ffffff', fillOpacity: 1, interactive: false }) : null;
          gs.push(cas, ln); if (tip) gs.push(tip);
          items.push({ p: p, cas: cas, ln: ln, tip: tip }); if (p.km > maxKm) maxKm = p.km;
        });
        list.forEach(function (p) {
          if (p.s) {
            var sm = L.marker(p.s, { icon: L.divIcon({ className: '', html: '<div class="tankpin srcpin" style="border-color:' + p.c + '"><svg viewBox="0 0 24 24" width="16" height="16"><path d="M3 9c3-3 6 3 9 0s6 3 9 0M3 14c3-3 6 3 9 0s6 3 9 0M3 19c3-3 6 3 9 0s6 3 9 0" fill="none" stroke="#1a73e8" stroke-width="2.2" stroke-linecap="round"/></svg></div>', iconSize: [30, 30], iconAnchor: [15, 15] }), keyboard: false });
            sm.bindTooltip(t('srcPin') + (p.n ? ' · ' + esc(p.n) : ''), { direction: 'top', offset: [0, -14] }); gs.push(sm);
          }
          (p.tk || []).forEach(function (k, ki) {
            var tm = L.marker(k.p, { icon: L.divIcon({ className: '', html: '<div class="tankpin" style="border-color:' + p.c + '"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 3c3 4 6 7 6 10a6 6 0 0 1-12 0c0-3 3-6 6-10z" fill="#0f7d8f"/></svg></div>', iconSize: [30, 30], iconAnchor: [15, 15] }), keyboard: false });
            tm.bindTooltip(esc(k.n || (t('tankPin') + (p.tk.length > 1 ? ' ' + (ki + 1) : ''))), { direction: 'top', offset: [0, -14] }); gs.push(tm);
          });
        });
        pipeLayer = L.layerGroup(gs).addTo(map);
        if (anim) {
          var grp = pipeLayer, t0 = performance.now(), dur = Math.min(5000, 1500 + maxKm * 700);
          (function step(now) {
            var f = Math.min(1, Math.max(0, (now - t0) / dur));
            items.forEach(function (it) {
              var pts = f >= 1 ? it.p.p : partialPipe(it.p.p, f);
              it.cas.setLatLngs(pts); it.ln.setLatLngs(pts); if (it.tip) it.tip.setLatLng(pts[pts.length - 1]);
            });
            if (f < 1) pipeAnim = requestAnimationFrame(step);
            else { pipeAnim = 0; items.forEach(function (it) { if (it.tip) grp.removeLayer(it.tip); }); }
          })(t0);
        }
        if (fit) { var b = L.latLngBounds([]); list.forEach(function (p) { p.p.forEach(function (q) { b.extend(q); }); (p.tk || []).forEach(function (k) { b.extend(k.p); }); if (p.s) b.extend(p.s); }); map.flyToBounds(b, { padding: [60, 60], maxZoom: 18, duration: .7 }); }
      },
      laos: function () { map.flyToBounds([[13.85, 99.95], [22.55, 107.75]], { padding: [6, 6], maxZoom: 9, duration: .8 }); },
      outlines: function (gj) {
        if (outLayer) map.removeLayer(outLayer);
        outLayer = L.geoJSON(gj, {
          style: { color: '#0f7d8f', weight: 1.5, fillColor: '#0f7d8f', fillOpacity: 0.04, dashArray: '4 3' },
          interactive: true,
          onEachFeature: function (f, l) {
            var n = f.properties && (f.properties.shapeName || f.properties.name || f.properties.NAME_1);
            if (n) l.bindTooltip(String(n), { sticky: true, className: 'provlabel' });
          }
        }).addTo(map);
        outLayer.bringToBack();
      },
      place: function (lat, lng, bbox, label) {
        if (placeMk) map.removeLayer(placeMk);
        placeMk = L.marker([lat, lng], { icon: L.divIcon({ className: '', html: '<div class="placepin" style="width:16px;height:16px"></div>', iconSize: [16, 16], iconAnchor: [8, 8] }) }).addTo(map);
        placeMk.bindPopup(label.replace(/[<>&]/g, '')).openPopup();
        if (bbox) map.flyToBounds([[bbox[0], bbox[2]], [bbox[1], bbox[3]]], { maxZoom: 14, padding: [20, 20], duration: .8 });
        else map.flyTo([lat, lng], 13, { duration: .8 });
      },
      satellite: function (on) { if (on) { map.removeLayer(street); sat.addTo(map); satLabels.addTo(map); } else { map.removeLayer(sat); map.removeLayer(satLabels); street.addTo(map); } },
      border: function (gj) {
        if (borderLayer) map.removeLayer(borderLayer);
        var st = function (o) { return Object.assign({ fill: false, interactive: false }, o); };
        borderLayer = L.layerGroup([
          L.geoJSON(gj, { style: st({ color: '#ffffff', weight: 4, opacity: 0.95 }) }),
          L.geoJSON(gj, { style: st({ color: '#d93025', weight: 2, dashArray: '4 3' }) })
        ]).addTo(map);
      },
      resize: function () { map.invalidateSize(); }
    };
  }

  /* ---------- Google Maps ---------- */
  function googleApi(el) {
    var map = new google.maps.Map(el, {
      center: { lat: C.center[0], lng: C.center[1] }, zoom: C.zoom,
      mapTypeControl: false, streetViewControl: false, fullscreenControl: false, clickableIcons: false,
      gestureHandling: 'greedy', zoomControl: true
    });
    var markers = {}, selId = null, onPick = null;
    function icon(v, sel) {
      var w = sel ? 42 : 32, h = sel ? 55 : 42;
      return { url: pinUrl(COLORS[v.status]), scaledSize: new google.maps.Size(w, h), anchor: new google.maps.Point(w / 2, h - 2) };
    }
    function byId(id) { return DATA.villages.filter(function (x) { return x.id === id; })[0]; }
    return {
      name: 'google',
      show: function (list, pick) {
        onPick = pick;
        Object.keys(markers).forEach(function (k) { markers[k].setMap(null); }); markers = {};
        list.forEach(function (v) {
          var m = new google.maps.Marker({ position: { lat: v.lat, lng: v.lng }, map: map, title: v.en, icon: icon(v, v.id === selId) });
          m.addListener('click', function () { onPick(v.id); });
          markers[v.id] = m;
        });
      },
      select: function (v) {
        if (selId && markers[selId]) markers[selId].setIcon(icon(byId(selId), false));
        selId = v ? v.id : null;
        if (v && markers[v.id]) { markers[v.id].setIcon(icon(v, true)); markers[v.id].setZIndex(999); }
      },
      focus: function (v) { map.panTo({ lat: v.lat, lng: v.lng }); if (map.getZoom() < 13) map.setZoom(13); },
      fit: function (list) {
        if (!list.length) return;
        var b = new google.maps.LatLngBounds();
        list.forEach(function (v) { b.extend({ lat: v.lat, lng: v.lng }); });
        map.fitBounds(b, 60);
        google.maps.event.addListenerOnce(map, 'idle', function () { if (map.getZoom() > 13) map.setZoom(13); });
      },
      satellite: function (on) { map.setMapTypeId(on ? 'hybrid' : 'roadmap'); },
      resize: function () { google.maps.event.trigger(map, 'resize'); }
    };
  }

  function loadGoogle() {
    return new Promise(function (resolve, reject) {
      window.__gmReady = resolve;
      window.gm_authFailure = function () { reject(new Error('Google Maps key rejected')); };
      var s = document.createElement('script');
      s.src = 'https://maps.googleapis.com/maps/api/js?key=' + encodeURIComponent(C.googleMapsApiKey) + '&language=' + lang + '&callback=__gmReady';
      s.async = true; s.onerror = function () { reject(new Error('Google Maps failed to load')); };
      document.head.appendChild(s);
    });
  }

  /* ---------- rendering ---------- */
  function applyStatic() {
    document.documentElement.lang = lang;
    document.title = t('title');
    document.querySelectorAll('[data-i18n]').forEach(function (n) { n.textContent = t(n.getAttribute('data-i18n')); });
    document.querySelectorAll('[data-i18n-ph]').forEach(function (n) { n.placeholder = t(n.getAttribute('data-i18n-ph')); });
    document.querySelectorAll('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.lang === lang); });
    $('#sampleBanner').hidden = !DATA.sample;
  }

  function renderStats() {
    var vs = DATA.villages;
    var sum = function (k) { return vs.reduce(function (a, v) { return a + (v[k] || 0); }, 0); };
    var items = [];
    if (multiProv()) items.push([DATA.provinces.length, 'provinces']);
    items.push([DATA.districts.length, 'districts'], [vs.length, 'villages'], [sum('tanks'), 'tanks'], [sum('people'), 'people']);
    $('#stats').style.gridTemplateColumns = 'repeat(' + items.length + ',1fr)';
    $('#stats').innerHTML = items.map(function (i) { return '<div class="stat"><b>' + num(i[0]) + '</b><span>' + t(i[1]) + '</span></div>'; }).join('');
  }

  function renderChips() {
    var pc = $('#provinceChips');
    if (multiProv()) {
      pc.style.display = '';
      pc.innerHTML = [{ id: 'all', label: t('all') }].concat(DATA.provinces.map(function (x) { return { id: x.id, label: lang === 'lo' ? x.lo : x.en }; })).map(function (x) {
        return '<button type="button" class="chip' + (state.province === x.id ? ' on' : '') + '" data-p="' + esc(x.id) + '">' + esc(x.label) + '</button>';
      }).join('');
    } else { pc.style.display = 'none'; pc.innerHTML = ''; }
    var d = [{ id: 'all', label: t('all') }].concat(DATA.districts.filter(function (x) { return state.province === 'all' || x.province === state.province; }).map(function (x) { return { id: x.id, label: lang === 'lo' ? x.lo : x.en }; }));
    $('#districtChips').innerHTML = d.map(function (x) {
      return '<button type="button" class="chip' + (state.district === x.id ? ' on' : '') + '" data-d="' + esc(x.id) + '">' + esc(x.label) + '</button>';
    }).join('');
    var s = ['all'].concat(STATUSES);
    $('#statusChips').innerHTML = s.map(function (x) {
      return '<button type="button" class="chip' + (state.status === x ? ' on' : '') + '" data-s="' + x + '">' + (x === 'all' ? '' : '<i class="dot ' + x + '"></i>') + t(x) + '</button>';
    }).join('');
    $('#legend').innerHTML = STATUSES.map(function (x) { return '<div><i class="dot ' + x + '"></i>' + t(x) + '</div>'; }).join('');
  }

  var DROP = '<svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M12 2.500c-3.600 4.400-6 7.700-6 11a6 6 0 0 0 12 0c0-3.300-2.400-6.600-6-11z"/></svg>';

  function renderList() {
    var list = filtered();
    $('#countText').textContent = t('showing', { n: num(list.length), t: num(DATA.villages.length) });
    $('#resetBtn').style.visibility = (state.province !== 'all' || state.district !== 'all' || state.status !== 'all' || state.q) ? 'visible' : 'hidden';
    $('#list').innerHTML = list.length ? list.map(function (v) {
      return '<li class="item' + (state.selected === v.id ? ' sel' : '') + '" data-id="' + v.id + '" tabindex="0">' +
        '<div class="pin ' + v.status + '">' + DROP + '</div>' +
        '<div><h3>' + esc(vname(v)) + '</h3><p>' + (multiProv() ? esc(pname(v.province)) + ' · ' : '') + esc(dname(v.district)) + ' · ' + t(v.status) + '</p></div>' +
        '<div class="meta"><b>' + num(v.tanks) + '</b>' + t('tanks') + '</div></li>';
    }).join('') : '<li class="empty">' + t('noResults') + '</li>';
    return list;
  }

  function photoUrl(id, w) { return 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(id) + '&sz=w' + w; }
  function galleryHtml(v) {
    var ps = v.photos || [];
    if (!ps.length) return '';
    return '<div class="gallery"><img class="hero" data-p="0" src="' + photoUrl(ps[0], 800) + '" alt="' + esc(vname(v)) + '" loading="lazy">' +
      (ps.length > 1 ? '<div class="strip">' + ps.map(function (id, i) { return '<img data-p="' + i + '" src="' + photoUrl(id, 200) + '" alt="" loading="lazy">'; }).join('') + '</div>' : '') +
      (ps.length > 1 ? '<span class="pcount">' + ps.length + '</span>' : '') + '</div>';
  }
  var lb = { list: [], i: 0 };
  function lightbox(list, i) {
    lb.list = list; lb.i = i;
    var el = document.getElementById('lightbox');
    if (!el) {
      el = document.createElement('div'); el.id = 'lightbox'; el.className = 'lightbox';
      el.innerHTML = '<button type="button" class="lx" data-a="close" aria-label="close">×</button><button type="button" class="ln prev" data-a="prev">‹</button><img alt=""><button type="button" class="ln next" data-a="next">›</button>';
      el.addEventListener('click', function (e) {
        var a = e.target.dataset.a;
        if (a === 'prev') lb.i = (lb.i + lb.list.length - 1) % lb.list.length;
        else if (a === 'next') lb.i = (lb.i + 1) % lb.list.length;
        else if (a === 'close' || e.target === el) { el.hidden = true; return; }
        else return;
        el.querySelector('img').src = photoUrl(lb.list[lb.i], 1600);
      });
      document.addEventListener('keydown', function (e) {
        if (el.hidden) return;
        if (e.key === 'Escape') el.hidden = true;
        if (e.key === 'ArrowLeft') el.querySelector('.prev').click();
        if (e.key === 'ArrowRight') el.querySelector('.next').click();
      });
      document.body.appendChild(el);
    }
    el.querySelector('.prev').style.display = el.querySelector('.next').style.display = list.length > 1 ? '' : 'none';
    el.querySelector('img').src = photoUrl(list[i], 1600); el.hidden = false;
  }

  function gmapsUrl(v) { return 'https://www.google.com/maps/search/?api=1&query=' + v.lat + ',' + v.lng; }
  function dirUrl(v) { return 'https://www.google.com/maps/dir/?api=1&destination=' + v.lat + ',' + v.lng; }

  function xe(x) { return String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function pipeKml(v) {
    var nm = xe(v.en || v.lo || 'Village');
    var out = '<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>' + nm + ' - water pipe</name>\n' +
      '<Placemark><name>' + xe(v.lo || nm) + (v.en && v.lo ? ' / ' + xe(v.en) : '') + '</name><Point><coordinates>' + v.lng + ',' + v.lat + ',0</coordinates></Point></Placemark>\n';
    v.pipes.forEach(function (p) {
      var h = p.c.replace('#', ''), kc = 'ff' + h.slice(4, 6) + h.slice(2, 4) + h.slice(0, 2);
      if (p.s) out += '<Placemark><name>' + xe(t('srcPin')) + (p.n ? ' - ' + xe(p.n) : '') + '</name><Point><coordinates>' + p.s[1] + ',' + p.s[0] + ',0</coordinates></Point></Placemark>\n';
      (p.tk || []).forEach(function (k, ki) { out += '<Placemark><name>' + xe(k.n || (t('tankPin') + (p.tk.length > 1 ? ' ' + (ki + 1) : '') + (p.n ? ' - ' + p.n : ''))) + '</name><Point><coordinates>' + k.p[1] + ',' + k.p[0] + ',0</coordinates></Point></Placemark>\n'; });
      out += '<Placemark><name>' + xe(p.n || 'Pipe') + ' (' + p.km.toFixed(2) + ' km)</name><Style><LineStyle><color>' + kc + '</color><width>' + (p.w + 1) + '</width></LineStyle></Style><LineString><tessellate>1</tessellate><altitudeMode>clampToGround</altitudeMode><coordinates>' +
        p.p.map(function (q) { return q[1] + ',' + q[0] + ',0'; }).join(' ') + '</coordinates></LineString></Placemark>\n';
    });
    return out + '</Document></kml>';
  }
  function pipeHtml(v) {
    if (!PIPES_ON || !v.pipes || !v.pipes.length) return '';
    var tot = v.pipes.reduce(function (a, p) { return a + p.km; }, 0), fmt = function (k) { return k.toFixed(2) + ' ' + t('km'); };
    return '<div class="pipeinfo"><div class="pt">' + t('pipeTitle') + '</div>' +
      v.pipes.map(function (p) { return '<div class="pr"><i style="border-color:' + p.c + '"></i><span>' + esc(p.n || t('pipeTitle')) + '</span><b>' + fmt(p.km) + '</b></div>'; }).join('') +
      (v.pipes.length > 1 ? '<div class="pr ptot"><span>' + t('pipeTotal') + '</span><b>' + fmt(tot) + '</b></div>' : '') +
      '<button type="button" id="pipeBtn">' + t('pipeShow') + '</button>' +
      '<button type="button" id="pipeKml" class="pgm2">' + t('pipeKml') + '</button>' +
      '<div class="pgmnote">' + t('pipeKmlNote') + '</div></div>';
  }
  function drawPipes(v, fit, anim) {
    if (!mapApi || !mapApi.pipes) return;
    mapApi.pipes(PIPES_ON && v ? v.pipes : [], !!fit, !!anim);
  }
  function renderDetail() {
    var el = $('#detail');
    var v = DATA.villages.filter(function (x) { return x.id === state.selected; })[0];
    if (!v) { el.hidden = true; return; }
    el.hidden = false;
    el.classList.toggle('mini', detMini);
    el.classList.toggle('hid', detHide);
    el.innerHTML =
      '<button type="button" class="dgrip" id="dgrip" aria-label="' + t('detToggle') + '"><i></i></button>' +
      '<button type="button" class="dshow" id="dshow" aria-label="' + t('detShow') + '"><svg viewBox="0 0 24 24" width="16" height="16"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="m6 15 6-6 6 6"/></svg><span>' + esc(vname(v)) + '</span></button>' +
      galleryHtml(v) +
      '<div class="hd"><button class="x" type="button" id="closeDetail" aria-label="' + t('close') + '">×</button>' +
      '<button class="dhide" type="button" id="dhide" aria-label="' + t('detHide') + '"><svg viewBox="0 0 24 24" width="16" height="16"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="m6 9 6 6 6-6"/></svg></button>' +
      '<h2>' + esc(vname(v)) + '</h2><div class="sub">' + (multiProv() ? t('province') + ' ' + esc(pname(v.province)) + ' · ' : '') + t('district') + ' ' + esc(dname(v.district)) + '</div>' +
      '<span class="badge ' + v.status + '">' + t(v.status) + '</span></div>' +
      '<div class="facts">' +
      '<div class="fact"><span>' + t('tanks') + '</span><b>' + num(v.tanks) + '</b></div>' +
      '<div class="fact"><span>' + t('households') + '</span><b>' + num(v.households) + '</b></div>' +
      '<div class="fact"><span>' + t('people') + '</span><b>' + num(v.people) + '</b></div>' +
      '<div class="fact"><span>' + t('year') + '</span><b>' + v.year + '</b></div></div>' +
      pipeHtml(v) +
      '<div class="acts"><a class="btn primary" target="_blank" rel="noopener" href="' + gmapsUrl(v) + '">' + t('openGmaps') + '</a>' +
      '<a class="btn ghost" target="_blank" rel="noopener" href="' + dirUrl(v) + '">' + t('directions') + '</a></div>' +
      '<div class="coords"><span>' + v.lat.toFixed(5) + ', ' + v.lng.toFixed(5) + '</span><button type="button" id="copyBtn">' + t('copyCoords') + '</button></div>';
    $('#closeDetail').onclick = function () { select(null); };
    $('#dhide').onclick = function () { detHide = true; el.classList.add('hid'); };
    $('#dshow').onclick = function () { detHide = false; el.classList.remove('hid'); };
    $('#dgrip').onclick = function () { detMini = !detMini; el.classList.toggle('mini', detMini); if (!detMini) el.scrollTop = 0; };
    if ($('#pipeBtn')) $('#pipeBtn').onclick = function () { drawPipes(v, true, true); };
    if ($('#pipeKml')) $('#pipeKml').onclick = function () {
      var blob = new Blob([pipeKml(v)], { type: 'application/vnd.google-earth.kml+xml' }), a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'pipe-' + String(v.en || v.id || 'village').replace(/[^A-Za-z0-9]+/g, '-') + '.kml';
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    };
    el.querySelectorAll('.gallery img').forEach(function (im) { im.onclick = function () { lightbox(v.photos, +im.dataset.p); }; });
    $('#copyBtn').onclick = function () {
      var txt = v.lat + ', ' + v.lng, b = this;
      var done = function () { b.textContent = t('copied'); setTimeout(function () { b.textContent = t('copyCoords'); }, 1600); };
      if (navigator.clipboard) navigator.clipboard.writeText(txt).then(done, done); else done();
    };
  }

  function refresh(fit) {
    var list = renderList();
    if (mapApi) { mapApi.show(list, pick); if (state.selected) { var sv = DATA.villages.filter(function (v) { return v.id === state.selected; })[0]; mapApi.select(sv); drawPipes(sv, false, false); } if (fit) mapApi.fit(list); }
  }

  var detMini = true, detHide = false;
  function select(id, fromList) {
    if (id !== state.selected) { detMini = true; detHide = false; }
    state.selected = id;
    var v = DATA.villages.filter(function (x) { return x.id === id; })[0] || null;
    if (mapApi) { mapApi.select(v); if (v) mapApi.focus(v); drawPipes(v, false, true); }
    renderList(); renderDetail();
    if (v && fromList && window.matchMedia('(max-width:820px)').matches) setTab('map');
  }
  function pick(id) { select(id, false); var li = document.querySelector('.item[data-id="' + id + '"]'); if (li && li.scrollIntoView) li.scrollIntoView({ block: 'nearest' }); }

  function setTab(tab) {
    $('#app').dataset.tab = tab;
    document.querySelectorAll('.tabbar button').forEach(function (b) { b.classList.toggle('on', b.dataset.tab === tab); });
    if (tab === 'map' && mapApi) setTimeout(function () { mapApi.resize(); }, 60);
  }

  /* ---------- events ---------- */
  function bind() {
    document.querySelectorAll('.lang button').forEach(function (b) {
      b.onclick = function () {
        lang = b.dataset.lang;
        try { localStorage.setItem('donormap-lang', lang); } catch (e) {}
        applyStatic(); renderStats(); renderChips(); renderList(); renderDetail();
        var sv = DATA.villages.filter(function (x) { return x.id === state.selected; })[0];
        if (sv) drawPipes(sv, false, false);
      };
    });
    $('#q').addEventListener('input', function (e) { state.q = e.target.value; placeHint(); refresh(true); });
    $('#q').addEventListener('keydown', function (e) { if (e.key === 'Enter') placeSearch(); });
    $('#placeBtn').onclick = placeSearch;
    $('#laosBtn').onclick = function () { mapApi && mapApi.laos && mapApi.laos(); };
    $('#provinceChips').addEventListener('click', function (e) {
      var b = e.target.closest('.chip'); if (!b) return; state.province = b.dataset.p;
      var d = dist(state.district); if (state.district !== 'all' && (!d || (state.province !== 'all' && d.province !== state.province))) state.district = 'all';
      renderChips(); refresh(true);
    });
    $('#districtChips').addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (!b) return; state.district = b.dataset.d; renderChips(); refresh(true); });
    $('#statusChips').addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (!b) return; state.status = b.dataset.s; renderChips(); refresh(true); });
    $('#resetBtn').onclick = function () { state = { province: 'all', district: 'all', status: 'all', q: '', selected: state.selected }; $('#q').value = ''; placeHint(); renderChips(); refresh(true); };
    $('#list').addEventListener('click', function (e) { var li = e.target.closest('.item'); if (li) select(Number(li.dataset.id), true); });
    $('#list').addEventListener('keydown', function (e) { if (e.key === 'Enter') { var li = e.target.closest('.item'); if (li) select(Number(li.dataset.id), true); } });
    $('#fitBtn').onclick = function () { mapApi && mapApi.fit(filtered()); };
    $('#satBtn').onclick = function () { var on = this.getAttribute('aria-pressed') !== 'true'; this.setAttribute('aria-pressed', on); mapApi && mapApi.satellite(on); };
    document.querySelectorAll('.tabbar button').forEach(function (b) { b.onclick = function () { setTab(b.dataset.tab); }; });
    window.addEventListener('resize', function () { mapApi && mapApi.resize(); });
  }


  /* ---------- Excel loader ---------- */
  var STATUS_MAP = { completed: 'completed', complete: 'completed', done: 'completed', 'ສຳເລັດແລ້ວ': 'completed', 'ສຳເລັດ': 'completed',
    ongoing: 'ongoing', 'in progress': 'ongoing', inprogress: 'ongoing', 'under construction': 'ongoing', 'ກຳລັງກໍ່ສ້າງ': 'ongoing',
    planned: 'planned', plan: 'planned', 'ແຜນງານ': 'planned' };
  function loadScript(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  function slug(x) { return String(x).toLowerCase().replace(/\s+/g, '-'); }
  function parseWorkbook(buf) {
    var wb = XLSX.read(buf, { type: 'array' });
    var ws = wb.Sheets['Villages'] || wb.Sheets[wb.SheetNames[0]];
    return parseRows(XLSX.utils.sheet_to_json(ws, { defval: '' }));
  }
  function parseRows(rows) {
    var provinces = {}, districts = {}, villages = [], skipped = 0;
    rows.forEach(function (raw) {
      var r = {}; Object.keys(raw).forEach(function (k) { r[String(k).trim().toLowerCase()] = raw[k]; });
      var lat = parseFloat(r.lat), lng = parseFloat(r.lng);
      var vlo = String(r.village_lo || '').trim(), ven = String(r.village_en || '').trim();
      if (isNaN(lat) || isNaN(lng) || (!vlo && !ven)) { if (vlo || ven) skipped++; return; }
      var dlo = String(r.district_lo || '').trim(), den = String(r.district_en || '').trim();
      var plo = String(r.province_lo || '').trim(), pen = String(r.province_en || '').trim();
      if (!plo && !pen) { plo = DEFAULT_PROV.lo; pen = DEFAULT_PROV.en; }
      var pid = slug(pen || plo) || 'province';
      if (!provinces[pid]) provinces[pid] = { id: pid, lo: plo || pen, en: pen || plo };
      var did = pid + '/' + (slug(den || dlo) || 'other');
      if (!districts[did]) districts[did] = { id: did, province: pid, lo: dlo || den, en: den || dlo };
      villages.push({
        id: villages.length + 1, province: pid, district: did, lo: vlo || ven, en: ven || vlo,
        status: STATUS_MAP[String(r.status || '').trim().toLowerCase()] || 'planned',
        tanks: Number(r.tanks) || 0, households: Number(r.households) || 0, people: Number(r.people) || 0,
        year: r.year || '', lat: lat, lng: lng,
        photos: String(r.photos || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean),
        pipes: parsePipes(r.pipes)
      });
    });
    if (skipped) console.warn(skipped + ' Excel row(s) skipped: missing lat/lng.');
    if (!villages.length) throw new Error('No valid villages in Excel file');
    var isSample = villages.some(function (v) { return /^sample village/i.test(v.en); });
    return { sample: isSample, provinces: Object.keys(provinces).map(function (k) { return provinces[k]; }), districts: Object.keys(districts).map(function (k) { return districts[k]; }), villages: villages };
  }
  function parseCsv(text) {
    var rows = [], row = [], f = '', q = false, i, c;
    text = text.replace(/^\uFEFF/, '');
    for (i = 0; i < text.length; i++) {
      c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
      else if (c === '"') q = true;
      else if (c === ',') { row.push(f); f = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); f = ''; rows.push(row); row = []; }
      else f += c;
    }
    if (f !== '' || row.length) { row.push(f); rows.push(row); }
    var head = rows.shift() || [];
    return rows.filter(function (r) { return r.join('') !== ''; }).map(function (r) { var o = {}; head.forEach(function (h, k) { o[h] = r[k] === undefined ? '' : r[k]; }); return o; });
  }
  function sheetCsvUrl(u) {
    if (/output=csv|format=csv|tqx=out:csv/.test(u)) return u;
    var m = u.match(/\/spreadsheets\/d\/([^\/]+)/);
    if (!m) return u;
    return 'https://docs.google.com/spreadsheets/d/' + m[1] + '/gviz/tq?tqx=out:csv&sheet=' + encodeURIComponent(C.googleSheetTab || 'Villages');
  }
  function loadSheet() {
    if (!C.googleSheetUrl) return Promise.reject(new Error('no Google Sheet configured'));
    return fetch(sheetCsvUrl(C.googleSheetUrl), { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
      .then(function (txt) { return parseRows(parseCsv(txt)); });
  }
  function loadExcel() {
    if (!C.excelFile) return Promise.reject(new Error('no excel file configured'));
    return fetch(C.excelFile + '?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })
      .then(function (buf) { return (window.XLSX ? Promise.resolve() : loadScript(SHEETJS)).then(function () { return parseWorkbook(buf); }); });
  }

  /* ---------- boot ---------- */
  function startLeaflet() {
    var el = $('#map'); el.innerHTML = '';
    if (typeof L === 'undefined') { el.innerHTML = '<div class="empty" style="padding-top:40vh">' + t('mapFail') + '</div>'; return; }
    mapApi = leafletApi(el);
  }
  function placeHint() {
    var q = ($('#q').value || '').trim(), b = $('#placeBtn');
    b.hidden = q.length < 2 || !(mapApi && mapApi.place);
    if (!b.hidden) { b.disabled = false; b.textContent = t('placeSearch', { q: q }); }
  }
  function placeSearch() {
    var q = ($('#q').value || '').trim(), b = $('#placeBtn');
    if (q.length < 2 || !(mapApi && mapApi.place)) return;
    b.hidden = false; b.disabled = true; b.textContent = t('placeBusy');
    fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=la&accept-language=' + (lang === 'lo' ? 'lo,en' : 'en,lo') + '&q=' + encodeURIComponent(q))
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (a) {
        if (!a.length) { b.textContent = t('placeNone'); b.disabled = false; setTimeout(placeHint, 2500); return; }
        var r = a[0], bb = r.boundingbox ? r.boundingbox.map(Number) : null;
        var mt = document.querySelector('.tabbar [data-tab="map"]:not(.on)'); if (mt && getComputedStyle(mt).display !== 'none') mt.click();
        mapApi.place(Number(r.lat), Number(r.lon), bb, String(r.display_name || q));
        placeHint();
      })
      .catch(function () { b.textContent = t('placeFail'); b.disabled = false; setTimeout(placeHint, 2500); });
  }
  var PROV_URLS = ['https://raw.githubusercontent.com/wmgeolab/geoBoundaries/main/releaseData/gbOpen/LAO/ADM1/geoBoundaries-LAO-ADM1_simplified.geojson'];
  function loadOutlines() {
    var urls = (C.provinceGeoJson ? [C.provinceGeoJson] : []).concat(['province-outlines.geojson']).concat(PROV_URLS), i = 0;
    (function next() {
      if (i >= urls.length || !(mapApi && mapApi.outlines)) return;
      fetch(urls[i++]).then(function (r) { if (!r.ok) throw new Error(); return r.json(); })
        .then(function (gj) { if (!gj || !gj.features) throw new Error(); mapApi.outlines(gj); })
        .catch(next);
    })();
  }
  function loadBorder() {
    if (!(mapApi && mapApi.border)) return;
    fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&country=Laos&polygon_geojson=1&polygon_threshold=0.01')
      .then(function (r) { if (!r.ok) throw new Error(); return r.json(); })
      .then(function (a) { var g = a && a[0] && a[0].geojson; if (g && (g.type === 'Polygon' || g.type === 'MultiPolygon')) mapApi.border(g); })
      .catch(function () {});
  }
  function ready() { refresh(true); loadOutlines(); loadBorder(); }

  function start() {
    applyStatic(); renderStats(); renderChips(); bind();
    if (C.googleMapsApiKey) {
      loadGoogle().then(function () { mapApi = googleApi($('#map')); ready(); })
        .catch(function (err) { console.warn(err.message + ' - using the free map instead.'); startLeaflet(); ready(); });
    } else { startLeaflet(); ready(); }
  }
  function loadData() {
    return loadSheet().catch(function (e) { if (C.googleSheetUrl) console.warn('Google Sheet not used (' + e.message + ')'); return loadExcel(); });
  }
  /* ---------- site name (set by the admin in the "Settings" tab) ---------- */
  var NAME_DEFAULT = { lo: { title: TXT.lo.title, subtitle: TXT.lo.subtitle }, en: { title: TXT.en.title, subtitle: TXT.en.subtitle } };
  function applyNames(s) {
    ['lo', 'en'].forEach(function (l) {
      TXT[l].title = (s && s['title_' + l]) || NAME_DEFAULT[l].title;
      TXT[l].subtitle = (s && s['subtitle_' + l]) || NAME_DEFAULT[l].subtitle;
    });
  }
  try { applyNames(JSON.parse(localStorage.getItem('donormap-names') || 'null')); } catch (e) {}
  function loadNames() {
    if (!C.googleSheetUrl) return Promise.resolve();
    var u = sheetCsvUrl(C.googleSheetUrl);
    if (u.indexOf('sheet=') < 0) return Promise.resolve();
    return fetch(u.replace(/sheet=[^&]*/, 'sheet=Settings'), { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
      .then(function (txt) {
        var s = {};
        if (!/^\uFEFF?"?key"?\s*,\s*"?value"?/i.test(txt)) s = null;   // no Settings tab yet
        else parseCsv(txt).forEach(function (r) { s[String(r.key)] = String(r.value || ''); });
        var before = JSON.stringify([TXT.lo.title, TXT.lo.subtitle, TXT.en.title, TXT.en.subtitle]);
        applyNames(s);
        var pon = PIPES_CFG && !(s && String(s.show_pipes) === '0');
        try { localStorage.setItem('donormap-pipes', pon ? '1' : '0'); } catch (e) {}
        if (pon !== PIPES_ON) { PIPES_ON = pon; try { refresh(); if (state.selected) renderDetail(); } catch (e) {} }
        try { localStorage.setItem('donormap-names', JSON.stringify(s)); } catch (e) {}
        if (before !== JSON.stringify([TXT.lo.title, TXT.lo.subtitle, TXT.en.title, TXT.en.subtitle])) applyStatic();
      }).catch(function () {});
  }

  /* ---------- donor updates (status changes and new villages, written automatically when the admin saves) ---------- */
  var UPD = [], updOK = false;
  function seenAt() { try { return Number(localStorage.getItem('donormap-seen')) || 0; } catch (e) { return 0; } }
  function setSeen(ms) { try { localStorage.setItem('donormap-seen', String(ms)); } catch (e) {} }
  function utime(u) { return Date.parse(u.time) || 0; }
  function updText(u) {
    var nm = lang === 'lo' ? (u.village_lo || u.village_en) : (u.village_en || u.village_lo);
    if (u.type === 'new') return t('updNew', { v: nm });
    if (u.type === 'newmany') return t('updNewMany', { n: num(u.count || 0) });
    var a = TXT[lang][u.from] ? t(u.from) : u.from, b = TXT[lang][u.to] ? t(u.to) : u.to;
    return t('updStatus', { v: nm, a: a, b: b });
  }
  function renderBell() {
    var btn = $('#updOpen'); if (!btn) return;
    btn.hidden = !updOK;
    var n = UPD.filter(function (u) { return utime(u) > seenAt(); }).length, b = $('#updBadge');
    b.hidden = !n; b.textContent = n > 9 ? '9+' : n;
  }
  function fmtDate(ms) { try { return new Date(ms).toLocaleDateString(lang === 'lo' ? 'lo-LA-u-ca-gregory' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return ''; } }
  function renderUpdList(since) {
    var items = UPD.slice(0, 30);
    $('#updList').innerHTML = items.length ? items.map(function (u, i) {
      return '<li data-i="' + i + '"' + (utime(u) > since ? ' class="fresh"' : '') + '><i class="dot ' + (u.type === 'status' ? esc(u.to) : 'new') + '"></i><span class="utxt">' + esc(updText(u)) + '</span><span class="udate">' + esc(fmtDate(utime(u))) + '</span></li>';
    }).join('') : '<li class="uempty">' + esc(t('updEmpty')) + '</li>';
  }
  function loadUpdates() {
    if (!C.googleSheetUrl) return Promise.resolve();
    var u = sheetCsvUrl(C.googleSheetUrl);
    if (u.indexOf('sheet=') < 0) return Promise.resolve();
    return fetch(u.replace(/sheet=[^&]*/, 'sheet=Updates'), { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
      .then(function (txt) {
        if (!/^\uFEFF?"?id"?\s*,\s*"?time"?/i.test(txt)) { updOK = false; UPD = []; renderBell(); return; }   // no Updates tab yet
        UPD = parseCsv(txt).filter(function (r) { return r.id; }).sort(function (a, b) { return utime(b) - utime(a); });
        updOK = true;
        var first = false; try { first = localStorage.getItem('donormap-seen') === null; } catch (e) {}
        if (first) setSeen(UPD.length ? utime(UPD[0]) : Date.now());     // a new visitor starts with nothing "unread"
        renderBell();
        if ($('#upddlg').open) renderUpdList(seenAt());
      }).catch(function () {});
  }
  (function updUi() {
    var dlg = $('#upddlg'), btn = $('#updOpen'); if (!dlg || !btn) return;
    btn.onclick = function () {
      var since = seenAt(); renderUpdList(since); dlg.showModal();
      if (UPD.length) { setSeen(utime(UPD[0])); renderBell(); }
    };
    $('#updClose').onclick = function () { dlg.close(); };
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    $('#updList').addEventListener('click', function (e) {
      var li = e.target.closest('li[data-i]'); if (!li) return;
      var u = UPD.slice(0, 30)[+li.dataset.i]; if (!u || u.type === 'newmany') return;
      var v = DATA.villages.filter(function (x) { return (u.village_lo && x.lo === u.village_lo) || (u.village_en && x.en === u.village_en); })[0];
      if (!v) return;
      dlg.close(); state = { province: 'all', district: 'all', status: 'all', q: '', selected: state.selected }; $('#q').value = '';
      renderChips(); refresh(true); select(v.id, true);
    });
  })();
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }

  function liveRefresh() {
    if (document.hidden || (!C.googleSheetUrl && !C.excelFile)) return;
    loadNames(); loadUpdates();
    loadData().then(function (d) {
      if (JSON.stringify(d.villages) === JSON.stringify(DATA.villages)) return;
      DATA = d;
      if (state.province !== 'all' && !prov(state.province)) state.province = 'all';
      if (state.district !== 'all' && !dist(state.district)) state.district = 'all';
      if (state.selected && !DATA.villages.some(function (v) { return v.id === state.selected; })) state.selected = null;
      applyStatic(); renderStats(); renderChips(); refresh(false); renderDetail();
    }).catch(function () {});
  }
  setInterval(liveRefresh, (C.refreshSeconds || 60) * 1000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) liveRefresh(); });
  /* ---------- visitor feedback (private: goes to the admin) ---------- */
  (function feedback() {
    var openBtn = $('#fbOpen'), dlg = $('#fbdlg');
    if (!openBtn || !dlg || !C.adminApiUrl || typeof dlg.showModal !== 'function') return;
    openBtn.hidden = false;
    var st = $('#fbStatus'), sendBtn = $('#fbSend'), cid = '';
    try { cid = localStorage.getItem('donormap-cid'); if (!cid) { cid = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem('donormap-cid', cid); } } catch (e) { cid = Math.random().toString(36).slice(2); }
    function say(k, cls) { st.textContent = k ? t(k) : ''; st.className = 'fbstatus ' + (cls || ''); }
    function sel() { return DATA.villages.filter(function (x) { return x.id === state.selected; })[0]; }
    openBtn.onclick = function () {
      var v = sel(), a = $('#fbAbout');
      a.hidden = !v; if (v) a.textContent = t('fbAbout', { v: vname(v) });
      say(''); sendBtn.disabled = false; dlg.showModal();
    };
    $('#fbCancel').onclick = function () { dlg.close(); };
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    $('#fbform').onsubmit = function (e) {
      e.preventDefault();
      var msg = $('#fbMsg').value.trim();
      if (msg.length < 3) { say('fbShort', 'bad'); return; }
      var v = sel();
      sendBtn.disabled = true; say('fbSending');
      fetch(C.adminApiUrl, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, redirect: 'follow',
        body: JSON.stringify({ action: 'feedback', name: $('#fbName').value, email: $('#fbEmail').value, message: msg, website: $('#fbWeb').value, village: v ? (v.lo || v.en) : '', lang: lang, cid: cid }) })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (!j.ok) throw new Error(j.error || 'error');
          say('fbThanks', 'ok'); $('#fbMsg').value = '';
          setTimeout(function () { if (dlg.open) dlg.close(); }, 1800);
        })
        .catch(function (err) { sendBtn.disabled = false; say(err.message === 'limit' ? 'fbLimit' : 'fbFail', 'bad'); });
    };
  })();

  loadSheet().catch(function (e) { if (C.googleSheetUrl) console.warn('Google Sheet not used (' + e.message + ')'); return loadExcel(); })
    .then(function (d) { DATA = d; })
    .catch(function (e) { console.warn('Excel not used (' + e.message + ') - using data/villages.js'); })
    .then(start).then(loadNames).then(loadUpdates);
})();
