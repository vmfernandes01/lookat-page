document.addEventListener('DOMContentLoaded', function() {
    var modalElement = document.getElementById('welcomeModal');
    if (!modalElement) return; // O aviso está comentado no HTML
    var myModal = new bootstrap.Modal(modalElement);
    myModal.show();
  });