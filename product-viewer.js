/* Shared, dependency-free packaging concept viewer. */
class ManekoProductViewer extends HTMLElement {
 connectedCallback(){
  if(this.ready)return;this.ready=true;
  this.angle=0;
  const img=this.querySelector('img');
  if(!img)return;
  this.classList.add('pack-viewer');
  const image=img.cloneNode(true);image.className='pack-front-image';image.draggable=false;
  this.replaceChildren();
  this.innerHTML=`<div class="pack-orbit" tabindex="0" role="slider" aria-label="Rotate packaging concept" aria-valuemin="0" aria-valuemax="359" aria-valuenow="0"><div class="pack-model"><div class="pack-face pack-front"></div><div class="pack-face pack-back"><strong>MANEKÖ</strong><span>DRY CAT FOOD</span><small>PACKAGING CONCEPT</small></div><div class="pack-face pack-left"></div><div class="pack-face pack-right"></div><div class="pack-face pack-top"></div><div class="pack-face pack-bottom"></div></div></div><div class="pack-controls"><span class="pack-hint"></span><button type="button" class="pack-turn" aria-label="Rotate 360 degrees">↻ 360°</button><button type="button" class="pack-reset" aria-label="Reset product view">↺</button></div>`;
  this.querySelector('.pack-front').append(image);
  this.orbit=this.querySelector('.pack-orbit');this.model=this.querySelector('.pack-model');
  this.updateLabel=()=>{this.querySelector('.pack-hint').textContent=document.documentElement.lang==='en'?'Drag to rotate · 3D concept':'ลากเพื่อหมุน · โมเดลจำลอง';};this.updateLabel();
  this.langObserver=new MutationObserver(this.updateLabel);this.langObserver.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  const draw=()=>{this.model.style.transform=`rotateY(${this.angle}deg)`;this.orbit.setAttribute('aria-valuenow',Math.round((this.angle%360+360)%360));};
  this.orbit.addEventListener('pointerdown',e=>{if(e.button!==0)return;this.stop();this.startX=e.clientX;this.startAngle=this.angle;this.pointer=e.pointerId;this.orbit.setPointerCapture(e.pointerId);this.model.style.transition='none';});
  this.orbit.addEventListener('pointermove',e=>{if(e.pointerId!==this.pointer)return;this.angle=this.startAngle+(e.clientX-this.startX)*.8;draw();});
  const end=()=>{this.pointer=null;this.model.style.transition='transform .35s ease';};
  this.orbit.addEventListener('pointerup',end);this.orbit.addEventListener('pointercancel',end);
  this.orbit.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home'].includes(e.key))return;e.preventDefault();this.stop();this.angle=e.key==='Home'?0:this.angle+(e.key==='ArrowLeft'?-15:15);draw();});
  this.querySelector('.pack-reset').onclick=()=>{this.stop();this.angle=0;draw();};
  this.querySelector('.pack-turn').onclick=()=>{this.stop();const start=this.angle;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;if(reduced){this.angle+=45;draw();return;}let first;this.model.style.transition='none';const tick=time=>{if(first===undefined)first=time;const progress=Math.min((time-first)/2400,1);this.angle=start+360*(progress*progress*(3-2*progress));draw();if(progress<1)this.frame=requestAnimationFrame(tick);else this.model.style.transition='transform .35s ease';};this.frame=requestAnimationFrame(tick);};
 }
 stop(){cancelAnimationFrame(this.frame);}
 disconnectedCallback(){this.stop();this.langObserver?.disconnect();}
}
customElements.define('maneko-product-viewer',ManekoProductViewer);
