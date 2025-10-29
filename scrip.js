/*
  scrip.js - Comportamiento de menú y carrito (reemplazar todo el archivo por este)
*/
const productos = {
  "lip-gloss": { nombre: "Lip Gloss", precio: 9000 },
  "base": { nombre: "Base de Maquillaje", precio: 20300 },
  "corrector": { nombre: "Corrector de Ojos", precio: 15000 },
  "arqueador": { nombre: "Arqueador de Ojos", precio: 9000 },
  "delineador-liquido": { nombre: "Delineador Líquido", precio: 7200 },
  "delineador-marron": { nombre: "Delineador Marrón", precio: 7200 },
  "delineador-labios": { nombre: "Delineador de Labios", precio: 6800 },
  "sombras": { nombre: "Sombras de Ojos", precio: 18300 },
  "oleo": { nombre: "Óleo Capilar", precio: 30000 },
  "crema-skala-rizos": { nombre: "Crema Skala para rizos ", precio: 7000 },
  "mascarilla-rizadas": { nombre: "Mascarilla Skala para rizadas", precio: 8000 },
  "cepillo-para-rizadas": { nombre: "Cepillo para rizadas", precio: 5000 },
  "skala-lacio": { nombre: "Crema Skala para lacias", precio: 7000 },
  "skala-expert": { nombre: "Crema Skala expert", precio: 7000 },
  "cepillo-para-lacias": { nombre: "Cepillo para lacias", precio: 5000 },
};

function loadCarritoFromStorage() {
  const raw = JSON.parse(localStorage.getItem('carrito'));
  if (!raw) return {};
  if (Array.isArray(raw)) {
    const obj = {};
    raw.forEach(id => {
      if (!id) return;
      obj[id] = (obj[id] || 0) + 1;
    });
    return obj;
  }
  if (typeof raw === 'object') return raw;
  return {};
}

let carrito = loadCarritoFromStorage();

function saveCarrito() {
  localStorage.setItem('carrito', JSON.stringify(carrito));
}

function cambiarCantidad(id, delta) {
  const qtySpan = document.getElementById(`qty-${id}`);
  if (!qtySpan) return;
  let cantidad = parseInt(qtySpan.textContent, 10) || 1;
  cantidad += delta;
  if (cantidad < 1) cantidad = 1;
  qtySpan.textContent = cantidad;
}

function agregarAlCarritoConCantidad(id) {
  const qtySpan = document.getElementById(`qty-${id}`);
  const cantidad = parseInt(qtySpan?.textContent, 10) || 1;
  carrito[id] = (carrito[id] || 0) + cantidad;
  if (qtySpan) qtySpan.textContent = 1;
  actualizarCarrito();
}

function eliminarDelCarrito(id) {
  delete carrito[id];
  actualizarCarrito();
}

function vaciarCarrito() {
  carrito = {};
  actualizarCarrito();
}

function actualizarCarrito() {
  const ul = document.getElementById('listaCarrito');
  const totalEl = document.getElementById('totalProductos');
  if (!ul) return;
  ul.innerHTML = '';
  let cantidadTotal = 0;
  let totalDinero = 0;
  for (const id in carrito) {
    if (!Object.prototype.hasOwnProperty.call(carrito, id)) continue;
    const qty = carrito[id];
    const info = productos[id] || { nombre: id, precio: 0 };
    cantidadTotal += qty;
    totalDinero += qty * (info.precio || 0);

    const li = document.createElement('li');
    li.className = 'carrito-item';
    li.dataset.id = id;
    li.innerHTML = `
      <div class="item-info">
        <strong>${info.nombre}</strong>
        <div class="item-meta">x<span class="item-qty">${qty}</span> — $${(info.precio || 0)} c/u — Subtotal: $${qty * (info.precio || 0)}</div>
      </div>
      <div class="item-actions">
        <button class="remove-btn" data-action="remove" aria-label="eliminar">✖</button>
      </div>
    `;
    ul.appendChild(li);
  }
  if (totalEl) totalEl.textContent = `Total productos: ${cantidadTotal} | Total $: ${totalDinero}`;
  saveCarrito();
}

