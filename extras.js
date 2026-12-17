(function(){
  var d=document.documentElement, lang=document.getElementById('langWrap');
  if(!lang)return;
  var svg=function(p){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'};
  var moon=svg('<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/>');
  var sun=svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.500 17.500L19 19M5 19l1.500-1.500M17.500 6.500L19 5"/>');
  var row=document.createElement('button');
  row.type='button'; row.className='sp-row'; row.innerHTML=sun+'<span>Theme</span>';
  lang.after(row);
  var box=document.createElement('div');
  box.className='gx-th'; box.hidden=true;
  box.innerHTML='<div role="dialog" aria-label="Theme"><button type="button" data-t="dark">'+moon+'Black<i>✓</i></button><button type="button" data-t="light">'+sun+'White<i>✓</i></button></div>';
  document.body.appendChild(box);
  function mark(){var now=d.classList.contains('gx-light')?'light':'dark';
    box.querySelectorAll('button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.t===now)})}
  row.addEventListener('click',function(e){e.stopPropagation();mark();box.hidden=false});
  box.addEventListener('click',function(e){
    e.stopPropagation();
    var b=e.target.closest('button'), x0=e.clientX, y0=e.clientY;
    if(!b){box.hidden=true;return}
    box.querySelectorAll('button').forEach(function(o){o.setAttribute('aria-pressed',o===b)});
    setTimeout(function(){box.hidden=true;change(b,x0,y0)},300);
  });
  function change(b,cx,cy){
    var light=b.dataset.t==='light';
    if(light===d.classList.contains('gx-light'))return;
    var apply=function(){d.classList.toggle('gx-light',light);try{localStorage.setItem('gx_theme',b.dataset.t)}catch(_){}};
    if(!document.startViewTransition||matchMedia('(prefers-reduced-motion: reduce)').matches)return apply();
    var x=cx<innerWidth/2?0:innerWidth, y=cy<innerHeight/2?0:innerHeight;
    var r=Math.hypot(innerWidth,innerHeight), at=' at '+x+'px '+y+'px)';
    document.startViewTransition(apply).ready.then(function(){
      d.animate({clipPath:['circle(0px'+at,'circle('+r+'px'+at]},{duration:700,easing:'ease-in-out',pseudoElement:'::view-transition-new(root)'});
    }).catch(function(){});
  }
})();
