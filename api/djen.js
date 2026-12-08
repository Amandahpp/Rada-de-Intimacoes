const { consultarDjen } = require('../lib/djen');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const dados = await consultarDjen(req.query || {});
    res.status(200).json(dados);
  } catch (e) {
    res.status(e.status && e.status < 600 ? e.status : 502).json({ erro: e.message, detalhe: e.detalhe || null });
  }
};
