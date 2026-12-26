(() => {
  // Menú móvil
  const btn = document.querySelector('.menu-toggle');
  const menu = document.getElementById('menu');
  const cerrar = () => { menu.classList.remove('abierto'); btn.setAttribute('aria-expanded', 'false'); };
  btn.addEventListener('click', () => {
    const abrir = !menu.classList.contains('abierto');
    menu.classList.toggle('abierto', abrir);
    btn.setAttribute('aria-expanded', String(abrir));
  });
  menu.addEventListener('click', e => { if (e.target.closest('a')) cerrar(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('abierto')) { cerrar(); btn.focus(); }
  });
  document.getElementById('anio').textContent = new Date().getFullYear();

  // Utilidades (se usa textContent, nunca innerHTML, para no insertar HTML desde los datos)
  const el = (tag, texto, clase) => {
    const n = document.createElement(tag);
    if (texto !== undefined) n.textContent = texto;
    if (clase) n.className = clase;
    return n;
  };
  const pendiente = txt => el('p', txt, 'pendiente');
  const cargar = ruta => fetch(ruta).then(r => { if (!r.ok) throw new Error(ruta); return r.json(); });
  const fecha = new Intl.DateTimeFormat('es-CL', { day: 'numeric', month: 'long', year: 'numeric' });

  // Pastorales y redes (data/pastorales.json)
  const contPastorales = document.getElementById('lista-pastorales');
  cargar('data/pastorales.json').then(lista => {
    lista.forEach(p => {
      const art = el('article', undefined, 'tarjeta borde-superior');
      art.append(el('h3', p.nombre));
      art.append(p.descripcion ? el('p', p.descripcion) : pendiente('Descripción pendiente de redacción.'));
      if (p.contacto) art.append(el('p', 'Contacto: ' + p.contacto));
      if (p.redes && p.redes.length) {
        const ul = el('ul', undefined, 'lista-redes');
        p.redes.forEach(r => {
          const a = el('a', `${r.plataforma}: @${r.usuario}`);
          a.href = r.url;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.setAttribute('aria-label', `${p.nombre}, ${r.plataforma} (se abre en una pestaña nueva)`);
          const li = el('li');
          li.append(a);
          ul.append(li);
        });
        art.append(ul);
      }
      contPastorales.append(art);
    });
  }).catch(() => contPastorales.append(pendiente('No fue posible cargar las pastorales.')));

  // Noticias y avisos (data/noticias.json): solo se muestran los publicados
  document.querySelectorAll('.js-noticias').forEach(cont => {
    const limite = Number(cont.dataset.limite) || undefined;
    cargar('data/noticias.json').then(lista => {
      const pub = lista
        .filter(n => n.publicado)
        .sort((a, b) => b.fecha.localeCompare(a.fecha))
        .slice(0, limite);
      if (!pub.length) { cont.append(el('p', 'Por el momento no hay avisos publicados.')); return; }
      pub.forEach(n => {
        const art = el('article', undefined, 'tarjeta');
        const t = el('time', fecha.format(new Date(n.fecha + 'T00:00:00')));
        t.dateTime = n.fecha;
        art.append(t, el('h3', n.titulo), el('p', n.resumen));
        cont.append(art);
      });
    }).catch(() => cont.append(el('p', 'No fue posible cargar las noticias.')));
  });

  // Formulario de contacto: el envío queda desactivado hasta definir el endpoint
  const form = document.getElementById('form-contacto');
  const estado = document.getElementById('estado-form');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const url = form.dataset.endpoint;
    if (!url || url === 'PENDIENTE') {
      estado.textContent = 'El formulario aún no está conectado. Por ahora escriba a lasmercedes.ptealto@gmail.com.';
      return;
    }
    estado.textContent = 'Enviando…';
    try {
      const r = await fetch(url, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      form.reset();
      estado.textContent = 'Mensaje enviado. Gracias por escribirnos.';
    } catch {
      estado.textContent = 'No fue posible enviar el mensaje. Intente nuevamente.';
    }
  });
})();
