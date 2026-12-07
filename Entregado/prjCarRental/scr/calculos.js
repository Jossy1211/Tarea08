const STORAGE_LAST_QUOTE_KEY = "bestCarRental_ultimaCotizacion";

const SEGUROS_INFO = {
  "5.45": {
    nombre: "Protección Básica Obligatoria (PBO)",
    detalle:
      "Cubre daños al vehículo rentado y daños a vehículos terceros involucrados en un accidente de tránsito.\nCosto de alquiler diario: $ 5.45 por día."
  },
  "9.5": {
    nombre: "Protección Extendida de Daños (PED)",
    detalle:
      "Cubre la Protección Básica Obligatoria (PBO) más daños a propiedades de terceros, incendio e inundaciones.\nCosto de alquiler diario: $ 9.50 por día."
  },
  "9.50": {
    nombre: "Protección Extendida de Daños (PED)",
    detalle:
      "Cubre la Protección Básica Obligatoria (PBO) más daños a propiedades de terceros, incendio e inundaciones.\nCosto de alquiler diario: $ 9.50 por día."
  },
  "11.25": {
    nombre: "Protección Gasto Médicos (PGM)",
    detalle:
      "Cubre la Protección Extendida de Daños (PED) más gastos médicos para los ocupantes del vehículo.\nCosto de alquiler diario: $ 11.25 por día."
  }
};

function parseInputDate(dateStr) {
  if (!dateStr) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    const [y, m, d] = dateStr.split("-").map(Number);
    return new Date(y, m - 1, d);
  }
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateStr)) {
    const [d, m, y] = dateStr.split("/").map(Number);
    return new Date(y, m - 1, d);
  }
  const parsed = new Date(dateStr);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function calculateDaysBetween(startDateStr, endDateStr) {
  const start = parseInputDate(startDateStr);
  const end = parseInputDate(endDateStr);
  if (!start || !end) return NaN;
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.round((end - start) / msPerDay);
}

function getDaysDiscount(days) {
  if (days > 30 && days < 120) return 0.15;
  if (days >= 120 && days <= 365) return 0.25;
  return 0;
}

function getRegionDiscount(region) {
  if (region === "Americas" || region === "Europe") return 0.10;
  if (region === "Africa") return 0.05;
  return 0;
}

function MensajeTipoSeguro() {
  const seguroSelect = document.getElementById("seguro");
  if (!seguroSelect) return;

  const valKey = String(parseFloat(seguroSelect.value));
  const info =
    SEGUROS_INFO[seguroSelect.value] ||
    SEGUROS_INFO[valKey] || {
      nombre: "Seguro seleccionado",
      detalle: `Costo de alquiler diario: $ ${parseFloat(seguroSelect.value || 0).toFixed(2)} por día.`
    };

  alert(`${info.nombre}\n\n${info.detalle}`);
}

async function calcularCotizacion() {
  const fechaRetiroEl =
    document.getElementById("fechaRetiro") ||
    document.getElementsByName("fechaRetiro")[0];
  const fechaDevolucionEl =
    document.getElementById("fechadevolucion") ||
    document.getElementById("fechaDevolucion") ||
    document.getElementsByName("fechadevolucion")[0];
  const nacionalidadEl = document.getElementById("nacionalidad");
  const tipoVehiculoEl = document.getElementById("tipoVehiculo");
  const seguroEl = document.getElementById("seguro");
  const diasEl =
    document.getElementById("dias") || document.getElementsByName("dias")[0];
  const tarifaDiariaEl =
    document.getElementById("td") ||
    document.getElementById("tarifaDiaria") ||
    document.getElementsByName("td")[0];
  const totalPagarEl =
    document.getElementById("totalPagar") ||
    document.getElementsByName("totalPagar")[0];

  const dias = calculateDaysBetween(
    fechaRetiroEl?.value,
    fechaDevolucionEl?.value
  );

  if (Number.isNaN(dias)) {
    alert("Por favor ingrese fechas válidas de retiro y devolución.");
    return null;
  }

  if (diasEl) diasEl.value = dias;

  if (dias < 3 || dias > 365) {
    alert(
      "Los días no son correctos. El período de alquiler debe estar entre 3 y 365 días."
    );
    if (tarifaDiariaEl) tarifaDiariaEl.value = "";
    if (totalPagarEl) totalPagarEl.value = "";
    return null;
  }

  const tdv = parseFloat(tipoVehiculoEl?.value || 0);
  const tds = parseFloat(seguroEl?.value || 0);
  let td = tdv + tds;

  const descDias = getDaysDiscount(dias);
  if (descDias > 0) {
    td = td - td * descDias;
  }

  const cca3 = nacionalidadEl?.value || "CRI";
  let region = "";
  try {
    region = await getCountryRegionByCca3(cca3);
  } catch (error) {
    console.warn("No se pudo obtener la región del país:", error);
  }

  const descRegion = getRegionDiscount(region);
  const cd = dias;
  const tp = td * cd - td * cd * descRegion;

  if (tarifaDiariaEl) tarifaDiariaEl.value = td.toFixed(2);
  if (totalPagarEl) totalPagarEl.value = tp.toFixed(2);

  return {
    fechaRetiro: fechaRetiroEl?.value || "",
    fechaDevolucion: fechaDevolucionEl?.value || "",
    nacionalidadCca3: cca3,
    nacionalidadTexto:
      nacionalidadEl?.options[nacionalidadEl.selectedIndex]?.text || "",
    region,
    tipoVehiculoValor: tipoVehiculoEl?.value || "",
    tipoVehiculoTexto:
      tipoVehiculoEl?.options[tipoVehiculoEl.selectedIndex]?.text || "",
    seguroValor: seguroEl?.value || "",
    seguroTexto: seguroEl?.options[seguroEl.selectedIndex]?.text || "",
    dias: cd,
    tarifaDiaria: td.toFixed(2),
    descuentoDiasPct: descDias * 100,
    descuentoRegionPct: descRegion * 100,
    totalPagar: tp.toFixed(2),
    guardadoEn: new Date().toISOString()
  };
}

