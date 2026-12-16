(() => {
  const b = document.querySelector('.brand');
  let t = 0;
  b &&
    b.addEventListener('click', (e) => {
      e.preventDefault();
      clearTimeout(t);
      t = setTimeout(() => {
        if (!document.getElementById('egg')) location.href = '/';
      }, 450);
    });
})();
