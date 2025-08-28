const axios = require('axios');

// 🔹 Buscar todos os países com apenas os campos necessários
async function getAllCountries() {
    try {
        const response = await axios.get(
            'https://restcountries.com/v3.1/all?fields=name,population,region'
        );
        return response.data;
    } catch (err) {
        console.error('❌ Erro ao buscar países na API externa:', err.message);
        throw err;
    }
}

// 🔹 Buscar país pelo nome
async function getCountryByName(name) {
    try {
        const response = await axios.get(
            `https://restcountries.com/v3.1/name/${encodeURIComponent(name)}?fullText=true&fields=name,population,region`
        );
        return response.data[0]; // retorna o primeiro resultado
    } catch (err) {
        console.error('❌ Erro ao buscar país na API externa:', err.message);
        return null;
    }
}

module.exports = { getAllCountries, getCountryByName };