async function guardarCotizacion() {
  const cotizacion = await calcularCotizacion();
  if (!cotizacion) return;

  localStorage.setItem(STORAGE_LAST_QUOTE_KEY, JSON.stringify(cotizacion));
  localStorage.setItem(
    "bestCarRental_selectedCountry",
    cotizacion.nacionalidadCca3
  );
  alert("La cotización se guardó correctamente en LocalStorage.");
}

function mostrarUltimaCotizacion() {
  const raw = localStorage.getItem(STORAGE_LAST_QUOTE_KEY);
  if (!raw) return;

  try {
    const q = JSON.parse(raw);

    const setField = (ids, names, value) => {
      if (value === undefined || value === null) return;
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el) {
          el.value = value;
          return;
        }
      }
      for (const name of names) {
        const el = document.getElementsByName(name)[0];
        if (el) {
          el.value = value;
          return;
        }
      }
    };

    setField(["fechaRetiro"], ["fechaRetiro"], q.fechaRetiro);
    setField(
      ["fechadevolucion", "fechaDevolucion"],
      ["fechadevolucion", "fechaDevolucion"],
      q.fechaDevolucion
    );
    setField(["tipoVehiculo"], ["tipoVehiculo"], q.tipoVehiculoValor);
    setField(["seguro"], ["seguro"], q.seguroValor);
    setField(["dias"], ["dias"], q.dias);
    setField(["td", "tarifaDiaria"], ["td", "tarifaDiaria"], q.tarifaDiaria);
    setField(["totalPagar"], ["totalPagar"], q.totalPagar);

    if (q.nacionalidadCca3) {
      localStorage.setItem(
        "bestCarRental_selectedCountry",
        q.nacionalidadCca3
      );
      const nacEl = document.getElementById("nacionalidad");
      if (nacEl) nacEl.value = q.nacionalidadCca3;
    }
  } catch (error) {
    console.error("Error al leer la última cotización:", error);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const labelSeguro = document.getElementById("lblSeguro");
  if (labelSeguro) {
    labelSeguro.addEventListener("click", MensajeTipoSeguro);
  }

  const btnCalcular =
    document.getElementById("btnCalcular") ||
    Array.from(document.querySelectorAll("input.botones")).find(
      (b) => b.value.trim().toLowerCase() === "calcular"
    );
  if (btnCalcular) {
    btnCalcular.addEventListener("click", (e) => {
      e.preventDefault();
      calcularCotizacion();
    });
  }

  const btnGuardar =
    document.getElementById("btnGuardar") ||
    Array.from(document.querySelectorAll("input.botones")).find(
      (b) => b.value.trim().toLowerCase() === "guardar"
    );
  if (btnGuardar) {
    btnGuardar.addEventListener("click", (e) => {
      e.preventDefault();
      guardarCotizacion();
    });
  }

  mostrarUltimaCotizacion();
});