/* TODO lo que cambia de la tienda vive aquí. La página se arma sola con estos datos. */
const TIENDA = {
  nombre: 'Tu Tienda',      // PROVISIONAL
  whatsapp: '',             // 591 + número, sin + ni espacios. Vacío = WhatsApp deja elegir el contacto
  tiktok: '',               // enlace completo
  instagram: '',            // enlace completo
  muestra: true             // true = aviso de «dibujos provisionales»
};

const RAMAS = [
  { id: 'kpop',   nombre: 'K-pop',  color: '#1557FF', tipo: 'album' },
  { id: 'bl',     nombre: 'BL',     color: '#E2447A', tipo: 'revista', foto: 'img/muestra/revista-roja.webp' },
  { id: 'danmei', nombre: 'Danmei', color: '#B3261E', tipo: 'standee', foto: 'img/muestra/standee.webp' },
  { id: 'yaoi',   nombre: 'Yaoi',   color: '#6D3BD1', tipo: 'revista', foto: 'img/muestra/revista.webp' }
];

const TIPOS = [
  { id: 'album',     nombre: 'Álbumes',            color: '#E5383B', foto: 'img/muestra/album-rojo-1.webp' },
  { id: 'lightstick',nombre: 'Lightsticks',        color: '#1557FF', foto: 'img/muestra/lightstick-rosado.webp' },
  { id: 'photocard', nombre: 'Photocards',         color: '#8A4FFF', foto: 'img/muestra/photocards.webp' },
  { id: 'peluche',   nombre: 'Peluches',           color: '#FFB000', foto: 'img/muestra/peluche-rosado-1.webp' },
  { id: 'ropa',      nombre: 'Ropa y gorras',      color: '#2B2D42', foto: 'img/muestra/gorra.webp' },
  { id: 'llavero',   nombre: 'Adornos y llaveros', color: '#12A594', foto: 'img/muestra/llavero-rosado.webp' },
  { id: 'taza',      nombre: 'Tazas',              color: '#F2709C', foto: 'img/muestra/taza.webp' },
  { id: 'revista',   nombre: 'Revistas y mangas',  color: '#3A86C8', foto: 'img/muestra/revista.webp' }
];

/* Grupos con color propio. destacado = círculo de la portada; video = nombre del .mp4 en /video */
const GRUPOS = [
  { id: 'bts',        nombre: 'BTS',        rama: 'kpop', color: '#6B3FD4', destacado: 1, video: 'bts' },
  { id: 'stray-kids', nombre: 'Stray Kids', sigla: 'SKZ', rama: 'kpop', color: '#D62839', destacado: 2, video: 'stray-kids' },
  { id: 'twice',      nombre: 'TWICE',      rama: 'kpop', color: '#F2587A', destacado: 3, video: 'twice' },
  { id: 'seventeen',  nombre: 'SEVENTEEN',  rama: 'kpop', color: '#3D7DD8', destacado: 4 },
  { id: 'enhypen',    nombre: 'ENHYPEN',    rama: 'kpop', color: '#20232E', destacado: 5 },
  { id: 'ateez',      nombre: 'ATEEZ',      rama: 'kpop', color: '#E0641B', destacado: 6 },
  { id: 'blackpink',  nombre: 'BLACKPINK',  rama: 'kpop', color: '#E63E8C', destacado: 7, foto: 'img/muestra/lightstick-rosado.webp' },
  { id: 'txt',        nombre: 'TXT',        rama: 'kpop', color: '#1493B8', destacado: 8 },
  { id: 'tgcf', nombre: 'Heaven Official’s Blessing', corto: 'TGCF', rama: 'danmei', color: '#B3261E' },
  { id: 'mdzs', nombre: 'Mo Dao Zu Shi',              corto: 'MDZS', rama: 'danmei', color: '#34495E' },
  { id: 'bed-friend',     nombre: 'Bed Friend',     rama: 'bl', color: '#C94F2D' },
  { id: 'semantic-error', nombre: 'Semantic Error', rama: 'bl', color: '#C42348' }
];
/* PROVISIONAL: lista para probar el buscador hasta tener los 59 reales de la tienda */
('aespa,NCT 127,NCT DREAM,WayV,EXO,Red Velvet,SHINee,Super Junior,Girls’ Generation,RIIZE,NMIXX,ITZY,DAY6,' +
 'Xdinary Heroes,GOT7,2PM,NewJeans,LE SSERAFIM,ILLIT,BOYNEXTDOOR,TWS,CORTIS,KATSEYE,&TEAM,IVE,MONSTA X,Kep1er,' +
 'ZEROBASEONE,THE BOYZ,CRAVITY,STAYC,i-dle,fromis_9,TREASURE,BABYMONSTER,BIGBANG,WINNER,iKON,ASTRO,MAMAMOO,' +
 'ONEUS,ONEWE,P1Harmony,SF9,VIXX,PENTAGON,BTOB,KARD,Dreamcatcher,LOONA,EVERGLOW').split(',').forEach((nombre, i) =>
  GRUPOS.push({ id: nombre.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), nombre, rama: 'kpop',
    color: ['#1557FF', '#D62839', '#12876F', '#6B3FD4', '#C2571A', '#20232E'][i % 6] }));