document.addEventListener('click', (e) => {
  const target = e.target;
  const carritoList = document.getElementById('listaCarrito');
  if (carritoList && carritoList.contains(target)) {
    const li = target.closest('.carrito-item');
    if (!li) return;
    const id = li.dataset.id;
    const action = target.dataset.action;
    if (action === 'remove') {
      eliminarDelCarrito(id);
      return;
    }
  }
});

document.addEventListener('DOMContentLoaded', () => {
  actualizarCarrito();

  const carritoBtns = document.querySelectorAll('#carrito-btn');
  const carritoEl = document.getElementById('carrito');
  const vaciarBtn = document.getElementById('vaciarCarrito');
  const menuToggles = document.querySelectorAll('.menu-toggle');
  const navs = document.querySelectorAll('.nav-links');

  carritoBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!carritoEl) return;
      carritoEl.classList.toggle('active');
      const isOpen = carritoEl.classList.contains('active');
      carritoEl.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
    });
  });

  if (vaciarBtn) vaciarBtn.addEventListener('click', (e) => { e.stopPropagation(); vaciarCarrito(); });

  menuToggles.forEach(toggle => {
    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const header = toggle.closest('header');
      const nav = header ? header.querySelector('.nav-links') : document.querySelector('.nav-links');
      if (!nav) return;
      nav.classList.toggle('active');
    });
  });

  document.addEventListener('click', (e) => {
    const ignore = e.target.closest('.menu-toggle, .nav-links, #carrito, #carrito-btn');
    if (ignore) return;
    navs.forEach(n => n.classList.remove('active'));
    if (carritoEl) {
      carritoEl.classList.remove('active');
      carritoEl.setAttribute('aria-hidden', 'true');
    }
  });

  let scrollTimer;
  const onScrollClose = () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      navs.forEach(n => n.classList.remove('active'));
      if (carritoEl) carritoEl.classList.remove('active');
    }, 120);
  };
  window.addEventListener('scroll', onScrollClose, { passive: true });
  window.addEventListener('touchmove', onScrollClose, { passive: true });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      navs.forEach(n => n.classList.remove('active'));
      if (carritoEl) carritoEl.classList.remove('active');
    }
  });
  window.addEventListener('blur', () => {
    navs.forEach(n => n.classList.remove('active'));
    if (carritoEl) carritoEl.classList.remove('active');
  });

  document.querySelectorAll('.nav-links a').forEach(a => {
    a.addEventListener('click', () => navs.forEach(n => n.classList.remove('active')));
  });
});
/* --- EmailJS: envío de formulario (IDs proporcionados) --- */
(function(){
  try { emailjs.init('JAQPYTAKp4MJ4Sn8J'); } catch (e) { console.warn(e); }

  const run = () => {
    const form = document.getElementById('contactForm');
    const sendBtn = document.getElementById('sendBtn');
    const status = document.getElementById('formStatus');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      sendBtn.disabled = true;
      const prev = sendBtn.textContent;
      sendBtn.textContent = 'Enviando...';
      status.textContent = '';

      const templateParams = {
        from_name: form.from_name.value.trim(),
        reply_to: form.reply_to.value.trim(),
        message: form.message.value.trim(),
        to_email: form.to_email?.value?.trim() || ''
      };

      // Primer envío: notificación a tu correo
      emailjs.send('service_1vfl0of', 'template_atr1xae', templateParams)
        .then((response) => {
          console.log('Primera notificación enviada', response);
          
          // Segundo envío: auto-reply al cliente
          return emailjs.send('service_1vfl0of', 'template_1aubukt', {
            from_name: templateParams.from_name,
            reply_to: templateParams.reply_to
          });
        })
        .then(() => {
          sendBtn.disabled = false;
          sendBtn.textContent = prev;
          status.style.color = 'green';
          status.textContent = 'Mensaje enviado correctamente. Revisa tu correo para la confirmación.';
          form.reset();
        })
        .catch((err) => {
          sendBtn.disabled = false;
          sendBtn.textContent = prev;
          status.style.color = 'crimson';
          status.textContent = 'Error al enviar. Por favor, intenta nuevamente.';
          console.error('EmailJS error', err);
        });
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else { run(); }
})();
