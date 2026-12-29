// Recebe o formulário do site da Lookat e envia por email.
// Vazio = envia para a conta Google que publicou este script.
// Para outro destino, escreva o email entre as aspas. Vários: separe por vírgula.
var DESTINO = '';
var LIMITE_POR_HORA = 60; // Proteção contra spam

function doPost(e) {
  try {
    var p = (e && e.parameter) || {};
    if (p._gotcha) return responder({ ok: true }); // Campo invisível: só robôs preenchem

    var nome = limpar(p.name, 120);
    var email = limpar(p.email, 200);
    var empresa = limpar(p.company, 200);
    var site = limpar(p.csite, 300);
    var pagina = limpar(p.page, 100);
    var mensagem = String(p.message || '').trim().slice(0, 5000);

    if (!nome || !mensagem || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email)) {
      return responder({ ok: false, error: 'dados invalidos' });
    }
    if (passouDoLimite()) return responder({ ok: false, error: 'limite' });

    MailApp.sendEmail({
      to: DESTINO || Session.getEffectiveUser().getEmail(),
      replyTo: email,
      name: 'Site Lookat',
      subject: 'Contato pelo site: ' + nome + (empresa ? ' (' + empresa + ')' : ''),
      body: [
        'Nome: ' + nome,
        'Email: ' + email,
        'Empresa ou projeto: ' + empresa,
        'Site: ' + site,
        'Página: ' + pagina,
        '',
        mensagem
      ].join('\n')
    });
    return responder({ ok: true });
  } catch (erro) {
    console.error(erro);
    return responder({ ok: false, error: 'falha no envio' });
  }
}

function limpar(valor, max) {
  return String(valor || '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, max);
}

function passouDoLimite() {
  var cache = CacheService.getScriptCache();
  var chave = 'envios-' + Math.floor(Date.now() / 3600000);
  var total = Number(cache.get(chave) || 0) + 1;
  cache.put(chave, String(total), 3600);
  return total > LIMITE_POR_HORA;
}

function responder(dados) {
  return ContentService.createTextOutput(JSON.stringify(dados))
    .setMimeType(ContentService.MimeType.JSON);
}

// Rode esta função uma vez no editor para autorizar e receber um email de teste.
function testar() {
  var r = doPost({ parameter: { name: 'Teste', email: 'teste@example.com', company: 'Lookat', csite: 'lookat.com.br', message: 'Teste do formulário do site.', page: 'editor' } });
  console.log(r.getContent());
}
