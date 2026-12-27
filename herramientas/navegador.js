/* Playwright: usa el paquete instalado o la ruta de la variable PLAYWRIGHT */
module.exports = require(process.env.PLAYWRIGHT || 'playwright-core');
