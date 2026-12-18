/* pós-créditos: o nome começa 2,4 vezes maior; em telas estreitas a fonte diminui para o nome caber inteiro */
{ const pc=document.querySelector('.postcred'), tl=pc&&pc.querySelector('.pctl'), cena=pc&&pc.querySelector('.pcs');
  if (tl && cena) { const ESCALA=2.4;
    const ajusta=()=>{ tl.style.fontSize=''; const w=tl.offsetWidth,h=tl.offsetHeight,fx=pc.classList.contains('fx'),W=fx?innerWidth:cena.clientWidth,H=fx?innerHeight:cena.clientHeight;
      if(!w||!h||!W||!H)return; const f=Math.min(1,(0.9*W)/(w*ESCALA),(0.8*H)/(h*ESCALA));
      if(f<1) tl.style.fontSize=(parseFloat(getComputedStyle(tl).fontSize)*f).toFixed(2)+'px'; };
    new MutationObserver(ajusta).observe(pc,{attributes:true,attributeFilter:['class']});
    addEventListener('resize',ajusta);
    /* a fonte do título é carregada já de início, para a medida usar a fonte certa */
    if(document.fonts){ document.fonts.addEventListener('loadingdone',ajusta); document.fonts.load('1em '+getComputedStyle(tl).fontFamily,tl.textContent).then(ajusta,()=>{}); }
    ajusta(); } }
