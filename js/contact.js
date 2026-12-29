// Envio do formulário de contato por email.
// Cole entre as aspas a URL do App da Web do Google Apps Script (termina em /exec).
// Se ficar vazia: o formulário em inglês abre o WhatsApp com a mensagem pronta
// e o formulário em português continua usando o Formspree.
var CONTACT_ENDPOINT = 'https://script.google.com/macros/s/AKfycbxDpx-zKIkevqpFIcUVV7zHZxcafD3WahmT4AGSz2A6dvcJ47SClEQFyM86A5UmpLHR/exec';
var CONTACT_WHATSAPP = '5519998746047';

document.addEventListener('DOMContentLoaded', function () {
  var form = document.getElementById('contact-form');
  if (!form) return;

  var pt = document.documentElement.lang.toLowerCase().indexOf('pt') === 0;
  var text = pt ? {
    sending: 'Enviando sua mensagem...',
    sent: 'Mensagem enviada. Vamos responder no email que você informou.',
    error: 'Não foi possível enviar sua mensagem. ',
    whatsapp: 'Enviar pelo WhatsApp',
    opened: 'Se o WhatsApp não abriu, use este link: '
  } : {
    sending: 'Sending your message...',
    sent: 'Message sent. We will reply to the email you entered.',
    error: 'Your message could not be sent. ',
    whatsapp: 'Send it on WhatsApp',
    opened: 'If WhatsApp did not open, use this link: '
  };
  var status = document.getElementById('contact-status');
  var button = form.querySelector('button');

  function whatsappUrl() {
    var lines = ['name', 'email', 'company', 'csite', 'message'].map(function (id) {
      return form.querySelector('label[for="' + id + '"]').textContent + ': ' + form.elements[id].value;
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
    if (!CONTACT_ENDPOINT) {
      if (form.hasAttribute('action')) return; // Segue o envio normal do formulário
      event.preventDefault();
      window.open(whatsappUrl(), '_blank');
      showWhatsappLink(text.opened);
      return;
    }

    event.preventDefault();
    if (button.disabled) return;
    button.disabled = true;
    status.textContent = text.sending;

    var data = new URLSearchParams(new FormData(form));
    data.append('page', location.pathname);

    fetch(CONTACT_ENDPOINT, { method: 'POST', body: data })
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
