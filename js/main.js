'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const icono = n => `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`;
const plano = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9ñ& ]/g, '');
const grupoDe = id => GRUPOS.find(g => g.id === id), tipoDe = id => TIPOS.find(t => t.id === id), ramaDe = id => RAMAS.find(r => r.id === id);
const productosDe = id => PRODUCTOS.filter(p => p.grupo === id);

/* ---------- WhatsApp ---------- */
const wa = texto => `https://wa.me/${TIENDA.whatsapp}?text=${encodeURIComponent(texto)}`;
const enlace = ruta => location.href.split('#')[0] + '#' + ruta;
const mensaje = p => `¡Hola! Vi este producto en su catálogo: *${p.nombre} – ${grupoDe(p.grupo).nombre}*${p.integrante ? ` (${p.integrante})` : ''}. ¿Está disponible y qué precio tiene?\n${enlace('/producto/' + p.id)}`;
const boton = (texto, msj) => `<a class="wa" href="${esc(wa(msj))}" target="_blank" rel="noopener">${icono('wa')}${texto}</a>`;

/* ---------- piezas ---------- */
const fotos = p => p.fotos || [false, true].map(r => dibujo(p.dibujo || p.tipo, p.tono || grupoDe(p.grupo).color, r));
const tarjeta = p => { const g = grupoDe(p.grupo), f = fotos(p); return `
  <article class="tarjeta">
    <a class="foto" href="#/producto/${p.id}" aria-label="${esc(p.nombre)}, ${esc(g.nombre)}">${f.map((s, i) => `<img src="${s}" alt="" width="400" height="400" loading="lazy" class="f${i + 1}">`).join('')}</a>
    <div class="datos"><h3><a href="#/producto/${p.id}">${esc(p.nombre)}</a></h3><p>${esc(g.corto || g.nombre)}${p.integrante ? ' · ' + esc(p.integrante) : ''}</p></div>
    ${boton('Preguntar', mensaje(p))}
  </article>`; };
const video = g => g.video
  ? `<div class="video"><video muted loop playsinline preload="none" poster="video/${g.video}.webp" data-src="video/${g.video}.mp4" aria-label="Productos de ${esc(g.nombre)}"></video><button type="button" class="pausa" aria-label="Pausar video">${icono('pausa')}</button></div>`
  : `<div class="video"><img src="${portada(g)}" alt="" width="400" height="400"></div>`;
const portada = g => { const p = productosDe(g.id)[0]; return g.foto ? g.foto : p && p.fotos ? p.fotos[0] : dibujo(p ? p.dibujo || p.tipo : ramaDe(g.rama).tipo, mezclar(g.color, '#ffffff', .5), false, g.color); };
const flechas = `<div class="flechas"><button type="button" data-ir="-1" aria-label="Anterior">${icono('izq')}</button><button type="button" data-ir="1" aria-label="Siguiente">${icono('der')}</button></div>`;
const titulo = (t, sub, extra = '') => `<div class="titulo"><div><h2>${t}</h2>${sub ? `<p>${sub}</p>` : ''}</div>${extra}</div>`;
const vermas = (ruta, de) => `<a class="vermas" href="#${ruta}" aria-label="Ver más: ${esc(de)}">Ver más</a>`;
const circulo = g => `<a class="circulo" href="#/grupo/${g.id}"><span style="--c:${g.color}"><b>${esc(g.sigla || (g.corto || g.nombre).split(' ').map((x, i, a) => a.length > 1 ? x[0] : x).join(''))}</b></span>${esc(g.nombre)}</a>`;
const categoria = t => `<a class="categoria" href="#/tipo/${t.id}"><img src="${t.foto || dibujo(t.id, t.color)}" alt="" width="400" height="400" loading="lazy"><span>${t.nombre}</span></a>`;
const destacados = GRUPOS.filter(g => g.destacado).sort((a, b) => a.destacado - b.destacado);

