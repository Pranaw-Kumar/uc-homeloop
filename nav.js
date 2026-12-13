/* HomeLoop site navigation: a compact bar that slides in once you scroll,
   a back-to-top button, and "continue to" links at the end of each page. */
(function(){
  var PAGES=[['index.html','Home'],['homeloop.html','Product'],['engine.html','Research'],['evidence-log.html','Method']];
  var cur=(location.pathname.split('/').pop()||'index.html').toLowerCase();
  if(cur.indexOf('.html')<0)cur='index.html';
  var css=[
  '.snavbar{position:fixed;left:0;right:0;top:0;z-index:90;background:rgba(68,114,115,.95);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);transform:translateY(-110%);transition:transform .35s cubic-bezier(.2,.8,.2,1);box-shadow:0 8px 24px -14px rgba(0,0,0,.55)}',
  '.snavbar.show{transform:none}',
  '.snavbar .sn{max-width:1240px;margin:0 auto;padding:0 max(5vw,18px);height:56px;display:flex;align-items:center;gap:16px}',
  '.snavbar .snm{display:flex;align-items:center;gap:8px;font-family:"Instrument Serif",Georgia,serif;font-size:24px;color:#F8F6F3;text-decoration:none;flex:none}',
  '.snavbar .snl{display:flex;gap:2px;margin-left:auto;overflow-x:auto;scrollbar-width:none}',
  '.snavbar .snl a{flex:none;font:500 14px/1 "Geist",system-ui,sans-serif;color:#E6EFEF;text-decoration:none;padding:10px 12px;border-radius:3px;position:relative}',
  '.snavbar .snl a:hover{color:#fff;background:rgba(255,255,255,.08)}',
  '.snavbar .snl a[aria-current=page]{color:#fff}',
  '.snavbar .snl a[aria-current=page]::after{content:"";position:absolute;left:12px;right:12px;bottom:3px;height:2px;background:#FDADA4;border-radius:2px}',
  '.snavbar .snc{flex:none;font:600 14px/1 "Geist",system-ui,sans-serif;background:#FDADA4;color:#1F3334;text-decoration:none;padding:10px 14px;border-radius:3px}',
  '.snavbar .snp{position:absolute;left:0;bottom:0;height:2px;width:0;background:#FDADA4;opacity:.8}',
  '@media(max-width:640px){.snavbar .snm span{display:none}.snavbar .snc{display:none}.snavbar .snl a{padding:10px 8px;font-size:13px}}',
  '.totop{position:fixed;left:50%;bottom:20px;z-index:89;width:46px;height:46px;border-radius:50%;border:1.5px solid #447273;background:#FFFFFF;color:#447273;font-size:20px;cursor:pointer;display:grid;place-items:center;box-shadow:3px 3px 0 #447273;opacity:0;transform:translate(-50%,12px);pointer-events:none;transition:opacity .3s,transform .3s}',
  '.totop.show{opacity:1;transform:translate(-50%,0);pointer-events:auto}',
  '.totop:hover{background:#FDADA4}',
  '.nextpages{max-width:1240px;margin:56px auto 0;padding:0 max(5vw,18px);display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}',
  '.nextpages a{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:18px 20px;border:1.5px solid #447273;border-radius:4px;background:#FFFFFF;color:#1F3334;text-decoration:none;transition:transform .2s,box-shadow .2s}',
  '.nextpages a:hover{transform:translate(-2px,-2px);box-shadow:4px 4px 0 #447273}',
  '.nextpages small{display:block;font-size:12px;color:#6C7A7A;letter-spacing:.06em;text-transform:uppercase;margin-bottom:4px}',
  '.nextpages b{font-family:"Instrument Serif",Georgia,serif;font-weight:400;font-size:26px;line-height:1}',
  '.nextpages i{font-style:normal;font-size:22px;color:#FDADA4}',
  /* keep sticky panels clear of the bar while it is showing */
  'html.snav-on .side,html.snav-on .mapcol{top:72px!important}',
  'html.snav-on .toc{top:72px!important}',
  'html.snav-on .chapters{top:56px!important}',
  '@media (prefers-reduced-motion:reduce){.snavbar,.totop{transition:none}}'
  ].join('\n');
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  var mark='<svg viewBox="0 0 32 32" width="24" height="24" aria-hidden="true"><path d="M16 4a12 12 0 1 0 12 12" fill="none" stroke="#FDADA4" stroke-width="3" stroke-linecap="round"/><path d="M28 16l-4-4m4 4 4-4" stroke="#FDADA4" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M10 17l6-5 6 5v6h-12z" fill="#F8F6F3"/></svg>';
  var bar=document.createElement('nav');bar.className='snavbar';bar.setAttribute('aria-label','Site');
  bar.innerHTML='<div class="sn"><a class="snm" href="index.html">'+mark+'<span>HomeLoop</span></a><div class="snl">'+
    PAGES.slice(1).map(function(p){return '<a href="'+p[0]+'"'+(p[0]===cur?' aria-current="page"':'')+'>'+p[1]+'</a>';}).join('')+
    '</div>'+(cur!=='homeloop.html'?'<a class="snc" href="homeloop.html">Plan my home</a>':'')+'</div><div class="snp"></div>';
  document.body.appendChild(bar);
  var top=document.createElement('button');top.type='button';top.className='totop';top.setAttribute('aria-label','Back to top');top.textContent='↑';
  top.onclick=function(){window.scrollTo({top:0,behavior:'smooth'});};
  document.body.appendChild(top);
  // "continue to" links before the footer
  var foot=document.querySelector('footer.foot');
  if(foot){var np=document.createElement('nav');np.className='nextpages';np.setAttribute('aria-label','Other pages');
    var i=PAGES.findIndex(function(p){return p[0]===cur;});
    var others=PAGES.filter(function(p){return p[0]!==cur;});
    if(i>=0){others.sort(function(a,b){var ia=(PAGES.indexOf(a)-i+4)%4,ib=(PAGES.indexOf(b)-i+4)%4;return ia-ib;});}
    var sub={'index.html':'Start here','homeloop.html':'The product','engine.html':'The research','evidence-log.html':'The method'};
    np.innerHTML=others.map(function(p,k){return '<a href="'+p[0]+'"><span><small>'+(k===0?'Next · ':'')+sub[p[0]]+'</small><b>'+p[1]+'</b></span><i>→</i></a>';}).join('');
    foot.parentNode.insertBefore(np,foot);}
  var prog=bar.querySelector('.snp'),ticking=false;
  function upd(){ticking=false;var y=window.scrollY,h=document.documentElement;var on=y>140;
    bar.classList.toggle('show',on);top.classList.toggle('show',y>700);h.classList.toggle('snav-on',on);
    var max=h.scrollHeight-h.clientHeight;prog.style.width=(max>0?y/max*100:0)+'%';}
  window.addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(upd);}},{passive:true});
  upd();
})();
