/* AGS departure board – flips letters every few seconds. Stays still for "reduce motion" users. */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.ags-board').forEach(function (board) {
    var items = [];
    try { items = JSON.parse(board.getAttribute('data-items') || '[]'); } catch (e) { return; }
    var width = parseInt(board.getAttribute('data-width'), 10) || 12;
    var cells = board.querySelectorAll('.ags-board__cell');
    var te = board.querySelector('.ags-board__te');
    if (items.length < 2 || !cells.length || reduce) return;
    var i = 0;
    function pad(s) { s = String(s).slice(0, width); while (s.length < width) s += ' '; return s; }
    function show(word, tel) {
      var w = pad(word);
      cells.forEach(function (cell, k) {
        var ch = w.charAt(k) === ' ' ? ' ' : w.charAt(k);
        if (cell.textContent === ch) return;
        setTimeout(function () {
          cell.classList.remove('is-flip'); void cell.offsetWidth; cell.classList.add('is-flip');
          setTimeout(function () { cell.textContent = ch; }, 140);
        }, k * 45);
      });
      if (te) setTimeout(function () { te.textContent = tel || ''; }, width * 45);
    }
    setInterval(function () {
      if (document.hidden) return;
      i = (i + 1) % items.length;
      show(items[i][0], items[i][1]);
    }, 3200);
  });
})();