/* ---------- pantallas ---------- */
const inicio = () => {
  const [a, b] = destacados.filter(g => g.video).slice(1);
  const bloque = (g, inv) => `<section class="bloque">${titulo(esc(g.nombre), 'Lo que hay de tu grupo en la tienda', vermas('/grupo/' + g.id, g.nombre))}
    <div class="vitrina ${inv ? 'inversa' : ''}">${video(g)}<div class="rejilla">${productosDe(g.id).slice(0, 4).map(tarjeta).join('')}</div></div></section>`;
  const peluches = PRODUCTOS.filter(p => p.tipo === 'peluche');
  return `
  <section class="portada" data-carrusel="centro" aria-label="Grupos destacados">
    <h1 tabindex="-1">Encuentra lo de tu grupo</h1>
    <div class="pista">${destacados.map(g => `<a class="lamina" href="#/grupo/${g.id}">${video(g).replace(/<button.*?<\/button>/s, '')}<strong>${esc(g.nombre)}</strong><span>Ver más</span></a>`).join('')}</div>${flechas}
  </section>
  <section class="bloque recomendados">${titulo('Grupos recomendados', '', `<button type="button" class="vermas" data-menu>Ver los ${GRUPOS.filter(g => g.rama === 'kpop').length}</button>`)}<div class="circulos">${destacados.map(circulo).join('')}</div></section>
  <section class="bloque">${titulo('Categorías', '', vermas('/categorias', 'categorías'))}<div class="categorias">${TIPOS.map(categoria).join('')}</div></section>
  ${bloque(a)}
  <section class="peluches" data-carrusel><div class="peluches-texto"><h2>Peluches</h2><p>Para abrazar, regalar o colgar de la mochila.</p>${vermas('/tipo/peluche', 'peluches')}</div>
    <div class="fila" tabindex="0" aria-label="Peluches">${peluches.map(tarjeta).join('')}</div>${flechas}</section>
  ${bloque(b, true)}
  <section class="bloque">${titulo('También BL, danmei y yaoi', 'Ordenado por obra')}<div class="ramas">${RAMAS.slice(1).map(r => `<a class="rama" href="#/rama/${r.id}" style="--c:${r.color}"><img src="${r.foto || dibujo(r.tipo, mezclar(r.color, '#ffffff', .45), false, r.color)}" alt="" width="400" height="400" loading="lazy"><strong>${r.nombre}</strong></a>`).join('')}</div></section>`;
};
const vacio = (que) => `<div class="vacio"><p>Todavía no subimos fotos de <b>${esc(que)}</b>, pero puede que esté en la tienda.</p>${boton('Preguntar por ' + esc(que), `¡Hola! Vi su catálogo y busco productos de *${que}*. ¿Qué tienen disponible?`)}</div>`;
const conFiltro = (lista, campo, nombre) => {
  const op = [...new Set(lista.map(p => p[campo]))];
  return `${op.length > 1 ? `<div class="filtros" role="group" aria-label="Filtrar"><button type="button" aria-pressed="true" data-f="">Todo</button>${op.map(o => `<button type="button" aria-pressed="false" data-f="${o}">${esc(nombre(o))}</button>`).join('')}</div>` : ''}
  <div class="rejilla">${lista.map(p => tarjeta(p).replace('<article', `<article data-v="${p[campo]}"`)).join('')}</div>`;
};
const paginaGrupo = g => { const l = productosDe(g.id); return `
  <div class="grupo"><div class="grupo-lado">${video(g)}</div><div>
    <a class="miga" href="#/rama/${g.rama}">${ramaDe(g.rama).nombre}</a><h1 tabindex="-1">${esc(g.nombre)}</h1>
    ${l.length ? conFiltro(l, 'tipo', o => tipoDe(o).nombre) : vacio(g.nombre)}</div></div>`; };
const paginaTipo = t => { const l = PRODUCTOS.filter(p => p.tipo === t.id); return `<div class="lista"><a class="miga" href="#/categorias">Categorías</a><h1 tabindex="-1">${t.nombre}</h1>${l.length ? conFiltro(l, 'grupo', o => grupoDe(o).corto || grupoDe(o).nombre) : vacio(t.nombre)}</div>`; };
const paginaRama = r => { const gs = GRUPOS.filter(g => g.rama === r.id), l = PRODUCTOS.filter(p => grupoDe(p.grupo).rama === r.id);
  return `<div class="lista"><h1 tabindex="-1">${r.nombre}</h1>${gs.length ? `<div class="circulos">${gs.map(circulo).join('')}</div>` : ''}${l.length ? conFiltro(l, 'tipo', o => tipoDe(o).nombre) : vacio(r.nombre)}</div>`; };
const paginaProducto = p => { const g = grupoDe(p.grupo), otros = productosDe(g.id).filter(o => o !== p); return `
  <div class="ficha"><div class="galeria" tabindex="0" aria-label="Fotos del producto">${fotos(p).map((s, i) => `<img src="${s}" alt="${esc(p.nombre)}, foto ${i + 1}" width="400" height="400">`).join('')}</div>
    <div class="ficha-datos"><a class="miga" href="#/grupo/${g.id}">${esc(g.nombre)}</a><h1 tabindex="-1">${esc(p.nombre)}</h1>
    <dl><div><dt>Grupo</dt><dd>${esc(g.nombre)}</dd></div>${p.integrante ? `<div><dt>Integrante</dt><dd>${esc(p.integrante)}</dd></div>` : ''}<div><dt>Categoría</dt><dd>${tipoDe(p.tipo).nombre}</dd></div></dl>
    ${boton('Preguntar por WhatsApp', mensaje(p))}<p class="nota">Se abre WhatsApp con el mensaje listo. Ahí te dicen precio y disponibilidad.</p></div></div>
  ${otros.length ? `<section class="bloque">${titulo('Más de ' + esc(g.nombre), '', vermas('/grupo/' + g.id, g.nombre))}<div class="rejilla">${otros.slice(0, 4).map(tarjeta).join('')}</div></section>` : ''}`; };
