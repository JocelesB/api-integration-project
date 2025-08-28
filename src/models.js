const { Sequelize, DataTypes } = require('sequelize');
const settings = require('../config/settings');

// Conexão com PostgreSQL via Sequelize
const sequelize = new Sequelize(
  settings.db.name,
  settings.db.user,
  settings.db.pass,
  {
    host: settings.db.host,
    dialect: settings.db.dialect,
    logging: false // Desativa logs SQL no console
  }
);

// Modelo para salvar avaliações dos países
const Avaliacao = sequelize.define('Avaliacao', {
  pais: {
    type: DataTypes.STRING,
    allowNull: false
  },
  avaliacao: {
    type: DataTypes.ENUM('curti', 'nao_curti'),
    allowNull: false
  }
}, {
  tableName: 'avaliacoes',
  timestamps: true
});

// Função para inicializar tabelas
async function initDB() {
  await sequelize.sync();
}

module.exports = { sequelize, Avaliacao, initDB };
