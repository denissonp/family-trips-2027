var SENHA = process.env.CHALE_SENHA || "";

function resposta(res, codigo, corpo) {
  res.status(codigo);
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(corpo));
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    resposta(res, 405, { erro: "Método não permitido." });
    return;
  }
  if (!SENHA) {
    resposta(res, 500, { erro: "Senha não configurada no servidor." });
    return;
  }
  var corpo = req.body;
  if (typeof corpo === "string") {
    try { corpo = JSON.parse(corpo); } catch (e) { corpo = {}; }
  }
  if (corpo && corpo.senha === SENHA) {
    resposta(res, 200, { ok: true });
    return;
  }
  resposta(res, 401, { erro: "Senha incorreta." });
}
