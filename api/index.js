// Função da Vercel que atende todas as rotas /api. O servidor é compilado antes, por "npm run vercel-build".
const { manipulador } = require('../apps/api/dist/serverless');

module.exports = manipulador;
