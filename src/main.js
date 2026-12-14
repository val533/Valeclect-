import '@fontsource-variable/open-sans'
import './style.css'

const productos = [
  { id: 'arana', nombre: 'Anillo de araña', precio: 25000, imagen: 'anillo de araña.jpeg' },
  { id: 'sol', nombre: 'Anillo de sol', precio: 20000, imagen: 'anillo de oro.jpeg' },
  { id: 'ojo', nombre: 'Anillo de ojo', precio: 15000, imagen: 'anillo de ojo.jpeg' },
]

const servicios = [
  {
    nombre: 'LOGOTIPO',
    imagen: 'servicio-logotipo.webp',
    pasos: ['Conocemos tu marca y tu idea', 'Bocetos y propuestas', 'Ajustes de color y tipografía', 'Entrega de archivos finales'],
  },
  {
    nombre: 'BRANDING',
    imagen: 'servicio-branding.webp',
    pasos: ['Definimos la personalidad de la marca', 'Logo, paleta y tipografías', 'Aplicaciones de la identidad', 'Entrega del manual de marca'],
  },
  {
    nombre: 'PACKAGING',
    imagen: 'servicio-packaging.webp',
    pasos: ['Analizamos el producto y su público', 'Diseño del empaque y su troquel', 'Maqueta (mockup) y ajustes', 'Arte final para impresión'],
  },
]

const $ = (selector) => document.querySelector(selector)
const $$ = (selector) => document.querySelectorAll(selector)
const pesos = (valor) => '$' + valor.toLocaleString('es-CO')

/* ---------- Contenido ---------- */
$('#servicios-lista').innerHTML = servicios
  .map(
    (s, i) => `
    <article class="aparecer text-center" style="--i:${i}">
      <h2 class="mx-auto mb-6 w-fit border border-marca px-7 py-3 text-2xl lg:text-3xl">${s.nombre}</h2>
      <button type="button" data-servicio="${i}" class="group mx-auto block w-full max-w-sm">
        <span class="flex h-96 items-center justify-center overflow-hidden md:h-72 lg:h-96">
          <img src="${encodeURI(s.imagen)}" alt="Ejemplo de ${s.nombre.toLowerCase()}" class="h-full w-full object-contain transition duration-500 group-hover:scale-105" />
        </span>
        <span class="mt-5 block font-bold transition group-hover:text-marca">PROCESO DE UN<br />${s.nombre}</span>
      </button>
    </article>`,
  )
  .join('')

$('#tienda-lista').innerHTML = productos
  .map(
    (p, i) => `
    <article class="aparecer group mx-auto w-full max-w-sm text-center" style="--i:${i}">
      <div class="aspect-[3/2] overflow-hidden rounded-sm shadow-md transition duration-300 group-hover:-translate-y-2 group-hover:shadow-xl">
        <img src="${encodeURI(p.imagen)}" alt="${p.nombre}" class="h-full w-full object-cover transition duration-500 group-hover:scale-110" />
      </div>
      <h2 class="mt-6 text-3xl font-bold">${p.nombre}</h2>
      <p class="mt-2 text-2xl font-bold">${pesos(p.precio)}</p>
      <button type="button" data-comprar="${p.id}" class="boton mt-4 w-3/4">compra</button>
    </article>`,
  )
  .join('')

$('#selector-lista').innerHTML = productos
  .map(
    (p, i) => `
    <button type="button" data-comprar="${p.id}" class="aparecer group text-sm font-bold" style="--i:${i}">
      <img src="${encodeURI(p.imagen)}" alt="" class="aspect-square w-full rounded-lg object-cover transition group-hover:scale-105" />
      <span class="mt-2 block">${p.nombre}</span>
      <span class="block">${pesos(p.precio)}</span>
    </button>`,
  )
  .join('')

/* ---------- Carrito (un producto, como en el diseño) ---------- */
let carrito = { id: null, cantidad: 1 }
try {
  const guardado = JSON.parse(sessionStorage.getItem('valeclect'))
  if (productos.some((p) => p.id === guardado?.id)) carrito = guardado
} catch {
  // Sin almacenamiento disponible: el carrito vive solo en memoria
}

