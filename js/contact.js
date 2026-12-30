// Envio do formulário de contato por email.
// A URL do Google Apps Script fica no action do formulário, em index.html e ptbr.html.
// Ao mudar este arquivo, troque o ?v= dele nas duas páginas: o navegador guarda a versão antiga por 31 dias.
var CONTACT_WHATSAPP = '5519998746047';

document.addEventListener('DOMContentLoaded', function () {
  var form = document.getElementById('contact-form');
  if (!form) return;

  var pt = document.documentElement.lang.toLowerCase().indexOf('pt') === 0;
  var text = pt ? {
    sending: 'Enviando sua mensagem...',
    sent: 'Mensagem enviada. Vamos responder no email que você informou.',
    error: 'Não foi possível enviar sua mensagem. ',
    whatsapp: 'Enviar pelo WhatsApp'
  } : {
    sending: 'Sending your message...',
    sent: 'Message sent. We will reply to the email you entered.',
    error: 'Your message could not be sent. ',
    whatsapp: 'Send it on WhatsApp'
  };
  var status = document.getElementById('contact-status');
  var button = form.querySelector('button');

  function whatsappUrl() {
    var lines = [];
    ['name', 'email', 'company', 'csite', 'message'].forEach(function (id) {
      if (!form.elements[id]) return; // Os campos mudam entre as páginas em inglês e português
      var label = form.querySelector('label[for="' + id + '"], #' + id + '-label');
      lines.push(label.textContent + ': ' + form.elements[id].value);
    });
    return 'https://wa.me/' + CONTACT_WHATSAPP + '?text=' + encodeURIComponent(lines.join('\n'));
  }

  function showWhatsappLink(message) {
    var link = document.createElement('a');
    link.href = whatsappUrl();
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = text.whatsapp;
    status.textContent = message;
    status.appendChild(link);
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (button.disabled) return;
    button.disabled = true;
    status.textContent = text.sending;

    var data = new URLSearchParams(new FormData(form));
    data.delete('_gotcha'); // O preenchimento automático pode completar este campo e o script descartaria um contato real
    data.append('page', location.pathname);

    fetch(form.getAttribute('action'), { method: 'POST', body: data })
      .then(function (response) { return response.json(); })
      .then(function (result) {
        if (!result.ok) throw new Error(result.error);
        form.reset();
        status.textContent = text.sent;
      })
      .catch(function () { showWhatsappLink(text.error); })
      .then(function () { button.disabled = false; });
  });
});
