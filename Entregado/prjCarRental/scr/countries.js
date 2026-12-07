const COUNTRIES_API_ALL = "https://restcountries.com/v3.1/all";
const COUNTRIES_API_ALPHA = "https://restcountries.com/v3.1/alpha?codes=";
const STORAGE_COUNTRY_KEY = "bestCarRental_selectedCountry";

async function loadCountriesSelect(selectId = "nacionalidad") {
  const select = document.getElementById(selectId);
  if (!select) return;

  const savedCca3 = localStorage.getItem(STORAGE_COUNTRY_KEY) || "CRI";

  try {
    const response = await fetch(COUNTRIES_API_ALL);
    if (!response.ok) {
      throw new Error(`Error HTTP ${response.status} al cargar países`);
    }

    const countries = await response.json();

    const validCountries = countries
      .filter((c) => c && c.cca3 && c.name && c.name.common)
      .sort((a, b) =>
        a.name.common.localeCompare(b.name.common, "es", { sensitivity: "base" })
      );

    select.innerHTML = "";

    validCountries.forEach((country) => {
      const option = document.createElement("option");
      option.value = country.cca3;
      option.textContent = country.name.common;
      if (country.cca3 === savedCca3) {
        option.selected = true;
      }
      select.appendChild(option);
    });

    if (!select.value && validCountries.length > 0) {
      const criOption = Array.from(select.options).find((o) => o.value === "CRI");
      select.value = criOption ? "CRI" : validCountries[0].cca3;
    }

    select.addEventListener("change", () => {
      localStorage.setItem(STORAGE_COUNTRY_KEY, select.value);
    });
  } catch (error) {
    console.error("Error cargando países:", error);
    select.innerHTML = `<option value="CRI" selected>Costa Rica</option>`;
  }
}

async function getCountryRegionByCca3(cca3) {
  if (!cca3) return "";
  const response = await fetch(
    `${COUNTRIES_API_ALPHA}${encodeURIComponent(cca3)}`
  );
  if (!response.ok) {
    throw new Error(`Error HTTP ${response.status} al consultar región`);
  }
  const data = await response.json();
  if (!Array.isArray(data) || data.length === 0) return "";
  return data[0].region || "";
}

document.addEventListener("DOMContentLoaded", () => {
  if (document.getElementById("nacionalidad")) {
    loadCountriesSelect("nacionalidad");
  }
});