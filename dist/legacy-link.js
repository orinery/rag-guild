// Add a non-overlay route back to the current expedition.
(function(){const original=home;
 function attach(){const b=document.getElementById('talk');if(b&&!document.getElementById('newExpedition')){const a=document.createElement('a');a.id='newExpedition';a.href='index.html';a.textContent='3.2.2 원정';a.style.cssText='color:#ffe2a0;font-size:13px;white-space:nowrap';b.appendChild(a);}
 const nav=document.querySelector('.pDock');if(nav&&!document.getElementById('newExpeditionMobile')){const a=document.createElement('a');a.id='newExpeditionMobile';a.href='index.html';a.textContent='3.2.2 원정으로';a.style.cssText='grid-column:1/-1;color:#ffe2a0;text-align:center;font-size:13px;padding:4px';nav.appendChild(a);}}
 home=function(){original();attach()};attach();
})();