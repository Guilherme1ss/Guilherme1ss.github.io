/* botão Voltar no topo das páginas de projeto: leva de volta à última página fora dos projetos
   (Início, Sobre mim ou Projetos); quem abre um projeto direto pelo link volta para Projetos */
let voltarPara = 'projetos';
document.addEventListener('route', (e) => {
  const h = e.detail;
  if (/^p\/|^financas$/.test(h)) {
    $$('a[data-volta]').forEach((a) => a.setAttribute('href', '#/' + voltarPara));
  } else if (h !== '404') {
    voltarPara = h;
  }
});
