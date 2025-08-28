// Normaliza string (ex: "brasil" -> "Brasil")
function capitalizeFirstLetter(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

// Padroniza dados de país (pegamos apenas os campos necessários)
function formatCountryData(country) {
  return {
    nome: country.name.common,
    populacao: country.population,
    continente: country.region
  };
}

module.exports = { capitalizeFirstLetter, formatCountryData };
