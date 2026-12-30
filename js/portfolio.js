// Vídeos e fileiras de fotos do portfólio: rodam só quando estão na tela e param com um botão.
// Quem pediu menos movimento ou economia de dados vê a imagem parada e pode dar play.
document.addEventListener('DOMContentLoaded', function () {
  var videos = document.querySelectorAll('.portfolio video');
  var button = document.getElementById('toggle-videos');
  var saveData = navigator.connection && navigator.connection.saveData;
  var paused = window.matchMedia('(prefers-reduced-motion: reduce)').matches || Boolean(saveData);

  // Fotos dos eventos: duplica cada fileira para o movimento não ter emenda
  var marquee = document.querySelector('.marquee');

  function startMarquee() {
    marquee.querySelectorAll('.marquee-row').forEach(function (row) {
      var list = row.querySelector('ul');
      var copy = list.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      copy.querySelectorAll('img').forEach(function (img) { img.alt = ''; });
      row.appendChild(copy);
      row.scrollLeft = 0;
      // Mesma velocidade nas duas fileiras (45 px por segundo)
      [list, copy].forEach(function (ul) { ul.style.animationDuration = list.offsetWidth / 45 + 's'; });
    });
    marquee.classList.add('moving');
  }

  function updateMarquee() {
    if (!paused && marquee.dataset.ready && !marquee.classList.contains('moving')) startMarquee();
    marquee.classList.toggle('paused', paused || !marquee.dataset.visible);
  }

  // Só carrega as fotos quando as fileiras estão chegando na tela
  new IntersectionObserver(function (entries, self) {
    if (!entries[0].isIntersecting) return;
    self.disconnect();
    marquee.dataset.ready = 'true';
    marquee.querySelectorAll('img').forEach(function (img) { img.loading = 'eager'; });
    updateMarquee();
  }, { rootMargin: '1200px 0px' }).observe(marquee);

  new IntersectionObserver(function (entries) {
    if (entries[0].isIntersecting) marquee.dataset.visible = 'true';
    else delete marquee.dataset.visible;
    updateMarquee();
  }).observe(marquee);

  function update(video) {
    if (!paused && video.dataset.visible) {
      var playing = video.play();
      if (playing) playing.catch(function () {}); // O navegador pode bloquear: fica a imagem
    } else {
      video.pause();
    }
  }

  function label() {
    button.textContent = paused ? 'Play motion' : 'Pause motion';
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) entry.target.dataset.visible = 'true';
      else delete entry.target.dataset.visible;
      update(entry.target);
    });
  }, { threshold: 0.2 });

  videos.forEach(function (video) { observer.observe(video); });

  button.hidden = false;
  label();
  button.addEventListener('click', function () {
    paused = !paused;
    label();
    videos.forEach(update);
    updateMarquee();
  });
});
