const VEHICULOS_CATALOGO = {
  Compacto: [
    {
      imagen: "Compacto1.png",
      descripcion: "KIA PICANTO, Año 2016"
    },
    {
      imagen: "Compacto2.png",
      descripcion: "FORD FIESTA ST, Año 2015"
    },
    {
      imagen: "Compacto3.png",
      descripcion: "PEUGEOT 308, Año 2018"
    }
  ],
  Mediano: [
    {
      imagen: "Mediano1.png",
      descripcion: "HONDA CITY CAR, Año 2017"
    },
    {
      imagen: "Mediano2.png",
      descripcion: "MERCEDES SLS, Año 2015"
    },
    {
      imagen: "Mediano3.png",
      descripcion: "FORD FIESTA ST, Año 2016"
    }
  ],
  "Todo Terreno": [
    {
      imagen: "TodoTerreno1.png",
      descripcion: "TOYOTA FJ CRUISER, Año 2016"
    },
    {
      imagen: "TodoTerreno2.png",
      descripcion: "TOYOTA Prado, Año 2018"
    },
    {
      imagen: "TodoTerreno3.png",
      descripcion: "NISSAN JUKE, Año 2017"
    }
  ],
  Familiar: [
    {
      imagen: "Familiar1.png",
      descripcion: "TOYOTA SIENNA, Año 2018"
    },
    {
      imagen: "Familiar2.png",
      descripcion: "DODGE GRAND CARAVANE, Año 2015"
    },
    {
      imagen: "Familiar3.png",
      descripcion: "HYUNDAI ELANTRA, Año 2016"
    }
  ]
};

let tipoVehiculoActual = "Compacto";
let listaVehiculosActual = VEHICULOS_CATALOGO.Compacto;

function resolverTipoDesdeSelect() {
  const select = document.getElementById("tipoVehiculo");
  if (!select) return "Compacto";

  const selectedOption = select.options[select.selectedIndex];
  const textoOpcion = (selectedOption ? selectedOption.textContent : "").trim();
  const idOpcion = (selectedOption ? selectedOption.id : "").trim().toUpperCase();
  const valorOpcion = (select.value || "").trim();

  if (VEHICULOS_CATALOGO[textoOpcion]) return textoOpcion;
  if (idOpcion === "COM" || valorOpcion === "10.45") return "Compacto";
  if (idOpcion === "MED" || valorOpcion === "15.50" || valorOpcion === "15.5") {
    return "Mediano";
  }
  if (idOpcion === "4WD" || valorOpcion === "25.25") return "Todo Terreno";
  if (idOpcion === "FAM" || valorOpcion === "20.30" || valorOpcion === "20.3") {
    return "Familiar";
  }

  return "Compacto";
}

function mostrarImagen(numero) {
  const indice = Number(numero) - 1;
  const vehiculo = listaVehiculosActual[indice] || listaVehiculosActual[0];
  if (!vehiculo) return;

  const imgVista = document.getElementById("imgVista");
  if (imgVista) {
    imgVista.src = `images/${vehiculo.imagen}`;
    imgVista.alt = vehiculo.descripcion;
  }

  const infTCar = document.getElementById("infTCar");
  if (infTCar) {
    const partes = vehiculo.descripcion.split(",");
    if (partes.length >= 2) {
      infTCar.innerHTML = `<strong>${partes[0].trim()}</strong><br />${partes
        .slice(1)
        .join(",")
        .trim()}`;
    } else {
      infTCar.textContent = vehiculo.descripcion;
    }
  }
}

function mostrarTodo() {
  tipoVehiculoActual = resolverTipoDesdeSelect();
  listaVehiculosActual =
    VEHICULOS_CATALOGO[tipoVehiculoActual] || VEHICULOS_CATALOGO.Compacto;

  const idsThumbs = ["img1", "img2", "img3"];
  idsThumbs.forEach((id, idx) => {
    const thumb = document.getElementById(id);
    if (thumb && listaVehiculosActual[idx]) {
      thumb.src = `images/${listaVehiculosActual[idx].imagen}`;
      thumb.alt = listaVehiculosActual[idx].descripcion;
    }
  });

  mostrarImagen(1);
}