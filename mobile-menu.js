/* Mobile-only navigation; the original controls keep their language handlers. */
(()=>{
 const header=document.querySelector('#header'),nav=header?.querySelector('.navigation'),languages=header?.querySelector('.languages');if(!nav||!languages)return;
 const navSlot=document.createComment('Desktop navigation'),languageSlot=document.createComment('Desktop languages');nav.before(navSlot);languages.before(languageSlot);
 const toggle=document.createElement('button');toggle.type='button';toggle.className='mobile-menu-toggle';toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls','mobile-menu-panel');toggle.innerHTML='<span></span><span></span><span></span>';header.append(toggle);
 const panel=document.createElement('dialog');panel.id='mobile-menu-panel';panel.className='mobile-menu-panel';panel.setAttribute('aria-label','MANEKO navigation');panel.innerHTML='<div class="mobile-menu-heading"><button type="button" class="mobile-menu-close">×</button></div><div class="mobile-menu-links"></div><div class="mobile-menu-language"><span class="mobile-language-label"></span></div>';document.body.append(panel);
 const close=panel.querySelector('.mobile-menu-close'),media=matchMedia('(max-width: 800px)');
 const labels=()=>{const en=document.documentElement.lang==='en';toggle.setAttribute('aria-label',en?'Open menu':'เปิดเมนู');close.setAttribute('aria-label',en?'Close menu':'ปิดเมนู');panel.setAttribute('aria-label',en?'Main navigation':'เมนูหลัก');panel.querySelector('.mobile-language-label').textContent=en?'Language':'ภาษา';};labels();new MutationObserver(labels).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 let closeTimer;
 const finish=()=>{clearTimeout(closeTimer);panel.classList.remove('is-closing');toggle.setAttribute('aria-expanded','false');document.body.classList.remove('mobile-menu-open');};
 const dismiss=(immediate=false)=>{if(!panel.open)return;clearTimeout(closeTimer);if(immediate||matchMedia('(prefers-reduced-motion: reduce)').matches){panel.close();finish();return;}panel.classList.add('is-closing');toggle.setAttribute('aria-expanded','false');closeTimer=setTimeout(()=>{panel.close();finish();},280);};
 toggle.addEventListener('click',()=>{if(panel.open){dismiss();return;}clearTimeout(closeTimer);panel.classList.remove('is-closing');panel.showModal();toggle.setAttribute('aria-expanded','true');document.body.classList.add('mobile-menu-open');});close.addEventListener('click',()=>dismiss());panel.addEventListener('cancel',e=>{e.preventDefault();dismiss();});panel.addEventListener('close',finish);
 panel.addEventListener('click',e=>{if(e.target!==panel)return;const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss();});
 nav.addEventListener('click',e=>{if(e.target.closest('a')&&panel.open)dismiss();});
 const layout=()=>{if(media.matches){panel.querySelector('.mobile-menu-links').append(nav);panel.querySelector('.mobile-menu-language').append(languages);}else{if(panel.open)dismiss(true);navSlot.after(nav);languageSlot.after(languages);requestAnimationFrame(()=>dispatchEvent(new Event('resize')));}};
 media.addEventListener('change',layout);layout();
})();
