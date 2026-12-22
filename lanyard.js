/* Original portfolio badge: actual WebGL perspective, solid card, metal hardware
   and a position-based dynamics fabric ribbon. No CDN or runtime dependency. */
(() => {
  'use strict';
  const stage = document.getElementById('badge-stage');
  const canvas = document.getElementById('badge-canvas');
  const portrait = document.getElementById('portrait-greeting');
  const image = portrait?.querySelector('img');
  const controls = document.getElementById('badge-controls');
  if (!stage || !canvas || !image) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let dispose = null;
  const init = () => {
    if (dispose || reduced.matches || !image.naturalWidth) return;
    try { dispose = build(); } catch (e) { stage.classList.remove('has-webgl'); stage.dataset.renderer='fallback'; canvas.hidden=true; canvas.tabIndex=-1; controls.hidden=true; portrait.tabIndex=0; console.warn('3D badge unavailable:', e); }
  };
  if (image.complete) init(); else image.addEventListener('load', init, { once: true });
  reduced.addEventListener?.('change', () => {
    if (reduced.matches && dispose) { dispose(); dispose = null; }
    else init();
  });

  function build() {
    const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: false });
    if (!gl) return null;
    const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
    const add = (a,b) => [a[0]+b[0],a[1]+b[1],a[2]+b[2]];
    const sub = (a,b) => [a[0]-b[0],a[1]-b[1],a[2]-b[2]];
    const mul = (a,s) => a.map(x=>x*s);
    const len = a => Math.hypot(...a);
    const norm = a => mul(a,1/(len(a)||1));
    const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
    const radians = Math.PI/180;
    const W = 2.12, H = 2.75, D = .085, radius = .14, camera = 7;
    const halfHeight = camera*Math.tan(17.2*radians);
    let aspect = 1;
    function shader(type,src) {
      const s=gl.createShader(type); gl.shaderSource(s,src); gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    }
    const vs=shader(gl.VERTEX_SHADER,`
      attribute vec3 aPosition,aNormal;
      attribute vec2 aUV;
      uniform mat4 uProjection;
      varying vec3 vNormal,vPosition;
      varying vec2 vUV;
      void main(){ vNormal=aNormal; vPosition=aPosition; vUV=aUV;
        gl_Position=uProjection*vec4(aPosition,1.0); }
    `);
    const fs=shader(gl.FRAGMENT_SHADER,`
      precision mediump float;
      uniform sampler2D uTexture;
      uniform vec3 uColor;
      uniform float uTextured,uMetal;
      varying vec3 vNormal,vPosition;
      varying vec2 vUV;
      void main(){
        vec3 n=normalize(vNormal);
        vec3 l=normalize(vec3(-.55,.8,1.3)), fill=normalize(vec3(.8,-.18,.4));
        vec3 eye=normalize(vec3(0.,0.,7.)-vPosition);
        vec3 c=mix(uColor,texture2D(uTexture,vUV).rgb,uTextured);
        float light=.78+.19*max(dot(n,l),0.)+.08*max(dot(n,fill),0.);
        float spec=pow(max(dot(n,normalize(l+eye)),0.),26.);
        gl_FragColor=vec4(c*light+vec3(.95,.84,.88)*spec*uMetal,1.);
      }
    `);
    const program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const locations={}; for(const k of ['aPosition','aNormal','aUV']) locations[k]=gl.getAttribLocation(program,k);
    for(const k of ['uProjection','uColor','uTextured','uMetal','uTexture']) locations[k]=gl.getUniformLocation(program,k);
    const buffer=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    for(const [k,size,off] of [['aPosition',3,0],['aNormal',3,12],['aUV',2,24]]) {
      gl.enableVertexAttribArray(locations[k]);gl.vertexAttribPointer(locations[k],size,gl.FLOAT,false,32,off);
    }
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(0,0,0,0);
    gl.uniform1i(locations.uTexture,0);
    const textures=[];
    function texture(c){
      const t=gl.createTexture(); textures.push(t); gl.bindTexture(gl.TEXTURE_2D,t);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      return t;
    }
    function surface(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')];}
    function round(ctx,x,y,w,h,r){
      ctx.beginPath(); ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);
      ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();
    }
    function front(blush) {
      const [c,g]=surface(768,996);
      const bg=g.createLinearGradient(0,0,768,996);bg.addColorStop(0,'#403239');bg.addColorStop(.5,'#262125');bg.addColorStop(1,'#171618');
      g.fillStyle=bg;g.fillRect(0,0,768,996);
      g.strokeStyle='#8e6476';g.lineWidth=3;round(g,17,17,734,962,44);g.stroke();
      // Recessed slot and a subdued wine-colored portrait surround.
      g.fillStyle='#141215';round(g,309,26,150,29,14);g.fill();g.strokeStyle='#ad8b99';g.lineWidth=3;g.stroke();
      const x=47,y=95,s=674;
      g.save();round(g,x,y,s,s,24);g.clip();
      const photoBg=g.createRadialGradient(384,310,60,384,435,540);
      photoBg.addColorStop(0,'#8f737c');photoBg.addColorStop(1,'#423039');
      g.fillStyle=photoBg;g.fillRect(x,y,s,s);
      // Frame the supplied LinkedIn photo inside its circular boundary. No retouching.
      g.drawImage(image,image.naturalWidth*368/1536,image.naturalHeight*145/1478,image.naturalWidth*800/1536,image.naturalHeight*800/1478,x,y,s,s);
      if(blush){
        g.globalCompositeOperation='multiply';
        for(const cx of [.423,.66]){
          g.save();g.translate(x+s*cx,y+s*.432);g.scale(1,.55);
          const r=s*.064, p=g.createRadialGradient(0,0,0,0,0,r);
          p.addColorStop(0,'rgba(231,130,148,.20)');p.addColorStop(1,'rgba(231,130,148,0)');
          g.fillStyle=p;g.fillRect(-r,-r,2*r,2*r);g.restore();
        }
      }
      g.restore();g.lineWidth=2;g.strokeStyle='#b18a9b';round(g,x,y,s,s,24);g.stroke();
      g.textAlign='center';g.fillStyle='#f5eee9';g.font='61px Georgia, serif';g.fillText('Shreshta Nagesh.',384,848,688);
      g.fillStyle='#dfa7ba';g.font='600 29px system-ui, sans-serif';g.fillText('Strategy & Operations Analyst',384,902,676);
      g.strokeStyle='#80606f';g.lineWidth=2;g.beginPath();g.moveTo(49,943);g.lineTo(719,943);g.stroke();
      return texture(c);
    }
    const frontTexture=front(false), blushTexture=front(true);
    const [bc,bg]=surface(768,996);
    const backGrad=bg.createLinearGradient(0,0,768,996);backGrad.addColorStop(0,'#8b405b');backGrad.addColorStop(.58,'#512a3c');backGrad.addColorStop(1,'#241d24');
    bg.fillStyle=backGrad;bg.fillRect(0,0,768,996);bg.strokeStyle='#c18ca0';bg.lineWidth=3;round(bg,17,17,734,962,44);bg.stroke();
    bg.fillStyle='#171417';round(bg,309,26,150,29,14);bg.fill();bg.strokeStyle='#c18ca0';bg.stroke();
    bg.fillStyle='#f4e7e9';bg.font='48px Georgia, serif';bg.textAlign='center';bg.fillText('Bringing business',384,375);bg.fillText('questions into focus.',384,440);
    bg.strokeStyle='#c18ca0';bg.beginPath();bg.moveTo(132,485);bg.lineTo(636,485);bg.stroke();
    bg.font='600 29px system-ui, sans-serif';bg.fillText('Champaign, Illinois',384,560);
    bg.font='26px system-ui, sans-serif';bg.fillText('Strategy · Operations · Analytics',384,611,660);
    bg.fillStyle='#e3b5c3';bg.font='24px system-ui, sans-serif';bg.fillText('shreshta714-polaris.github.io',384,890,670);
    const backTexture=texture(bc);
    const [fc,fg]=surface(64,512);
    fg.fillStyle='#a85472';fg.fillRect(0,0,64,512);
    for(let i=0;i<64;i+=3){fg.fillStyle=i%2?'#c77590':'#85405a';fg.fillRect(i,0,1,512);}
    for(let y=0;y<512;y+=4){fg.fillStyle='rgba(10,0,7,.14)';fg.fillRect(0,y,64,1);}
    fg.fillStyle='#80334e';fg.fillRect(0,0,4,512);fg.fillRect(60,0,4,512);
    const fabric=texture(fc);
    // Build a solid rounded rectangular prism with beveled edges and a reversible print.
    function ring(w,h,r,z){
      const a=[];
      for(let corner=0;corner<4;corner++){
        const angle=corner*Math.PI/2;
        const cx=(corner===0||corner===3?1:-1)*(w/2-r),cy=(corner<2?1:-1)*(h/2-r);
        for(let j=0;j<=8;j++){const t=angle+j*Math.PI/16;a.push([cx+r*Math.cos(t),cy+r*Math.sin(t),z]);}
      }
      return a;
    }
    const faceZ=D/2, bevel=.024;
    const f=ring(W-2*bevel,H-2*bevel,radius-bevel,faceZ);
    const b=ring(W-2*bevel,H-2*bevel,radius-bevel,-faceZ);
    const oF=ring(W,H,radius,faceZ-bevel),oB=ring(W,H,radius,-faceZ+bevel);
    const vert=(p,n,uv=[0,0])=>({p,n,uv});
    const face=(rim,z,back=false)=>{
      const n=[0,0,back?-1:1], uv=p=>[back?.5-p[0]/W:.5+p[0]/W,.5+p[1]/H];
      const out=[];
      for(let i=0;i<rim.length;i++){
        const a=rim[i],b=rim[(i+1)%rim.length];
        out.push(vert([0,0,z],n,[.5,.5]),vert(a,n,uv(a)),vert(b,n,uv(b)));
      }
      return out;
    };
    function band(a,b,nz=0){
      const out=[];
      for(let i=0;i<a.length;i++){
        const j=(i+1)%a.length, d=sub(a[j],a[i]), n=norm([d[1],-d[0],nz*Math.hypot(d[0],d[1])]);
        out.push(vert(a[i],n),vert(a[j],n),vert(b[j],n),vert(a[i],n),vert(b[j],n),vert(b[i],n));
      }
      return out;
    }
    const frontMesh=face(f,faceZ), backMesh=face(b,-faceZ,true);
    const edgeMesh=band(oF,oB), bevelMesh=[...band(f,oF,.7),...band(oB,b,-.7)];
    function torus(cx,cy,cz,R,r){
      const out=[];
      const v=(a,b)=>{const n=[Math.cos(a)*Math.cos(b),Math.sin(a)*Math.cos(b),Math.sin(b)];return vert([cx+(R+r*Math.cos(b))*Math.cos(a),cy+(R+r*Math.cos(b))*Math.sin(a),cz+r*Math.sin(b)],n)};
      for(let i=0;i<36;i++)for(let j=0;j<10;j++){
        const a=i*2*Math.PI/36,b=j*2*Math.PI/10,aa=(i+1)*2*Math.PI/36,bb=(j+1)*2*Math.PI/10;
        out.push(v(a,b),v(aa,b),v(aa,bb),v(a,b),v(aa,bb),v(a,bb));
      }return out;
    }
    const hardware=[...torus(0,H/2+.095,0,.102,.030),...torus(0,H/2-.022,.046,.089,.022)];
    // Local clip geometry: two metal rings and a solid centered connector.
    const connector=ring(.13,.20,.035,.05).map(p=>add(p,[0,H/2+.14,0]));
    const connectorBack=connector.map(p=>[p[0],p[1],-.05]);
    const clipMesh=[...band(connector,connectorBack),...face( ring(.13,.20,.035,.05),.05).map(v=>({...v,p:add(v.p,[0,H/2+.14,0])})),...face(ring(.13,.20,.035,-.05),-.05,true).map(v=>({...v,p:add(v.p,[0,H/2+.14,0])}))];
    let pitch=-.06,yaw=-.17,roll=-.10, vp=0,vy=0,vr=0, flip=false;
    function rotate(v){
      const cx=Math.cos(pitch),sx=Math.sin(pitch),cy=Math.cos(yaw),sy=Math.sin(yaw),cz=Math.cos(roll),sz=Math.sin(roll);
      const x=v[0],y=v[1]*cx-v[2]*sx,z=v[1]*sx+v[2]*cx;
      const xx=x*cy+z*sy,zz=-x*sy+z*cy;
      return [xx*cz-y*sz,xx*sz+y*cz,zz];
    }
    // Verlet rope with fixed anchor and weighted endpoint (the badge).
    const N=18, ropeLength=1.02, link=ropeLength/N;
    const anchor=[0,halfHeight-.035,0];
    const positions=Array.from({length:N+1},(_,i)=>[.14*i/N,anchor[1]-link*i,0]);
    const previous=positions.map(p=>p.slice());
    const weight=i=>i===0||(i===N&&drag?.moved)?0:i===N?.22:1;
    let drag=null, raf=0, last=0, accumulator=0, remaining=0, visible=true, stopped=false;
    let center=[0,0,0], blushEnd=0;
    function physics(){
      for(let i=1;i<=N;i++){
        if(i===N&&drag?.moved)continue;
        const old=positions[i].slice(), speed=mul(sub(old,previous[i]),i===N?.994:.985);
        positions[i]=add(add(old,speed),[0,-.0028,0]);previous[i]=old;
      }
      if(drag?.moved)positions[N]=drag.target.slice();
      for(let pass=0;pass<22;pass++){
        positions[0]=anchor.slice();
        for(let i=0;i<N;i++){
          const a=positions[i],b=positions[i+1],d=sub(b,a),dist=len(d)||1;
          const wa=weight(i),wb=weight(i+1),sum=wa+wb||1;
          const correction=mul(d,(dist-link)/dist);
          if(wa)positions[i]=add(a,mul(correction,wa/sum));
          if(wb)positions[i+1]=sub(b,mul(correction,wb/sum));
        }
      }
      const endpoint=positions[N], delta=sub(endpoint,anchor);
      const targetRoll=clamp(Math.atan2(delta[0],Math.max(.16,-delta[1]))*.58,-.70,.70);
      const targetPitch=drag?.moved?clamp(drag.dy*.45,-.55,.55):-.035+clamp((endpoint[2]-previous[N][2])*3,-.4,.4);
      const targetYaw=drag?.moved?drag.yaw:(flip?Math.PI:0)+.075;
      // Damped angular springs; rotation continues after release instead of following the pointer instantly.
      vp=(vp+(targetPitch-pitch)*.075)*.84; pitch+=vp;
      vy=(vy+(targetYaw-yaw)*.062)*.90; yaw+=vy;
      vr=(vr+(targetRoll-roll)*.075)*.86; roll+=vr;
    }
    const ribbonMesh=()=>{
      const out=[],pairs=[];
      for(let i=0;i<=N;i++){
        const t=norm(sub(positions[Math.min(N,i+1)],positions[Math.max(0,i-1)]));
        const s=norm(cross([0,0,1],t)), n=norm(cross(t,s));
        // Twist progressively as the metal clip turns, while the upper strap stays anchored.
        const angle=yaw*(i/N)*.48;
        const side=norm(add(mul(s,Math.cos(angle)),mul(n,Math.sin(angle))));
        const normal=norm(cross(t,side));
        pairs.push({l:sub(positions[i],mul(side,.091)),r:add(positions[i],mul(side,.091)),n:normal});
      }
      for(let i=0;i<N;i++){
        const a=pairs[i],b=pairs[i+1],v0=i/N,v1=(i+1)/N;
        for(const sign of [1,-1]){
          const av=mul(a.n,sign),bv=mul(b.n,sign),offset=sign*.009;
          const L=vert(add(a.l,mul(a.n,offset)),av,[0,1-v0]),R=vert(add(a.r,mul(a.n,offset)),av,[1,1-v0]);
          const LL=vert(add(b.l,mul(b.n,offset)),bv,[0,1-v1]),RR=vert(add(b.r,mul(b.n,offset)),bv,[1,1-v1]);
          out.push(L,R,RR,L,RR,LL);
        }
      }return out;
    };
    function projectMatrix(){
      const f=1/Math.tan(17.2*radians),near=.1,far=30;
      const A=(far+near)/(near-far),B=2*far*near/(near-far);
      return new Float32Array([f/aspect,0,0,0, 0,f,0,0, 0,0,A,-1, 0,0,B-A*camera,camera]);
    }
    function draw(mesh,color,tex=null,metal=0,world=false) {
      const data=new Float32Array(mesh.length*8);let i=0;
      for(const v of mesh){
        const p=world?v.p:add(center,rotate(v.p)), n=world?v.n:rotate(v.n);
        data.set([...p,...n,...v.uv],i);i+=8;
      }
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW);
      gl.uniform3fv(locations.uColor,color);gl.uniform1f(locations.uTextured,tex?1:0);gl.uniform1f(locations.uMetal,metal);
      gl.bindTexture(gl.TEXTURE_2D,tex||frontTexture);gl.drawArrays(gl.TRIANGLES,0,mesh.length);
    }
    function render(){
      const rect=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,1.8);
      const width=Math.max(1,Math.round(rect.width*dpr)),height=Math.max(1,Math.round(rect.height*dpr));
      if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
      aspect=width/height;
      gl.viewport(0,0,width,height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix4fv(locations.uProjection,false,projectMatrix());
      center=sub(positions[N],rotate([0,H/2+.235,0]));
      draw(ribbonMesh(),[.64,.31,.44],fabric,.06,true);
      draw(edgeMesh,[.37,.30,.34],null,.18);
      draw(bevelMesh,[.62,.50,.55],null,.16);
      draw(frontMesh,[1,1,1],performance.now()<blushEnd?blushTexture:frontTexture,.025);
      draw(backMesh,[1,1,1],backTexture,.025);
      draw(hardware,[.58,.55,.57],null,.53);
      draw(clipMesh,[.68,.64,.66],null,.57);
    }
    function loop(now){
      raf=0;if(stopped||!visible)return;
      const elapsed=last?Math.min(50,now-last):16.667;last=now;accumulator+=elapsed;
      while(accumulator>=16.667){physics();accumulator-=16.667;}
      render();remaining-=elapsed;
      if(drag||remaining>0){raf=requestAnimationFrame(loop);}else{last=0;accumulator=0;}
    }
    function wake(ms=6500){remaining=Math.max(remaining,ms);if(visible&&!stopped&&!raf)raf=requestAnimationFrame(loop);}
    const toWorld=(e,z=0)=>{
      const r=canvas.getBoundingClientRect(), scale=(camera-z)/camera;
      return [(2*(e.clientX-r.left)/r.width-1)*halfHeight*aspect*scale,(1-2*(e.clientY-r.top)/r.height)*halfHeight*scale,z];
    };
    function down(e){
      if(!e.isPrimary||e.button!==0||drag)return;
      const p=toWorld(e,center[2]);
      // Only grab the card or strap, not empty corners of the canvas.
      if(Math.abs(p[0]-center[0])>W*.68||p[1]<center[1]-H*.62||p[1]>anchor[1]+.15)return;
      drag={id:e.pointerId,startX:e.clientX,startY:e.clientY,target:positions[N].slice(),offset:sub(positions[N],p),yawStart:yaw,yaw,dy:0,moved:false,speed:[0,0,0],time:performance.now()};
      canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);
      wake();
    }
    function move(e){
      if(!drag||e.pointerId!==drag.id)return;
      const dx=e.clientX-drag.startX,dy=e.clientY-drag.startY;
      if(!drag.moved&&Math.hypot(dx,dy)<5)return;
      drag.moved=true;canvas.classList.add('is-dragging');
      const p=toWorld(e,center[2]);
      let target=add(p,drag.offset);target[2]=clamp(-dy*.004+Math.abs(dx)*.0015,-.35,.5);
      target[0]=clamp(target[0],-.80,.80);
      target[1]=clamp(target[1],anchor[1]-ropeLength,anchor[1]-.15);
      const diff=sub(target,anchor),distance=len(diff);
      if(distance>ropeLength*.995)target=add(anchor,mul(diff,ropeLength*.995/distance));
      const now=performance.now(),dt=Math.max(12,now-drag.time);
      drag.speed=mul(sub(target,drag.target),clamp(16.667/dt,.1,1.4));
      drag.target=target;drag.time=now;
      drag.yaw=drag.yawStart+dx*.022;drag.dy=-dy*.012;
      wake();if(e.cancelable)e.preventDefault();
    }
    function blush(){portrait.click();blushEnd=performance.now()+1500;wake(1850);}
    function up(e){
      if(!drag||e.pointerId!==drag.id)return;
      const d=drag;drag=null;canvas.classList.remove('is-dragging');
      if(d.moved){
        const v=performance.now()-d.time<100?d.speed:[0,0,0];
        previous[N]=sub(positions[N],v.map(x=>clamp(x,-.10,.10)));
      } else if(e.type==='pointerup')blush();
      if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);
      wake();
    }
    function turn(){flip=!flip;wake(4500);}
    function key(e){
      if(e.key==='f'||e.key==='F'){e.preventDefault();turn();}
      else if(e.key===' '||e.key==='Enter'){e.preventDefault();blush();}
      else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault();const direction=e.key==='ArrowLeft'?-1:1;
        previous[N]=sub(positions[N],[direction*.11,.015,0]);vy+=direction*.14;wake();
      }
    }
    const doubleClick=e=>{e.preventDefault();turn();};
    const listeners=[['pointerdown',down],['pointermove',move],['pointerup',up],['pointercancel',up],['lostpointercapture',up],['dblclick',doubleClick],['keydown',key]];
    const fallback=()=>{stopped=true;cancelAnimationFrame(raf);raf=0;stage.classList.remove('has-webgl');stage.dataset.renderer='fallback';canvas.hidden=true;canvas.tabIndex=-1;controls.hidden=true;portrait.tabIndex=0;};
    const lost=e=>{e.preventDefault();fallback();};
    canvas.addEventListener('webglcontextlost',lost);
    listeners.forEach(([type,fn])=>canvas.addEventListener(type,fn));
    canvas.hidden=false;canvas.tabIndex=0;controls.hidden=false;portrait.tabIndex=-1;
    stage.classList.add('has-webgl');stage.dataset.renderer='webgl';
    const resize=new ResizeObserver(()=>{if(!stopped){render();wake(800);}});resize.observe(stage);
    const intersection=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)wake(1500);else{cancelAnimationFrame(raf);raf=0;last=0;}});
    intersection.observe(stage);
    // First render is synchronous, before the static alternative leaves the screen.
    render();wake();
    return ()=>{
      fallback(); resize.disconnect();intersection.disconnect();
      listeners.forEach(([type,fn])=>canvas.removeEventListener(type,fn));canvas.removeEventListener('webglcontextlost',lost);
      for(const t of textures)gl.deleteTexture(t);gl.deleteBuffer(buffer);gl.deleteProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);
    };
  }
})();
