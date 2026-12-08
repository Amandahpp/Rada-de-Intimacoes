const { consultarDatajud } = require('../lib/datajud');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const dados = await consultarDatajud(req.query || {});
    res.status(200).json({ resultados: dados });
  } catch (e) {
    res.status(e.status && e.status < 600 ? e.status : 502).json({ erro: e.message });
  }
};