const paginaCategorias = () => `<div class="lista"><h1 tabindex="-1">Categorías</h1><div class="categorias grandes">${TIPOS.map(categoria).join('')}</div></div>`;
const red = (n, url) => url ? `<a href="${esc(url)}" target="_blank" rel="noopener">${n}</a>` : `<span class="falta">${n} <small>falta el enlace</small></span>`;
const redes = () => `${red('TikTok', TIENDA.tiktok)}${red('Instagram', TIENDA.instagram)}`;
const saludo = '¡Hola! Vi su catálogo y quiero hacer una consulta.';
const paginaContacto = () => `<div class="contacto"><h1 tabindex="-1">Escríbenos</h1><p>¿No encuentras lo de tu grupo? Pregunta, puede que esté en la tienda.</p>${boton('Abrir WhatsApp', saludo)}<div class="redes">${redes()}</div></div>`;

/* ---------- rutas ---------- */
const marco = $('#contenido'), posicion = {}; let ruta = null, porClic = false, alSalir = [];
history.scrollRestoration = 'manual';
const pintar = () => {
  if (location.hash && !location.hash.startsWith('#/')) return;      // «Ir al contenido»
  const nueva = location.hash.slice(1) || '/', [, a, b] = nueva.split('/');
  const busca = { grupo: grupoDe, tipo: tipoDe, rama: ramaDe, producto: id => PRODUCTOS.find(p => p.id === id) }[a];
  const dato = busca && busca(b), primera = ruta === null;
  alSalir.forEach(f => f()); alSalir = [];
  marco.innerHTML = dato ? { grupo: paginaGrupo, tipo: paginaTipo, rama: paginaRama, producto: paginaProducto }[a](dato)
    : a === 'categorias' ? paginaCategorias() : a === 'contacto' ? paginaContacto() : inicio();
  ruta = nueva; $('#menu').open && $('#menu').close();
  document.title = `${dato ? dato.nombre + (dato.grupo ? ' – ' + grupoDe(dato.grupo).nombre : '') : 'Catálogo de K-pop, BL y danmei'} | ${TIENDA.nombre}`;
  $$('.nav a, .barra a[href]').forEach(e => e.getAttribute('href') === '#' + nueva ? e.setAttribute('aria-current', 'page') : e.removeAttribute('aria-current'));
  activar();
  scrollTo({ top: porClic || primera ? 0 : posicion[nueva] || 0, behavior: 'instant' }); porClic = false;
  if (!primera) $('h1', marco)?.focus({ preventScroll: true });
};
addEventListener('hashchange', pintar);
addEventListener('scroll', () => { if (ruta === (location.hash.slice(1) || '/')) posicion[ruta] = scrollY; }, { passive: true });