/* fotos: ['img/x-1.webp','img/x-2.webp'] (frente y reverso). Sin fotos, sale un dibujo provisional. */
const PRODUCTOS = [
  { id: 'bts-album',        nombre: 'Álbum, versión morada',     grupo: 'bts',        tipo: 'album', fotos: ['img/muestra/album-morado-1.webp', 'img/muestra/album-morado-2.webp'] },
  { id: 'bts-peluche',      nombre: 'Peluche azul',              grupo: 'bts',        tipo: 'peluche',   tono: '#35B6C9', fotos: ['img/muestra/peluche-azul-1.webp', 'img/muestra/peluche-azul-2.webp'] },
  { id: 'bts-lightstick',   nombre: 'Lightstick',                grupo: 'bts',        tipo: 'lightstick', fotos: ['img/muestra/lightstick-1.webp', 'img/muestra/lightstick-morado.webp'] },
  { id: 'bts-taza',         nombre: 'Taza blanca',               grupo: 'bts',        tipo: 'taza', fotos: ['img/muestra/taza.webp'] },
  { id: 'skz-album',        nombre: 'Álbum, versión roja',       grupo: 'stray-kids', tipo: 'album', fotos: ['img/muestra/album-rojo-1.webp', 'img/muestra/album-rojo-2.webp'] },
  { id: 'skz-peluche',      nombre: 'Peluche rosado',            grupo: 'stray-kids', tipo: 'peluche',   tono: '#EE5D9B', fotos: ['img/muestra/peluche-rosado-1.webp', 'img/muestra/peluche-rosado-2.webp'] },
  { id: 'skz-photocards',   nombre: 'Photocards sueltas',        grupo: 'stray-kids', tipo: 'photocard', integrante: 'Felix', fotos: ['img/muestra/photocards.webp'] },
  { id: 'skz-gorra',        nombre: 'Polera negra',              grupo: 'stray-kids', tipo: 'ropa',      tono: '#20232E', fotos: ['img/muestra/polera.webp'] },
  { id: 'twice-album',      nombre: 'Álbum, versión rosada',     grupo: 'twice',      tipo: 'album', fotos: ['img/muestra/album-rosado-1.webp', 'img/muestra/album-rosado-2.webp'] },
  { id: 'twice-lightstick', nombre: 'Lightstick',                grupo: 'twice',      tipo: 'lightstick', fotos: ['img/muestra/lightstick-1.webp', 'img/muestra/lightstick-rosado.webp'] },
  { id: 'twice-llavero',    nombre: 'Llavero de corazón',        grupo: 'twice',      tipo: 'llavero', fotos: ['img/muestra/llavero-rosado.webp'] },
  { id: 'twice-peluche',    nombre: 'Peluche amarillo',          grupo: 'twice',      tipo: 'peluche',   tono: '#FFC22E', fotos: ['img/muestra/peluche-amarillo-1.webp', 'img/muestra/peluche-amarillo-2.webp'] },
  { id: 'svt-lightstick',   nombre: 'Lightstick',                grupo: 'seventeen',  tipo: 'lightstick', fotos: ['img/muestra/lightstick-azul.webp', 'img/muestra/lightstick-1.webp'] },
  { id: 'enha-album',       nombre: 'Álbum, versión negra',      grupo: 'enhypen',    tipo: 'album', fotos: ['img/muestra/album-negro-1.webp', 'img/muestra/album-negro-2.webp'] },
  { id: 'ateez-llavero',    nombre: 'Llavero naranja',           grupo: 'ateez',      tipo: 'llavero', fotos: ['img/muestra/llavero-naranja.webp'] },
  { id: 'ateez-gorra',     nombre: 'Gorra negra',               grupo: 'ateez',      tipo: 'ropa', fotos: ['img/muestra/gorra.webp'] },
  { id: 'txt-peluche',      nombre: 'Peluche lila',              grupo: 'txt',        tipo: 'peluche',   tono: '#A98BE8', fotos: ['img/muestra/peluche-lila-1.webp', 'img/muestra/peluche-lila-2.webp'] },
  { id: 'tgcf-standee',     nombre: 'Figura acrílica',           grupo: 'tgcf',       tipo: 'llavero',   dibujo: 'standee', fotos: ['img/muestra/standee.webp'] },
  { id: 'mdzs-standee',     nombre: 'Figura acrílica',           grupo: 'mdzs',       tipo: 'llavero',   dibujo: 'standee', fotos: ['img/muestra/standee-2.webp'] },
  { id: 'bedfriend-revista',nombre: 'Revista',                   grupo: 'bed-friend', tipo: 'revista', fotos: ['img/muestra/revista-roja.webp'] },
  { id: 'semantic-manhwa',  nombre: 'Manhwa',                    grupo: 'semantic-error', tipo: 'revista', fotos: ['img/muestra/revista.webp'] }
];
