(function () {
  var statuses = document.querySelectorAll('.status');

  function closeAll() {
    statuses.forEach(function (status) {
      status.querySelector('.status-menu').hidden = true;
      status.querySelector('.status-toggle').setAttribute('aria-expanded', 'false');
    });
  }

  statuses.forEach(function (status) {
    var toggle = status.querySelector('.status-toggle');
    var menu = status.querySelector('.status-menu');

    toggle.addEventListener('click', function (event) {
      event.stopPropagation();
      var wasOpen = !menu.hidden;
      closeAll();
      if (!wasOpen) {
        var rect = toggle.getBoundingClientRect();
        menu.style.top = rect.bottom + 4 + 'px';
        menu.style.left = rect.left + 'px';
        menu.style.width = rect.width + 'px';
        menu.hidden = false;
        toggle.setAttribute('aria-expanded', 'true');
      }
    });

    menu.addEventListener('click', function (event) {
      var option = event.target.closest('li');
      if (!option) return;
      status.querySelector('.status-label').textContent = option.textContent;
      closeAll();
    });
  });

  document.addEventListener('click', closeAll);
  window.addEventListener('resize', closeAll);
  window.addEventListener('scroll', closeAll, true);
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') closeAll();
  });
})();