/* ---------- movimiento ---------- */
function activar() {
  /* los videos se descargan y corren solo cuando se ven */
  const ver = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: si }) => {
    if (si && !calmo && !v.dataset.quieto) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause();
  }), { threshold: .25 });
  $$('video', marco).forEach(v => ver.observe(v)); alSalir.push(() => ver.disconnect());
  $$('.pausa', marco).forEach(b => { const v = b.previousElementSibling;
    const poner = () => { b.innerHTML = icono(v.paused ? 'play' : 'pausa'); b.setAttribute('aria-label', v.paused ? 'Reproducir video' : 'Pausar video'); };
    v.onplay = v.onpause = poner; poner();
    b.onclick = () => { if (v.paused) { delete v.dataset.quieto; if (!v.src) v.src = v.dataset.src; v.play(); } else { v.dataset.quieto = 1; v.pause(); } }; });

  $$('[data-carrusel]', marco).forEach(c => {
    const pista = $('.pista, .fila', c), hijos = [...pista.children], centro = c.dataset.carrusel === 'centro';
    const actual = () => { const m = pista.scrollLeft + (centro ? pista.clientWidth / 2 : 0);
      return hijos.reduce((k, h, i) => Math.abs(h.offsetLeft + (centro ? h.offsetWidth / 2 : 0) - m) < Math.abs(hijos[k].offsetLeft + (centro ? hijos[k].offsetWidth / 2 : 0) - m) ? i : k, 0); };
    const ir = (i, b) => { const h = hijos[i]; pista.scrollTo({ left: centro ? h.offsetLeft - (pista.clientWidth - h.offsetWidth) / 2 : h.offsetLeft, behavior: b || (calmo ? 'instant' : 'smooth') }); };
    const marcar = () => { const k = actual(); if (centro) hijos.forEach((h, i) => h.classList.toggle('activa', i === k)); };
    $$('[data-ir]', c).forEach(b => b.onclick = () => {
      const fin = pista.scrollLeft >= pista.scrollWidth - pista.clientWidth - 4, d = +b.dataset.ir;
      ir(!centro && fin && d > 0 ? 0 : (actual() + d + hijos.length) % hijos.length); });
    let pend; pista.addEventListener('scroll', () => { pend ||= requestAnimationFrame(() => { pend = 0; marcar(); }); }, { passive: true });
    if (centro) ir(1, 'instant'); marcar();
  });

  /* portadas que se inclinan siguiendo el mouse */
  if (!calmo && matchMedia('(hover:hover)').matches) $$('.rama, .grupo .video', marco).forEach(e => {
    e.onpointermove = ev => { const r = e.getBoundingClientRect(); e.style.setProperty('--ry', ((ev.clientX - r.left) / r.width - .5) * 7 + 'deg'); e.style.setProperty('--rx', (.5 - (ev.clientY - r.top) / r.height) * 7 + 'deg'); };
    e.onpointerleave = () => { e.style.setProperty('--rx', '0deg'); e.style.setProperty('--ry', '0deg'); }; });

  $$('.filtros', marco).forEach(f => f.onclick = ev => { const b = ev.target.closest('button'); if (!b) return;
    $$('button', f).forEach(x => x.setAttribute('aria-pressed', x === b));
    $$('.tarjeta', f.nextElementSibling).forEach(t => t.hidden = !!b.dataset.f && t.dataset.v !== b.dataset.f); });
}

/* ---------- menú y buscador ---------- */
const menu = $('#menu'), campo = $('#busca');
const buscar = () => {
  const q = plano(campo.value.trim()), hay = t => plano(t).includes(q);
  const lista = r => { const gs = GRUPOS.filter(g => g.rama === r.id && (!q || hay(g.nombre + ' ' + (g.corto || '')))).sort((a, b) => a.nombre.localeCompare(b.nombre));
    return gs.length ? `<section><h2><a href="#/rama/${r.id}">${r.nombre}</a></h2><ul>${gs.map(g => `<li><a href="#/grupo/${g.id}">${esc(g.nombre)}</a></li>`).join('')}</ul></section>` : ''; };
  const ps = q ? PRODUCTOS.filter(p => { const t = [p.nombre, grupoDe(p.grupo).nombre, grupoDe(p.grupo).corto || '', p.integrante || '', tipoDe(p.tipo).nombre].join(' '); return q.split(/\s+/).every(w => plano(t).includes(w)); }) : [];
  const tipos = q ? '' : `<section><h2><a href="#/categorias">Categorías</a></h2><ul>${TIPOS.map(t => `<li><a href="#/tipo/${t.id}">${t.nombre}</a></li>`).join('')}</ul></section>`;
  const res = ps.length ? `<section><h2>Productos</h2><div class="hallados">${ps.slice(0, 8).map(p => `<a href="#/producto/${p.id}"><img src="${fotos(p)[0]}" alt="" width="56" height="56"><span>${esc(p.nombre)}<small>${esc(grupoDe(p.grupo).nombre)}</small></span></a>`).join('')}</div></section>` : '';
  $('#resultados').innerHTML = (res + tipos + RAMAS.map(lista).join('')) || vacio(campo.value.trim());
};
campo.oninput = buscar;
$('.cerrar').onclick = () => menu.close();
menu.onclick = e => { if (e.target === menu) menu.close(); };
document.addEventListener('click', e => {
  const m = e.target.closest('[data-menu]');
  if (m) { campo.value = ''; buscar(); menu.showModal(); menu.scrollTop = 0; m.dataset.menu === 'buscar' ? campo.focus() : $('.cerrar').focus(); return; }
  const a = e.target.closest('a[href^="#/"]'); if (!a) return;
  porClic = true;
  if (a.getAttribute('href') === '#' + ruta) { menu.open && menu.close(); scrollTo({ top: 0, behavior: calmo ? 'instant' : 'smooth' }); porClic = false; }
});

/* ---------- marco fijo ---------- */
$('[data-nombre]').textContent = TIENDA.nombre;
$('[data-wa-general]').href = wa(saludo);
$('#pie').innerHTML = `<p class="pie-nombre">${esc(TIENDA.nombre)}</p><div class="redes">${boton('WhatsApp', saludo)}${redes()}</div>${TIENDA.muestra ? '<p class="nota">Muestra de diseño: imágenes de ejemplo y productos provisionales.</p>' : ''}`;
pintar();