function pintarResumen() {
  const producto = productos.find((p) => p.id === carrito.id)
  $('#sin-producto').hidden = Boolean(producto)
  $('#formulario').hidden = !producto
  try {
    sessionStorage.setItem('valeclect', JSON.stringify(carrito))
  } catch {
    // Ignorar: modo privado o almacenamiento bloqueado
  }
  if (!producto) return

  const total = producto.precio * carrito.cantidad
  $('#resumen-imagen').src = encodeURI(producto.imagen)
  $('#resumen-imagen').alt = producto.nombre
  $('#resumen-nombre').textContent = producto.nombre
  $('#resumen-precio').textContent = pesos(producto.precio)
  $('#cantidad').textContent = carrito.cantidad
  $('#subtotal').textContent = pesos(total)
  $('#total').textContent = pesos(total)
}

/* ---------- Navegación por hash (funciona en hosting estático) ---------- */
function navegar() {
  const pedida = location.hash.slice(1)
  const vista = $(`[data-vista="${CSS.escape(pedida)}"]`) ? pedida : 'inicio'

  $$('[data-vista]').forEach((s) => (s.hidden = s.dataset.vista !== vista))
  $$('[data-nav]').forEach((a) => {
    if (a.dataset.nav === vista) a.setAttribute('aria-current', 'page')
    else a.removeAttribute('aria-current')
  })
  cerrarMenu()
  if (modal.open) modal.close()
  window.scrollTo({ top: 0 })
}

function cerrarMenu() {
  $('#menu').classList.remove('abierto')
  $('#menu-boton').setAttribute('aria-expanded', 'false')
}

$('#menu-boton').addEventListener('click', () => {
  const abierto = $('#menu').classList.toggle('abierto')
  $('#menu-boton').setAttribute('aria-expanded', String(abierto))
})

/* ---------- Ventana emergente ---------- */
const modal = $('#modal')
let temporizador

function abrirModal(html) {
  $('#modal-contenido').innerHTML = html
  if (!modal.open) modal.showModal()
}

modal.addEventListener('close', () => clearTimeout(temporizador))
modal.addEventListener('click', (e) => {
  if (e.target === modal || e.target.closest('[data-cerrar]')) modal.close()
})

function mostrarProceso({ nombre, pasos }) {
  abrirModal(`
    <h2 id="modal-titulo" class="titulo">Proceso de un ${nombre.toLowerCase()}</h2>
    <ol class="mt-6 space-y-3 text-left">
      ${pasos
        .map(
          (paso, i) => `
        <li class="aparecer flex items-center gap-4" style="--i:${i}">
          <span class="grid size-9 shrink-0 place-items-center rounded-full bg-marca font-bold">${i + 1}</span>${paso}
        </li>`,
        )
        .join('')}
    </ol>
    <button type="button" class="boton mt-8" data-cerrar>cerrar</button>`)
}

/* ---------- Pasarela de pago simulada ---------- */
function abrirPasarela() {
  const producto = productos.find((p) => p.id === carrito.id)
  const metodo = $('#formulario').elements.pago.value
  abrirModal(`
    <h2 id="modal-titulo" class="titulo">Pasarela de demostración</h2>
    <p class="mt-4">${metodo}</p>
    <p class="mt-2 text-3xl font-bold">${pesos(producto.precio * carrito.cantidad)}</p>
    <p class="mt-2 text-sm text-neutral-500">No se hará ningún cobro real.</p>
    <button type="button" class="boton mt-6 w-full" id="pagar">simular pago</button>
    <button type="button" class="mt-4 underline" data-cerrar>cancelar</button>`)
  $('#pagar').addEventListener('click', procesarPago)
}

function procesarPago() {
  abrirModal(`
    <div class="girar mx-auto size-14 rounded-full border-4 border-marca/30 border-t-marca"></div>
    <h2 id="modal-titulo" class="mt-5 text-xl">Procesando pago…</h2>`)
  temporizador = setTimeout(mostrarExito, 1800)
}

