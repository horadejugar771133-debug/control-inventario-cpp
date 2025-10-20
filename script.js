// Estructura: { "CODIGO": { saldoFisico, saldoValorado, movimientos: [ [...], [...] ] } }
let inventario = {};

// Cargar datos al iniciar
function cargarDatos() {
  const guardado = localStorage.getItem("inventarioCPP");
  if (guardado) {
    inventario = JSON.parse(guardado);
  }
}

// Guardar datos
function guardarDatos() {
  localStorage.setItem("inventarioCPP", JSON.stringify(inventario));
}

// Inicializar
cargarDatos();

function registrarCompra() {
  const codigo = prompt("Código del producto (ej: TV01):");
  if (!codigo) return;

  if (!inventario[codigo]) {
    inventario[codigo] = { saldoFisico: 0, saldoValorado: 0, movimientos: [] };
  }

  const fecha = prompt("Fecha (dd/mm/aaaa):") || "01/01/2025";
  const factura = prompt("N° de Factura:") || "S/N";
  const cantidad = parseFloat(prompt("Cantidad comprada:"));
  const precioTotal = parseFloat(prompt("Precio total de la compra (Bs):"));

  if (isNaN(cantidad) || isNaN(precioTotal) || cantidad <= 0 || precioTotal < 0) {
    alert("❌ Datos inválidos.");
    return;
  }

  const prod = inventario[codigo];
  const nuevoSaldoFis = prod.saldoFisico + cantidad;
  const nuevoSaldoVal = prod.saldoValorado + precioTotal;
  const costoUnit = nuevoSaldoFis > 0 ? Number((nuevoSaldoVal / nuevoSaldoFis).toFixed(2)) : 0;

  prod.movimientos.push([
    fecha, "COMPRA", factura,
    cantidad, 0, nuevoSaldoFis,
    costoUnit,
    precioTotal, 0, nuevoSaldoVal
  ]);

  prod.saldoFisico = nuevoSaldoFis;
  prod.saldoValorado = nuevoSaldoVal;
  guardarDatos();
  alert("✅ Compra registrada.");
}

function registrarVenta() {
  const codigo = prompt("Código del producto (ej: TV01):");
  if (!codigo) return;

  if (!inventario[codigo] || inventario[codigo].saldoFisico <= 0) {
    alert("❌ Producto no existe o sin stock.");
    return;
  }

  const prod = inventario[codigo];
  const cantidad = parseFloat(prompt("Cantidad vendida:"));

  if (isNaN(cantidad) || cantidad <= 0 || cantidad > prod.saldoFisico) {
    alert("❌ Cantidad inválida o excede el stock.");
    return;
  }

  const fecha = prompt("Fecha (dd/mm/aaaa):") || "01/01/2025";
  const factura = prompt("N° de Factura:") || "S/N";

  const costoUnit = prod.movimientos.length > 0 ? prod.movimientos[prod.movimientos.length - 1][6] : 0;
  const valorSalida = Number((cantidad * costoUnit).toFixed(2));

  const nuevoSaldoFis = prod.saldoFisico - cantidad;
  const nuevoSaldoVal = prod.saldoValorado - valorSalida;

  prod.movimientos.push([
    fecha, "VENTA", factura,
    0, cantidad, nuevoSaldoFis,
    costoUnit,
    0, valorSalida, nuevoSaldoVal
  ]);

  prod.saldoFisico = nuevoSaldoFis;
  prod.saldoValorado = nuevoSaldoVal;
  guardarDatos();
  alert(`✅ Venta registrada. Valor: Bs ${valorSalida}`);
}

function verTarjeta() {
  const codigo = prompt("Ingrese el código del producto para ver su tarjeta:");
  if (!codigo) return;

  if (!inventario[codigo] || inventario[codigo].movimientos.length === 0) {
    document.getElementById("tarjeta").innerHTML = `<h2>❌ No hay registros para el producto "${codigo}".</h2>`;
    return;
  }

  const movs = inventario[codigo].movimientos;
  let html = `
    <h2>Tarjeta de Control Físico y Valorado - Producto: ${codigo}</h2>
    <table>
      <thead>
        <tr>
          <th>Fecha</th>
          <th>Detalle</th>
          <th>Factura</th>
          <th>Ent. Fís.</th>
          <th>Sal. Fís.</th>
          <th>Saldo Fís.</th>
          <th>Costo Unit.</th>
          <th>Ent. Val.</th>
          <th>Sal. Val.</th>
          <th>Saldo Val.</th>
        </tr>
      </thead>
      <tbody>
  `;

  for (let i = 0; i < movs.length; i++) {
    html += "<tr>";
    for (let j = 0; j < movs[i].length; j++) {
      html += `<td>${movs[i][j]}</td>`;
    }
    html += "</tr>";
  }

  html += `</tbody></table>`;
  document.getElementById("tarjeta").innerHTML = html;
}

function limpiarDatos() {
  if (confirm("⚠️ ¿Seguro que deseas borrar TODO el inventario?")) {
    inventario = {};
    guardarDatos();
    document.getElementById("tarjeta").innerHTML = "";
    alert("🗑️ Datos eliminados.");
  }
}