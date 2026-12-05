import { put, list } from "@vercel/blob";

var CAMINHO = "chale-natal-2026/state.json";
var SENHA = process.env.CHALE_SENHA || "";

function autorizado(req) {
  if (!SENHA) { return false; }
  var senha = req.headers["x-senha"] || req.headers["X-Senha"] || "";
  return senha === SENHA;
}

function resposta(res, codigo, corpo) {
  res.status(codigo);
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(corpo));
}

async function lerEstado() {
  var token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) {
    return { erro: "BLOB_READ_WRITE_TOKEN não configurado no projeto." };
  }
  var encontrados = await list({ prefix: CAMINHO, token: token });
  var blob = null;
  for (var i = 0; i < encontrados.blobs.length; i++) {
    if (encontrados.blobs[i].pathname === CAMINHO) {
      blob = encontrados.blobs[i];
    }
  }
  if (!blob) {
    return { existe: false };
  }
  var r = await fetch(blob.url, { cache: "no-store" });
  if (!r.ok) {
    return { erro: "Não foi possível ler o estado salvo." };
  }
  var dados = await r.json();
  return { existe: true, estado: dados.estado || dados, atualizadoEm: dados.atualizadoEm || 0 };
}

export default async function handler(req, res) {
  if (!autorizado(req)) {
    resposta(res, 401, { erro: "Senha incorreta." });
    return;
  }
  var token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) {
    resposta(res, 500, { erro: "BLOB_READ_WRITE_TOKEN não configurado no projeto." });
    return;
  }
  try {
    if (req.method === "GET") {
      var lido = await lerEstado();
      if (lido.erro) {
        resposta(res, 500, { erro: lido.erro });
        return;
      }
      if (!lido.existe) {
        resposta(res, 404, { erro: "Ainda não há dados salvos." });
        return;
      }
      resposta(res, 200, { estado: lido.estado, atualizadoEm: lido.atualizadoEm });
      return;
    }
    if (req.method === "POST") {
      var corpo = req.body;
      if (typeof corpo === "string") {
        corpo = JSON.parse(corpo);
      }
      if (!corpo || typeof corpo !== "object" || !corpo.plano || !corpo.compras) {
        resposta(res, 400, { erro: "Estado inválido." });
        return;
      }
      var atualizadoEm = Date.now();
      corpo.atualizadoEm = atualizadoEm;
      var salvo = await put(CAMINHO, JSON.stringify(corpo), {
        access: "public",
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: "application/json",
        token: token
      });
      resposta(res, 200, { ok: true, atualizadoEm: atualizadoEm, url: salvo.url });
      return;
    }
    resposta(res, 405, { erro: "Método não permitido." });
  } catch (e) {
    resposta(res, 500, { erro: "Falha no servidor: " + String(e && e.message ? e.message : e) });
  }
}