function mostrarExito() {
  const referencia = 'VAL-' + Date.now().toString(36).toUpperCase().slice(-6)
  abrirModal(`
    <div class="rebote mx-auto grid size-20 place-items-center rounded-full bg-marca text-4xl text-white">✓</div>
    <h2 id="modal-titulo" class="titulo mt-5">¡Compra confirmada!</h2>
    <p class="mt-3">Gracias, <strong id="cliente"></strong>.</p>
    <p class="mt-1">Pedido de prueba <strong>${referencia}</strong></p>
    <p class="mt-3 text-sm text-neutral-500">Esto es una demostración: no se cobró ni se enviará nada.</p>
    <button type="button" class="boton mt-6" data-cerrar>listo</button>`)
  // textContent: lo que escribe la persona nunca se interpreta como HTML
  $('#cliente').textContent = $('#formulario').elements.nombre.value.trim()

  lanzarConfeti()

  modal.addEventListener(
    'close',
    () => {
      $('#formulario').reset()
      carrito = { id: null, cantidad: 1 }
      pintarResumen()
      location.hash = 'tienda'
    },
    { once: true },
  )
}

function lanzarConfeti() {
  const colores = ['#8cc040', '#fbbf24', '#f472b6', '#38bdf8']
  for (let i = 0; i < 60; i++) {
    const papel = document.createElement('i')
    papel.className = 'confeti'
    papel.style.left = Math.random() * 100 + 'vw'
    papel.style.background = colores[i % colores.length]
    papel.style.animationDelay = Math.random() * 0.6 + 's'
    papel.addEventListener('animationend', () => papel.remove())
    $('#modal-contenido').append(papel)
  }
}

/* ---------- Pie de página ---------- */
$('#anio').textContent = new Date().getFullYear()
// Sin cambiar el hash, para no saltar a la vista de inicio
$('#arriba').addEventListener('click', (e) => {
  e.preventDefault()
  window.scrollTo({ top: 0, behavior: 'smooth' })
})

/* ---------- Validación ---------- */
function validarCampo(campo) {
  const valor = campo.value.trim()
  let mensaje = ''
  if (!valor) mensaje = 'Este campo es obligatorio.'
  else if (campo.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)) mensaje = 'Escribe un correo válido.'
  campo.setAttribute('aria-invalid', String(Boolean(mensaje)))
  campo.parentElement.querySelector('.error').textContent = mensaje
  return !mensaje
}

$('#formulario').addEventListener('submit', (e) => {
  e.preventDefault()
  const form = e.currentTarget
  const invalidos = [...form.querySelectorAll('.campo')].filter((c) => !validarCampo(c))
  const sinPago = !form.elements.pago.value
  $('#error-pago').textContent = sinPago ? 'Elige un método de pago.' : ''

  if (invalidos.length) invalidos[0].focus()
  else if (sinPago) form.querySelector('[name="pago"]').focus()
  else abrirPasarela()
})

$('#formulario').addEventListener('input', (e) => {
  if (e.target.name === 'pago') $('#error-pago').textContent = ''
  else if (e.target.getAttribute('aria-invalid') === 'true') validarCampo(e.target)
})

$('#formulario').addEventListener('reset', () => {
  $$('.campo').forEach((c) => c.removeAttribute('aria-invalid'))
  $$('.error').forEach((c) => (c.textContent = ''))
})

/* ---------- Clics ---------- */
document.addEventListener('click', (e) => {
  const comprar = e.target.closest('[data-comprar]')
  const cantidad = e.target.closest('[data-cantidad]')
  const servicio = e.target.closest('[data-servicio]')

  if (comprar) {
    carrito = { id: comprar.dataset.comprar, cantidad: 1 }
    pintarResumen()
    location.hash = 'contacto'
  } else if (cantidad) {
    carrito.cantidad = Math.min(10, Math.max(1, carrito.cantidad + Number(cantidad.dataset.cantidad)))
    pintarResumen()
  } else if (servicio) {
    mostrarProceso(servicios[servicio.dataset.servicio])
  }
})

window.addEventListener('hashchange', navegar)
pintarResumen()
navegar()
