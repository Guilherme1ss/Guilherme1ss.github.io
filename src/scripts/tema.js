try {
  var t = localStorage.getItem('gf-tema');
  if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t;
} catch (e) {}
