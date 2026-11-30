/* A sealed, filled pouch mesh: tapered shoulders, rounded film and folded gussets. */
function createPouchMesh(){
 const vertices=[], normals=[], uv=[], materials=[];
 const profile=t=>({w:.82*(.91+.09*Math.sin(t*Math.PI/2)),d:.012+.265*Math.pow(Math.sin(Math.min(t/.16,1)*Math.PI/2),1.4)*(.96+.04*Math.sin(t*Math.PI))});
 const point=(face,u,t)=>{const {w,d}=profile(t),s=u*2-1,y=1.5-t*3;
  const ripple=t<.11?.0015*Math.sin(t*310):.007*Math.sin(t*52+u*14)*Math.pow(Math.abs(s),5);
  if(face<2)return [s*w,y,(face===0?1:-1)*(d*(.78+.22*Math.cos(s*Math.PI/2))+ripple)];
  // The middle of each side folds inward, like a stand-up bag's gusset.
  return [(face===2?-1:1)*(w-.065*Math.sin(u*Math.PI)*Math.sin(t*Math.PI)),y,s*d*.78];
 };
 const push=(a,b,c,tex,face)=>{let ab=b.map((v,i)=>v-a[i]),ac=c.map((v,i)=>v-a[i]);let n=[ab[1]*ac[2]-ab[2]*ac[1],ab[2]*ac[0]-ab[0]*ac[2],ab[0]*ac[1]-ab[1]*ac[0]],len=Math.hypot(...n)||1;n=n.map(v=>v/len);const expected=face===0?[0,0,1]:face===1?[0,0,-1]:face===2?[-1,0,0]:[1,0,0];if(n.reduce((s,v,i)=>s+v*expected[i],0)<0)n=n.map(v=>-v);for(let i=0;i<3;i++){vertices.push(...[a,b,c][i]);normals.push(...n);uv.push(...tex[i]);materials.push(face);}};
 for(let face=0;face<4;face++)for(let j=0;j<48;j++)for(let i=0;i<24;i++){
  const u=i/24,v=j/48,U=(i+1)/24,V=(j+1)/48;
  const a=point(face,u,v),b=point(face,U,v),c=point(face,U,V),d=point(face,u,V);
  push(a,b,c,[[u,v],[U,v],[U,V]],face);push(a,c,d,[[u,v],[U,V],[u,V]],face);
 }
 // Close the narrow sealed top and the full standing base.
 for(const t of [0,1]){const p=profile(t),y=1.5-t*3,a=[-p.w,y,p.d*.78],b=[p.w,y,p.d*.78],c=[p.w,y,-p.d*.78],d=[-p.w,y,-p.d*.78];push(a,b,c,[[0,t],[1,t],[1,t]],4);push(a,c,d,[[0,t],[1,t],[0,t]],4);}
 return {vertices,normals,uv,materials};
}
function createPouchRenderer(canvas,image,colour){
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});if(!gl)return null;
 const shader=(type,source)=>{const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;};
 const program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,`attribute vec3 position;attribute vec3 normal;attribute vec2 uv;attribute float material;uniform float angle;uniform float aspect;varying vec2 vUv;varying float vMaterial;varying vec3 vNormal;void main(){float c=cos(angle),s=sin(angle);mat3 rotation=mat3(c,0.,-s,0.,1.,0.,s,0.,c);vec3 p=rotation*position;float tilt=-.055;float yy=p.y*cos(tilt)-p.z*sin(tilt);float zz=p.y*sin(tilt)+p.z*cos(tilt);p.y=yy;p.z=zz;float distance=5.-p.z;gl_Position=vec4(p.x*2.55/aspect,p.y*2.55,(distance-3.)*.5,distance);vNormal=rotation*normal;vUv=uv;vMaterial=material;}`));
 gl.attachShader(program,shader(gl.FRAGMENT_SHADER,`precision mediump float;uniform sampler2D artwork;uniform vec3 colour;uniform bool loaded;varying vec2 vUv;varying float vMaterial;varying vec3 vNormal;void main(){vec3 base=colour;float t=vUv.y;if(t>.72)base=vec3(.94);if(vMaterial<.5&&loaded){float left=mix(.145,.085,t);float right=mix(.836,.805,t);vec2 coord=vec2(mix(left,right,vUv.x),mix(.046,.958,t));base=texture2D(artwork,coord).rgb;}else{float seam=smoothstep(.96,1.,abs(vUv.x*2.-1.));base*=1.-seam*.13;if(t<.10){float rib=step(.6,fract(t*240.));base=mix(base,base*.86,rib*.45);}if(vMaterial>1.5&&vMaterial<3.5)base*=.90+.10*abs(vUv.x*2.-1.);}float lighting=.77+.23*max(0.,dot(normalize(vNormal),normalize(vec3(-.5,.7,1.5))));float shine=pow(max(0.,dot(reflect(-normalize(vec3(-.5,.7,1.5)),normalize(vNormal)),vec3(0.,0.,1.))),28.)*.10;gl_FragColor=vec4(base*lighting+shine,1.);}`));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
 const mesh=createPouchMesh(),buffers=[];
 for(const [name,data,size] of [['position',mesh.vertices,3],['normal',mesh.normals,3],['uv',mesh.uv,2],['material',mesh.materials,1]]){const buffer=gl.createBuffer();buffers.push(buffer);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);const location=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(location);gl.vertexAttribPointer(location,size,gl.FLOAT,false,0,0);}
 gl.uniform3fv(gl.getUniformLocation(program,'colour'),colour);const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.enable(gl.DEPTH_TEST);
 let current=0,dead=false;
 const draw=angle=>{if(dead)return;current=angle;const rect=canvas.getBoundingClientRect(),ratio=Math.min(devicePixelRatio||1,2),w=Math.max(1,Math.round(rect.width*ratio)),h=Math.max(1,Math.round(rect.height*ratio));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform1f(gl.getUniformLocation(program,'aspect'),w/h);gl.uniform1f(gl.getUniformLocation(program,'angle'),angle*Math.PI/180);gl.drawArrays(gl.TRIANGLES,0,mesh.vertices.length/3);};
 const photo=new Image();photo.onload=()=>{if(dead)return;gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,photo);gl.uniform1i(gl.getUniformLocation(program,'loaded'),1);draw(current);};photo.src=image;
 const resize=new ResizeObserver(()=>draw(current));resize.observe(canvas);draw(0);
 return {draw,destroy(){dead=true;resize.disconnect();photo.onload=null;buffers.forEach(b=>gl.deleteBuffer(b));gl.deleteTexture(texture);gl.deleteProgram(program);}};
}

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
  const canvas=document.createElement('canvas');canvas.className='pouch-canvas';canvas.setAttribute('aria-hidden','true');
  const tone=this.closest('.tone-1,.tuna')?[.51,.78,.91]:this.closest('.tone-2,.salmon')?[1,.70,.47]:[.96,.54,.51];
  try{this.renderer=createPouchRenderer(canvas,img.src,tone);if(this.renderer){this.orbit.replaceChildren(canvas);this.classList.add('mesh-ready');}}catch(error){console.warn('Packaging mesh unavailable',error);}
  const draw=()=>{if(this.renderer)this.renderer.draw(this.angle);this.model.style.transform=`rotateY(${this.angle}deg)`;this.orbit.setAttribute('aria-valuenow',Math.round((this.angle%360+360)%360));};
  this.orbit.addEventListener('pointerdown',e=>{if(e.button!==0)return;this.stop();this.startX=e.clientX;this.startAngle=this.angle;this.pointer=e.pointerId;this.orbit.setPointerCapture(e.pointerId);this.model.style.transition='none';});
  this.orbit.addEventListener('pointermove',e=>{if(e.pointerId!==this.pointer)return;this.angle=this.startAngle+(e.clientX-this.startX)*.8;draw();});
  const end=()=>{this.pointer=null;this.model.style.transition='transform .35s ease';};
  this.orbit.addEventListener('pointerup',end);this.orbit.addEventListener('pointercancel',end);
  this.orbit.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home'].includes(e.key))return;e.preventDefault();this.stop();this.angle=e.key==='Home'?0:this.angle+(e.key==='ArrowLeft'?-15:15);draw();});
  this.querySelector('.pack-reset').onclick=()=>{this.stop();this.angle=0;draw();};
  this.querySelector('.pack-turn').onclick=()=>{this.stop();const start=this.angle;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;if(reduced){this.angle+=45;draw();return;}let first;this.model.style.transition='none';const tick=time=>{if(first===undefined)first=time;const progress=Math.min((time-first)/2400,1);this.angle=start+360*(progress*progress*(3-2*progress));draw();if(progress<1)this.frame=requestAnimationFrame(tick);else this.model.style.transition='transform .35s ease';};this.frame=requestAnimationFrame(tick);};
 }
 stop(){cancelAnimationFrame(this.frame);}
 disconnectedCallback(){this.stop();this.langObserver?.disconnect();this.renderer?.destroy();}
}
customElements.define('maneko-product-viewer',ManekoProductViewer);
