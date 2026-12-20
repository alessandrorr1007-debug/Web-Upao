const $=selector=>document.querySelector(selector);
const theme=$('#theme');
function screenshot(name){
 const prefix=document.documentElement.dataset.theme==='dark'?'screen':'light';
 return 'assets/screenshots/'+prefix+'-'+name+'.png';
}
function applyTheme(mode){
 document.documentElement.dataset.theme=mode;
 $('.stage img').src=screenshot('hoy');
 $('#preview').src=screenshot($('#features [aria-pressed=true]').dataset.screen);
 theme.setAttribute('aria-label',mode==='dark'?'Activar tema claro':'Activar tema oscuro');
 theme.querySelector('path').setAttribute('d',mode==='dark'?'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0':'M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z');
}
applyTheme(document.documentElement.dataset.theme||'light');
theme.onclick=()=>{
 const next=document.documentElement.dataset.theme==='dark'?'light':'dark';
 applyTheme(next);
 try{localStorage.setItem('color-scheme',next)}catch{}
};
window.addEventListener('storage',e=>{if(e.key==='color-scheme'&&['light','dark'].includes(e.newValue))applyTheme(e.newValue)});
function toggleNav(open){
 $('#menu').setAttribute('aria-expanded',String(open));
 $('#nav').classList.toggle('open',open);
}
document.addEventListener('click',e=>toggleNav(!!e.target.closest('#menu')&&!$('#nav').classList.contains('open')));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#nav').classList.contains('open')){toggleNav(false);$('#menu').focus()}});
const screens=[...document.querySelectorAll('[data-screen]')];
function show(button){
 screens.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
 const title=button.querySelector('b').textContent;
 $('#preview').src=screenshot(button.dataset.screen);
 const open=button.dataset.screen==='menu';
 $('.phone-menu').setAttribute('aria-pressed',String(open));
 $('.phone-menu').setAttribute('aria-label',open?'Volver a Hoy':'Abrir menú lateral de la app');
 $('.phone-menu').lastChild.textContent=open?' Volver a Hoy':' Menú de la app';
 $('#preview').alt='Ejemplo de '+title;
 $('figcaption').textContent=title+' · '+button.querySelector('span').textContent;
 const list=$('#features');
 if(list.scrollWidth>list.clientWidth)list.scrollLeft=button.offsetLeft-list.offsetLeft-10;
}
$('.phone-menu').onclick=()=>show($('.phone-menu').getAttribute('aria-pressed')==='true'?screens[0]:$('[data-screen=menu]'));
screens.forEach(b=>b.onclick=()=>show(b));
$('#features').onkeydown=e=>{
 const index=screens.indexOf(e.target);
 if(index<0||!['ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();
 const next=screens[(index+(e.key==='ArrowRight'?1:-1)+screens.length)%screens.length];
 show(next);next.focus();
};
let start;
$('#preview').addEventListener('touchstart',e=>start=e.touches[0].clientX,{passive:true});
$('#preview').addEventListener('touchend',e=>{
 const dx=e.changedTouches[0].clientX-start;
 if(Math.abs(dx)>50)show(screens[(screens.indexOf($('#features [aria-pressed=true]'))+(dx<0?1:-1)+screens.length)%screens.length]);
});
show(screens[0]);

// El panel informa de nuevas versiones. El archivo verificado se mantiene independiente.
async function publication(){
 try{
  const response=await fetch('/api/latest',{cache:'no-store',signal:AbortSignal.timeout(6000)});
  if(!response.ok)return;
  const {update}=await response.json();
  if(!update||!Number.isInteger(update.versionCode)||update.versionCode<=45||!/^\d+(\.\d+){1,3}$/.test(update.versionName))return;
  const box=$('#publication');
  box.textContent='El panel anuncia la versión '+update.versionName+'. Consulta las actualizaciones desde la app para comprobar la compatibilidad.';
  box.hidden=false;
 }catch{ /* La descarga local sigue disponible sin conexión al panel. */ }
}
publication();
