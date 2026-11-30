// ===== SHARDFALL GFX: procedural 16-bit sprites with cel shading, ink lines and wear =====
'use strict';
const GFX=(()=>{
const hexRgb=h=>{h=h.replace('#','');return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]};
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hash2(x,y){let h=(x*374761393+y*668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return(h^(h>>>16))>>>0}
const hf=(x,y,s)=>(hash2(x+s*131,y-s*71)%10007)/10007;
function toHsl([r,g,b]){r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b);let h=0,s=0,l=(mx+mn)/2;if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h*=60}return[h,s,l]}
function toRgb(h,s,l){h=((h%360)+360)%360/360;s=Math.max(0,Math.min(1,s));l=Math.max(0,Math.min(1,l));if(!s)return[l*255,l*255,l*255].map(Math.round);
  const q=l<.5?l*(1+s):l+s-l*s,p=2*l-q,f=t=>{t=(t+1)%1;return t<1/6?p+(q-p)*6*t:t<.5?q:t<2/3?p+(q-p)*(2/3-t)*6:p};return[f(h+1/3),f(h),f(h-1/3)].map(v=>Math.round(v*255))}
const shH=(h,t,a)=>{const d=((t-h+540)%360)-180;return h+Math.sign(d)*Math.min(Math.abs(d),a)};
function mkRamp(hex,o){const[h,s,l]=toHsl(hexRgb(hex)),S=s*(o.sat??.86);
  return[toRgb(shH(h,255,24),Math.min(1,S*.9+.06),l*.42),toRgb(shH(h,255,12),S,l*.68),toRgb(h,S,l),toRgb(shH(h,48,9),S*.95,l+(1-l)*.2),toRgb(shH(h,48,18),S*.78,l+(1-l)*.42)]}
// ---- materials
const MATS=[],MI={};
function mat(n,hex,o={}){MI[n]=MATS.length;MATS.push({n,ramp:mkRamp(hex,o),flat:o.flat,glow:o.glow,worn:o.worn||0,noink:o.noink})}
[['skin','#c48a60',{noink:1}],['skinD','#8e5c40'],['hairW','#cbc4dc'],['vcoat','#4a2a6c',{worn:.1}],['vtrim','#d8449a'],['glowC','#7af6ff',{flat:1,glow:1}],['glowM','#ff5ad0',{flat:1,glow:1}],
 ['olive','#687035',{worn:.14}],['khaki','#857550',{worn:.12}],['visor','#3a9ed0'],['metal','#8a8e94',{worn:.18}],['gun','#3c3d42',{worn:.1}],['gunL','#6c6e74',{worn:.1}],
 ['leather','#5c3a22',{worn:.16}],['cloth','#8a2a20',{worn:.16}],['rag','#76624c',{worn:.22}],['pants','#3c3832',{worn:.14}],['boots','#2a231f',{worn:.1}],['belt','#6a4828'],
 ['rust','#8a4820',{worn:.28}],['rustL','#b0622a',{worn:.22}],['eyeR','#ff3a1c',{flat:1,glow:1}],['eyeY','#ffd23a',{flat:1,glow:1}],['white','#e4dcc8',{noink:1}],['bone','#d4c6a6',{worn:.12}],
 ['yhair','#d2a028'],['blue','#33567a',{worn:.16}],['hazmat','#c0661c',{worn:.18}],['tank','#686c6e',{worn:.22}],['fire','#ffc040',{flat:1,glow:1}],['fireR','#ff5a10',{flat:1,glow:1}],
 ['hood','#3a4636',{worn:.16}],['tickG','#5a8a2c',{worn:.1}],['tickL','#b4e86a',{flat:1,glow:1}],['hide','#7a4824',{worn:.16}],['hideD','#4a2c16'],
 ['droneM','#6a7884',{worn:.18}],['droneD','#2c3842'],['worm','#864662',{worn:.12}],['wormL','#b07088'],['dirt','#6a4e36',{worn:.32}],['teeth','#e6dcc2',{noink:1}],
 ['armorM','#5c6064',{worn:.22}],['gold','#c08e28',{worn:.12}],['purple','#46225a',{worn:.14}],['green','#3e6a2a',{worn:.08}],['red','#a82822',{worn:.1}],['yellow','#d4a428'],['orange','#cc621a'],
 ['cyan','#38b4d4'],['black','#211e1c',{noink:1}],['wood','#6c4828',{worn:.24}],['rock','#7a6c5e',{worn:.16}],['rockD','#574b40',{worn:.22}],['cactus','#4a6a30',{worn:.12}],
 ['blood','#561010',{worn:.25,noink:1}],['goo','#46661a',{worn:.25,noink:1}],['oil','#1c1816',{worn:.2,noink:1}],['glass','#86c8e0',{flat:1}],['paper','#c0b088',{worn:.24}],
 ['gemB','#3a78e0'],['gemG','#38b448'],['gemR','#d03040'],['gemY','#e0a020'],['shardP','#9a48e0'],['grass','#8a7a3a',{worn:.2,noink:1}],['sand','#a8825a',{worn:.2,noink:1}],['flesh','#b05a50',{worn:.1}],
].forEach(a=>mat(...a));
// ---- pixel buffer
class PB{constructor(w,h){this.w=w;this.h=h;this.d=new Int16Array(w*h).fill(-1)}
  set(x,y,m){x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=this.w||y>=this.h)return;this.d[y*this.w+x]=m==null?-1:MI[m]}
  rect(x,y,w,h,m){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.set(x+i,y+j,m)}
  ell(cx,cy,rx,ry,m){for(let y=Math.floor(cy-ry-1);y<=Math.ceil(cy+ry+1);y++)for(let x=Math.floor(cx-rx-1);x<=Math.ceil(cx+rx+1);x++){const dx=(x+.5-cx)/rx,dy=(y+.5-cy)/ry;if(dx*dx+dy*dy<=1)this.set(x,y,m)}}
  line(x0,y0,x1,y1,m,t=1){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;this.rect(Math.round(x-(t-1)/2),Math.round(y-(t-1)/2),t,t,m)}}
  poly(p,m){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const[x,y]of p){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}
    for(let y=Math.floor(y0);y<=y1;y++)for(let x=Math.floor(x0);x<=x1;x++){const px=x+.5,py=y+.5;let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[xi,yi]=p[i],[xj,yj]=p[j];if((yi>py)!==(yj>py)&&px<(xj-xi)*(py-yi)/(yj-yi)+xi)c=!c}if(c)this.set(x,y,m)}}
}
const OUT={n:[16,9,6],e:[255,200,40],i:[150,240,255],w:[16,9,6]};
function shade(pb,mode,seed){
  const{w,h,d}=pb,W=w+2,H=h+2,c=document.createElement('canvas');c.width=W;c.height=H;
  const g=c.getContext('2d'),img=g.createImageData(W,H),D=img.data,op=new Uint8Array(W*H);
  const at=(x,y)=>x<0||y<0||x>=w||y>=h?-1:d[y*w+x];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const m=d[y*w+x];if(m<0)continue;const M=MATS[m];let t=2;
    if(M.flat)t=M.glow?3:2;
    else{const u=at(x,y-1)!==m,l=at(x-1,y)!==m,dn=at(x,y+1)!==m,r=at(x+1,y)!==m,u2=at(x,y-2)!==m,dn2=at(x,y+2)!==m;
      if(dn||(dn2&&r))t=1;if(r&&dn)t=0;
      if(u)t=l?4:3;else if(l&&(u2||at(x-1,y-1)!==m))t=3;
      if(M.worn){const n=hf(x,y,seed);if(n<M.worn)t=Math.max(0,t-1);else if(n>1-M.worn*.22)t=Math.min(4,t+1)}
      if(!M.noink){const md=at(x,y+1),mr=at(x+1,y);if((md>=0&&md!==m&&!MATS[md].flat)||(mr>=0&&mr!==m&&!MATS[mr].flat&&t<3))t=Math.min(t,0)}}
    let[R,G,B]=M.ramp[t];
    if(mode==='w'){R=G=B=255;if(t<2){R=G=B=215}}
    else if(mode==='i'){const L=R*.3+G*.59+B*.11;R=Math.min(255,L*.4+60);G=Math.min(255,L*.6+120);B=Math.min(255,L*.35+185)}
    const i=(y+1)*W+x+1;op[i]=1;D[i*4]=R;D[i*4+1]=G;D[i*4+2]=B;D[i*4+3]=255}
  const oc=OUT[mode]||OUT.n;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(op[i])continue;
    if((x>0&&op[i-1])||(x<W-1&&op[i+1])||(y>0&&op[i-W])||(y<H-1&&op[i+W])){D[i*4]=oc[0];D[i*4+1]=oc[1];D[i*4+2]=oc[2];D[i*4+3]=255}}
  g.putImageData(img,0,0);return c}
function flip(c){const f=document.createElement('canvas');f.width=c.width;f.height=c.height;const g=f.getContext('2d');g.translate(c.width,0);g.scale(-1,1);g.drawImage(c,0,0);return f}
function anim(w,h,frames,draw,modes){modes=modes||['n'];const A={w:w+2,h:h+2,f:[]};
  for(let f=0;f<frames;f++){const pb=new PB(w,h);draw(pb,f);const fr={};for(const m of modes){const c=shade(pb,m,7+f);fr[m]=[c,flip(c)]}A.f.push(fr)}return A}

// ---- humanoid
function human(b,f,o){
  const w=b.w,h=b.h,cx=Math.floor(w/2)+(o.dx||0),amp=o.amp||1;
  const st=o.still?0:[0,amp,0,-amp][f%4],bob=o.still?0:(f%2);
  const legH=o.legH||7,hipY=h-legH-1,tw=o.tw||8,th=o.th||8,ty=hipY-th+1-bob,tx=cx-Math.floor(tw/2);
  const hs=o.hs||7,hx=cx-Math.floor(hs/2)+(o.hdx||0),hy=ty-hs+1+(o.neck||0),lw=o.lw||3;
  const q={cx,tx,ty,tw,th,hx,hy,hs,hipY,legH,st,bob,w,h,f,lw};
  o.pre&&o.pre(b,q);
  b.rect(cx-lw-st,hipY,lw,legH-1,o.pants2||o.pants);b.rect(cx-lw-1-st,h-2,lw+1,2,o.boots);
  if(!o.noBackArm)b.rect(tx-1,ty+2,2,Math.max(3,th-3),o.sleeve||o.torso);
  b.rect(tx,ty,tw,th,o.torso);b.set(tx,ty,null);b.set(tx+tw-1,ty,null);
  if(o.belt)b.rect(tx,hipY-1,tw,1,o.belt);
  b.rect(cx+st,hipY,lw,legH-1,o.pants);b.rect(cx+st,h-2,lw+1,2,o.boots);
  b.rect(hx,hy,hs,hs,o.skin);b.set(hx,hy,null);b.set(hx+hs-1,hy,null);
  o.extra&&o.extra(b,q);
}
const S={};const E4=['n','w','i','e'];
// PLAYERS
S.vex=anim(20,27,4,(b,f)=>human(b,f,{torso:'vcoat',pants:'purple',boots:'boots',skin:'skin',belt:'vtrim',tw:8,th:9,hs:7,legH:7,
  extra:(b,q)=>{const{hx,hy,cx,ty,tx,hipY}=q;
    b.rect(hx-1,hy-1,9,3,'hairW');b.rect(hx-1,hy+1,2,10,'hairW');b.rect(hx+1,hy+2,1,2,'hairW');b.set(hx+6,hy-1,null);
    b.set(hx+5,hy+3,'glowC');b.set(hx+4,hy+5,'skinD');
    b.rect(tx-1,hipY,5,4,'vcoat');b.rect(tx+6,hipY,2,2,'vcoat');
    b.set(cx-1,ty+2,'glowC');b.set(cx,ty+3,'glowC');b.set(cx-1,ty+4,'glowC');b.set(cx,ty+5,'glowC');
    b.rect(cx+3,ty+2,2,4,'vcoat');b.rect(cx+4,ty+5,3,2,'skin');b.set(cx+7,ty+5-(q.f%2),'glowM');b.set(cx+8,ty+4,'glowM');b.set(cx+7,ty+3+(q.f%2),'glowM')}}),['n','w']);
S.brakk=anim(24,27,4,(b,f)=>human(b,f,{torso:'olive',pants:'khaki',boots:'boots',skin:'skin',belt:'belt',tw:10,th:9,hs:7,legH:7,lw:3,dx:-1,
  extra:(b,q)=>{const{hx,hy,cx,ty,tx,tw}=q;
    b.rect(hx-1,hy-1,9,4,'olive');b.rect(hx-1,hy+3,2,3,'olive');b.rect(hx+2,hy+2,5,2,'visor');b.set(hx+6,hy+2,'glowC');b.rect(hx+3,hy+5,4,1,'skinD');
    b.ell(tx+1,ty+1,3,2.5,'olive');b.rect(tx+3,ty+2,tw-4,4,'khaki');b.set(tx+4,ty+3,'yellow');b.set(tx+5,ty+3,'yellow');
    b.rect(cx+3,ty+2,3,4,'olive');b.rect(cx+2,ty+5,11,2,'gun');b.rect(cx+12,ty+5,2,1,'gunL');b.rect(cx+4,ty+7,2,2,'gun');b.rect(cx+7,ty+4,3,1,'gunL');b.rect(cx+5,ty+6,2,1,'skin')}}),['n','w']);
S.turret=anim(20,20,4,(b,f)=>{b.line(10,12,3,19,'gun',2);b.line(10,12,17,19,'gun',2);b.line(10,12,10,19,'gun',1);
  b.rect(5,6,10,7,'olive');b.rect(6,7,8,2,'khaki');b.rect(14,7,6,2,'gun');b.rect(14,10,6,2,'gun');b.rect(3,3,5,4,'armorM');b.set(4,4,'black');b.set(6,4,'black');
  b.set(7,9,f%2?'eyeR':'red');if(f%2===0){b.set(19,7,'fire');b.set(19,11,'fire')}},['n']);
// ENEMIES
S.scrapper=anim(18,24,4,(b,f)=>human(b,f,{torso:'leather',pants:'rag',boots:'boots',skin:'skin',belt:'belt',tw:7,th:7,hs:6,legH:6,
  extra:(b,q)=>{const{hx,hy,cx,ty}=q;b.rect(hx,hy,6,5,'cloth');b.set(hx+4,hy+2,'white');b.set(hx+5,hy+2,'eyeR');b.set(hx-1,hy+1,'cloth');b.set(hx-2,hy+2,'cloth');b.set(hx-2,hy+3,'cloth');
    b.rect(cx+2,ty+2,2,4,'skin');b.line(cx+4,ty+5,cx+8,ty-2+q.bob,'rust',1);b.set(cx+8,ty-3+q.bob,'metal')}}),E4);
S.rusher=anim(18,22,4,(b,f)=>human(b,f,{torso:'blue',pants:'pants',boots:'boots',skin:'skin',tw:6,th:7,hs:6,legH:6,amp:2,
  extra:(b,q)=>{const{hx,hy,cx,ty,st}=q;b.rect(hx,hy-1,6,2,'yhair');b.set(hx+1,hy-2,'yhair');b.set(hx+3,hy-3,'yhair');b.set(hx+5,hy-2,'yhair');b.set(hx-1,hy-1,'yhair');
    b.rect(hx+2,hy+2,4,1,'glass');b.set(hx+5,hy+4,'skinD');b.rect(cx+1,ty+2-st,2,4,'skin');b.set(cx+1,ty+6-st,'metal')}}),E4);
S.brute=anim(30,31,4,(b,f)=>human(b,f,{torso:'leather',pants:'pants',boots:'boots',skin:'skinD',belt:'belt',tw:13,th:11,hs:8,legH:8,lw:4,dx:-2,
  extra:(b,q)=>{const{hx,hy,cx,ty,tx}=q;b.rect(hx-1,hy-1,10,5,'metal');b.rect(hx+3,hy+2,5,1,'eyeR');b.rect(hx,hy+4,8,4,'skinD');b.set(hx+2,hy-2,'metal');
    b.ell(tx+2,ty+1,3,2,'rust');
    b.rect(cx+6,ty-3,6,18,'rust');b.rect(cx+6,ty-3,6,1,'metal');b.rect(cx+6,ty+14,6,1,'metal');b.rect(cx+11,ty-3,1,18,'metal');b.set(cx+8,ty,'gold');b.set(cx+8,ty+10,'gold');b.rect(cx+7,ty+4,3,3,'rustL')}}),E4);
S.pyro=anim(22,26,4,(b,f)=>human(b,f,{torso:'hazmat',pants:'hazmat',boots:'boots',skin:'black',belt:'belt',tw:8,th:8,hs:7,legH:7,dx:-1,
  pre:(b,q)=>{b.rect(q.tx-3,q.ty-1,4,9,'tank');b.rect(q.tx-3,q.ty-2,4,1,'red')},
  extra:(b,q)=>{const{hx,hy,cx,ty}=q;b.rect(hx+3,hy+2,2,2,'eyeY');b.ell(hx+5,hy+5,2,1.6,'tank');b.set(hx+6,hy+5,'black');
    b.rect(cx+2,ty+3,2,3,'hazmat');b.rect(cx+3,ty+5,8,2,'gun');b.rect(cx+10,ty+4,1,4,'gunL');
    if(f%2){b.set(cx+12,ty+5,'fire');b.set(cx+12,ty+6,'fireR')}else{b.set(cx+12,ty+6,'fire');b.set(cx+13,ty+5,'fireR')}}}),E4);
S.sniper=anim(26,26,4,(b,f)=>human(b,f,{torso:'hood',pants:'hood',boots:'boots',skin:'hood',belt:'leather',tw:8,th:9,hs:7,legH:7,dx:-3,
  extra:(b,q)=>{const{hx,hy,cx,ty}=q;b.rect(hx-1,hy-1,8,2,'hood');b.rect(hx-1,hy,2,8,'hood');b.rect(hx+3,hy+2,4,4,'black');b.set(hx+5,hy+3,'eyeR');
    b.rect(cx-3,ty+4,17,1,'gun');b.rect(cx-4,ty+5,4,2,'wood');b.rect(cx+3,ty+3,4,1,'gunL');b.set(cx+14,ty+4,'gunL');b.rect(cx+2,ty+3,2,3,'hood')}}),E4);
S.jugger=anim(34,35,4,(b,f)=>human(b,f,{torso:'armorM',pants:'armorM',boots:'black',skin:'armorM',belt:'rust',tw:18,th:13,hs:9,legH:9,lw:5,
  extra:(b,q)=>{const{hx,hy,cx,ty,tx,tw}=q;b.rect(hx-1,hy-1,11,10,'armorM');b.rect(hx+3,hy+3,6,1,'eyeR');b.rect(hx+1,hy+6,7,1,'black');
    b.ell(tx+2,ty+2,4.5,3.5,'rust');b.ell(tx+tw-3,ty+2,4.5,3.5,'rust');b.set(tx+2,ty+1,'gold');b.set(tx+tw-3,ty+1,'gold');
    b.rect(tx+5,ty+5,8,4,'rustL');b.set(tx+6,ty+6,'gold');b.set(tx+11,ty+6,'gold');b.ell(cx+10,ty+11,3.5,3.5,'metal');b.ell(tx-1,ty+10,3,3,'metal')}}),E4);
S.tick=anim(19,16,4,(b,f)=>{for(let i=0;i<3;i++){const o=((f+i)%2?1:-1);b.line(4+i*4,10,3+i*4+o,14,'hideD');b.line(6+i*4,10,7+i*4-o,15,'hideD')}
  b.ell(9,7,8,5.5,'tickG');b.ell(6,5,2.2,1.6,'tickL');b.ell(10,4,2,1.4,'tickL');b.ell(12,7,1.6,1.2,'tickL');b.ell(15.5,8,3,2.6,'tickG');b.set(17,7,'eyeR');b.set(16,9,'bone');b.set(18,9,'bone')},E4);
S.hound=anim(27,17,4,(b,f)=>{const L=[[0,1,0,-1],[1,0,-1,0]];
  for(const[x,p]of[[6,0],[9,1],[16,0],[19,1]]){const o=L[p][f];b.line(x,11,x+o,16,'hideD',2)}
  b.line(4,8,1,4+(f%2),'hide',2);b.ell(12,9,8,4,'hide');b.rect(7,12,10,1,'hideD');for(const x of[8,11,14])b.set(x,4,'bone');b.set(9,3,'bone');b.set(12,3,'bone');
  b.ell(20.5,7,4,3,'hide');b.rect(22,8,5,2,'hide');b.set(26,8,'black');b.set(23,10,'teeth');b.set(25,10,'teeth');b.set(21,6,'eyeY');b.set(18,3,'hideD');b.set(19,4,'hideD')},E4);
S.drone=anim(23,16,4,(b,f)=>{b.line(2,4,8,7,'droneD');b.line(20,4,14,7,'droneD');
  if(f%2){b.rect(0,3,5,1,'gunL');b.rect(18,3,5,1,'gunL')}else{b.rect(1,3,3,1,'gunL');b.rect(19,3,3,1,'gunL');b.set(2,2,'gunL');b.set(20,2,'gunL')}
  b.ell(11.5,9,8.5,3.5,'droneM');b.ell(11.5,7,4.5,3,'droneD');b.rect(10,9,3,1,'eyeR');b.set(6,11,f%2?'eyeY':'gunL');b.set(17,11,f%2?'gunL':'eyeY');b.rect(10,12,3,2,'gun')},E4);
S.burrower=anim(19,25,4,(b,f)=>{const dx=[0,1,0,-1][f];b.ell(9.5,22,9.5,3,'dirt');b.ell(9.5,17,5,4,'worm');b.ell(9.5+dx*.5,12,5,4,'worm');b.ell(9.5+dx,7,6,5.5,'worm');
  b.line(5,17,14,17,'wormL');b.line(5+dx,12,14+dx,12,'wormL');b.ell(12+dx,6,3,2.4,'black');b.set(10+dx,5,'teeth');b.set(13+dx,4,'teeth');b.set(14+dx,7,'teeth');b.set(11+dx,8,'teeth');b.set(7+dx,4,'eyeY');b.set(8+dx,3,'eyeY');
  b.set(3,21,'rock');b.set(16,22,'rock')},E4);
// BOSSES
const BS={};
BS.gordo=anim(42,48,4,(b,f)=>human(b,f,{torso:'leather',pants:'rag',boots:'boots',skin:'skin',belt:'belt',tw:22,th:16,hs:12,legH:11,lw:6,
  extra:(b,q)=>{const{hx,hy,cx,ty,tx,tw}=q;b.ell(cx+1,ty+10,10,6.5,'skin');b.line(cx-5,ty+12,cx+7,ty+12,'skinD');b.line(tx,ty+1,tx+tw-2,ty+11,'belt',2);for(let i=0;i<5;i++)b.set(tx+2+i*4,ty+2+i*2,'gold');
    b.rect(hx,hy+1,12,8,'gold');b.rect(hx+6,hy+3,3,2,'black');b.set(hx+8,hy+3,'eyeR');b.rect(hx+3,hy+3,2,2,'black');b.rect(hx+4,hy-3,5,4,'red');b.rect(hx+1,hy+9,10,2,'skinD');
    b.rect(tx-3,ty+2,4,11,'skin');b.rect(tx+tw-1,ty+2,4,10,'skin');b.rect(tx+tw+1,ty+10,9,3,'gun');b.rect(tx+tw+2,ty+13,3,3,'wood');b.rect(tx-6,ty+12,7,3,'gun')}}),E4);
BS.mtick=anim(58,44,4,(b,f)=>{for(let i=0;i<4;i++){const o=(f+i)%2?2:-2;b.line(14+i*9,30,10+i*9+o,42,'hideD',2);b.line(18+i*9,30,21+i*9-o,43,'hideD',2)}
  b.ell(27,21,22,15,'tickG');b.ell(15,14,6,5,'tickL');b.ell(26,9,5,4,'tickL');b.ell(36,13,6,5,'tickL');b.ell(22,24,4,3,'tickL');b.ell(33,26,3,2.5,'tickL');
  b.ell(48,25,8,7,'tickG');b.line(53,30,57,34+(f%2),'bone',2);b.line(52,31,54,37-(f%2),'bone',2);b.set(51,22,'eyeR');b.set(53,24,'eyeR');b.set(50,25,'eyeR')},E4);
BS.baron=anim(52,56,4,(b,f)=>human(b,f,{torso:'rust',pants:'armorM',boots:'black',skin:'armorM',belt:'metal',tw:26,th:18,hs:12,legH:12,lw:7,dx:-3,
  pre:(b,q)=>{b.rect(q.tx+3,q.ty-11,5,13,'metal');b.rect(q.tx+10,q.ty-8,4,10,'metal');b.rect(q.tx+3,q.ty-12,5,1,'black');b.rect(q.tx+10,q.ty-9,4,1,'black')},
  extra:(b,q)=>{const{hx,hy,cx,ty,tx,tw}=q;b.rect(hx-1,hy-1,14,13,'armorM');b.rect(hx+3,hy+4,9,2,'eyeR');b.rect(hx+1,hy+8,10,1,'black');
    for(let i=0;i<4;i++)b.set(tx+3+i*6,ty+3,'gold');b.rect(tx+5,ty+7,14,6,'rustL');b.ell(tx+2,ty+3,5,4,'armorM');
    b.rect(tx+tw-2,ty+5,15,7,'armorM');b.rect(tx+tw+11,ty+6,3,5,'black');b.rect(tx+tw+2,ty+6,7,1,'rustL')}}),E4);
BS.hive=anim(66,42,4,(b,f)=>{const o=f%2;for(const s of[1,-1]){const x0=33+s*12;b.line(x0,24,x0+s*6,34,'metal',2);b.line(x0+s*6,34,x0+s*2,40+o,'metal',2);b.line(x0+s*6,34,x0+s*10,40-o,'metal',2)}
  for(const x of[6,60]){b.line(x,6,x<33?20:46,14,'droneD',2);b.rect(x-5+(o?0:1),4,o?11:9,1,'gunL')}
  b.ell(33,19,27,9,'droneM');b.ell(33,12,12,7,'droneD');for(let i=0;i<5;i++)b.set(25+i*4,19,i%2===o?'eyeR':'red');b.rect(30,13,7,2,'eyeR');b.set(14,23,'eyeY');b.set(52,23,'eyeY');b.rect(26,26,14,3,'gun')},E4);
BS.kragg=anim(46,58,4,(b,f)=>human(b,f,{torso:'purple',pants:'leather',boots:'black',skin:'skin',belt:'gold',tw:22,th:18,hs:11,legH:13,lw:6,dx:-4,
  pre:(b,q)=>{b.poly([[q.tx+2,q.ty+1],[q.tx-6,q.hipY+11],[q.tx+10,q.hipY+9]],'red')},
  extra:(b,q)=>{const{hx,hy,cx,ty,tx}=q;b.rect(hx-1,hy-2,13,6,'black');b.line(hx,hy-1,hx-3,hy-6,'bone',2);b.line(hx+10,hy-1,hx+13,hy-6,'bone',2);b.rect(hx+6,hy+5,4,1,'red');b.set(hx+8,hy+4,'eyeR');b.rect(hx+2,hy+8,8,2,'skinD');
    b.ell(tx+2,ty+2,5,4,'armorM');b.line(tx+4,ty+4,tx+4,ty+15,'gold');
    b.rect(cx+8,ty-4,10,26,'armorM');b.rect(cx+8,ty-4,10,1,'gold');b.rect(cx+8,ty+21,10,1,'gold');b.ell(cx+13,ty+8,3,3,'bone');b.set(cx+12,ty+8,'black');b.set(cx+14,ty+8,'black');b.rect(cx+12,ty+11,3,1,'bone')}}),E4);
BS.levi=anim(68,66,4,(b,f)=>{const dx=[0,1,0,-1][f];b.ell(34,57,26,8,'dirt');b.ell(31,45,13,11,'worm');b.ell(33+dx,32,15,12,'worm');b.ell(36+dx*2,18,19,14,'worm');
  for(const[y,x]of[[45,31],[32,33+dx]])b.line(x-11,y,x+11,y,'wormL');b.ell(43+dx*2,19,8,7,'black');
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2;b.set(43+dx*2+Math.cos(a)*6,19+Math.sin(a)*5,'teeth')}
  b.line(50+dx*2,10,62,4+(f%2)*2,'bone',3);b.line(50+dx*2,28,62,33-(f%2)*2,'bone',3);b.set(28+dx*2,10,'eyeY');b.set(31+dx*2,8,'eyeY');b.set(27+dx*2,14,'eyeY');b.set(31+dx*2,12,'eyeY');
  for(const x of[6,60,14,54])b.set(x,58,'rock')},E4);
// ICONS 16x16
const I={};const icon=(n,fn)=>{I[n]=anim(16,16,1,fn,['n'])};
icon('pistol',b=>{b.rect(3,5,10,3,'gun');b.rect(11,5,3,2,'gunL');b.rect(4,8,3,5,'wood');b.set(7,9,'gun');b.set(12,4,'gun');b.rect(4,6,6,1,'gunL')});
icon('smg',b=>{b.rect(2,5,11,3,'gun');b.rect(12,6,3,1,'gunL');b.rect(8,8,2,6,'gun');b.rect(4,8,2,3,'wood');b.rect(0,5,2,2,'gun');b.rect(3,4,4,1,'gunL')});
icon('shotgun',b=>{b.rect(2,6,14,2,'gun');b.rect(5,8,10,1,'gunL');b.poly([[0,7],[5,6],[5,10],[0,12]],'wood');b.rect(9,8,5,2,'wood')});
icon('rail',b=>{b.rect(1,7,14,2,'metal');for(const x of[5,8,11])b.rect(x,5,1,6,'glowC');b.rect(3,9,2,4,'gun');b.rect(14,6,2,4,'gun')});
icon('rocket',b=>{b.rect(1,5,11,5,'olive');b.poly([[12,5],[16,7.5],[12,10]],'red');b.rect(5,10,2,4,'gun');b.rect(6,3,3,2,'gun');b.rect(0,4,2,7,'gun')});
icon('arc',b=>{b.line(2,14,10,6,'metal',2);b.ell(11,4.5,3.5,3.5,'gold');b.set(11,4,'glowC');b.set(15,2,'glowC');b.set(14,8,'glowC');b.set(8,1,'glowC');b.set(15,5,'glowC')});
icon('might',b=>{b.rect(4,4,9,8,'skin');for(const x of[4,6,8,10])b.rect(x,4,2,2,'skin');b.line(5,6,12,6,'skinD');b.rect(5,12,7,3,'cloth');b.rect(2,7,3,4,'skin')});
icon('luck',b=>{for(const[x,y]of[[5,5],[10,5],[5,10],[10,10]])b.ell(x,y,3.2,3.2,'green');b.line(8,8,12,15,'green');b.set(8,8,'yellow')});
icon('haste',b=>b.poly([[10,0],[3,9],[8,9],[5,16],[13,6],[8,6],[11,0]],'yellow'));
icon('area',b=>{const p=[];for(let i=0;i<16;i++){const a=i/16*Math.PI*2,r=i%2?3.5:7.5;p.push([8+Math.cos(a)*r,8+Math.sin(a)*r])}b.poly(p,'orange');b.ell(8,8,3,3,'yellow')});
icon('multi',b=>{for(let i=0;i<3;i++){b.rect(3+i*4,5,3,9,'gold');b.ell(4.5+i*4,4.5,1.5,2.5,'rustL')}});
icon('dur',b=>{b.rect(4,3,8,12,'gun');b.rect(6,1,4,2,'metal');b.rect(5,7,6,7,'glowC');b.rect(5,4,6,2,'gunL')});
icon('vit',b=>{b.ell(5.5,6,3.6,3.6,'red');b.ell(10.5,6,3.6,3.6,'red');b.poly([[2,7],[14,7],[8,14]],'red');b.set(4,4,'white')});
icon('regen',b=>{b.ell(5.5,6,3.6,3.6,'green');b.ell(10.5,6,3.6,3.6,'green');b.poly([[2,7],[14,7],[8,14]],'green');b.rect(7,5,2,6,'white');b.rect(5,7,6,2,'white')});
icon('armor',b=>{b.poly([[2,2],[14,2],[14,8],[8,15],[2,8]],'metal');b.poly([[4,4],[12,4],[12,8],[8,12],[4,8]],'armorM');b.set(8,7,'gold')});
icon('magnet',b=>{b.rect(2,3,4,9,'red');b.rect(10,3,4,9,'red');b.rect(2,10,12,4,'red');b.rect(2,1,4,2,'white');b.rect(10,1,4,2,'white')});
icon('growth',b=>{b.poly([[8,1],[15,8],[11,8],[11,15],[5,15],[5,8],[1,8]],'green');b.set(8,4,'tickL')});
icon('crit',b=>{b.ell(8,8,6.5,6.5,'red');b.ell(8,8,4.5,4.5,null);b.rect(7,0,2,5,'red');b.rect(7,11,2,5,'red');b.rect(0,7,5,2,'red');b.rect(11,7,5,2,'red');b.rect(7,7,2,2,'eyeR')});
icon('swift',b=>{b.rect(4,5,5,8,'leather');b.rect(4,11,10,3,'leather');b.rect(4,13,10,1,'black');b.poly([[1,4],[6,6],[2,9]],'white');b.poly([[0,7],[5,8],[1,11]],'white')});
icon('heal',b=>{b.rect(2,4,12,10,'white');b.rect(6,2,4,2,'metal');b.rect(7,6,2,6,'red');b.rect(5,8,6,2,'red')});
icon('shard',b=>{b.poly([[8,0],[13,6],[8,16],[3,6]],'shardP');b.set(7,4,'white');b.line(8,1,8,14,'purple')});
icon('star',b=>{const p=[];for(let i=0;i<10;i++){const a=i/10*Math.PI*2-Math.PI/2,r=i%2?3:7.5;p.push([8+Math.cos(a)*r,8+Math.sin(a)*r])}b.poly(p,'glowM')});
// PICKUPS
const gem=m=>anim(7,9,2,(b,f)=>{b.poly([[3.5,0],[7,4],[3.5,9],[0,4]],m);b.set(2,3,'white');if(f)b.set(3,1,'white')},['n']);
S.gem=gem('gemB');S.gem2=gem('gemG');S.gem3=gem('gemR');S.gem4=gem('gemY');
S.shard=anim(7,10,2,(b,f)=>{b.poly([[3.5,0],[7,4],[3.5,10],[0,4]],'shardP');b.line(3,1,3,8,'purple');b.set(2,3,'white');if(f)b.set(5,3,'white')},['n']);
S.heal=anim(11,9,1,b=>{b.rect(0,1,11,8,'white');b.rect(4,0,3,1,'metal');b.rect(5,2,1,5,'red');b.rect(3,4,5,1,'red')},['n']);
S.magnet=anim(9,9,1,b=>{b.rect(0,1,3,6,'red');b.rect(6,1,3,6,'red');b.rect(0,6,9,3,'red');b.rect(0,0,3,1,'white');b.rect(6,0,3,1,'white')},['n']);
S.chest=anim(17,13,2,(b,f)=>{b.rect(0,2,17,11,'wood');b.rect(0,1,17,3,'wood');b.rect(0,4,17,1,'metal');b.rect(0,10,17,1,'metal');b.rect(3,1,1,12,'metal');b.rect(13,1,1,12,'metal');b.rect(7,5,3,4,'gold');b.set(8,7,'black');if(f)b.set(15,2,'eyeY')},['n']);
// DECOR
const D={};
D.rock=anim(13,8,1,b=>{b.ell(6.5,5,6.5,3.5,'rock');b.ell(4,3.5,3,2.5,'rock');b.rect(1,7,11,1,'rockD')},['n']);
D.boulder=anim(28,18,1,b=>{b.ell(14,11,13,7,'rockD');b.ell(11,8,9,6.5,'rock');b.ell(19,9,6,5,'rock');b.line(9,6,13,12,'rockD');b.set(6,14,'grass');b.set(22,15,'grass')},['n']);
D.wreck=anim(50,26,1,b=>{b.poly([[2,12],[12,10],[17,3],[33,3],[39,10],[48,12],[48,20],[2,20]],'rust');b.poly([[18,5],[25,5],[25,10],[15,10]],'black');b.poly([[27,5],[32,5],[36,10],[27,10]],'black');
  b.set(20,7,'glass');b.set(29,6,'glass');b.rect(2,14,46,1,'rustL');b.ell(12,21,5,5,'black');b.ell(12,21,2,2,'metal');b.ell(38,22,4,3,'rockD');b.rect(42,13,6,2,'white');b.rect(2,13,3,2,'red');b.set(8,17,'black');b.set(26,16,'black');b.set(33,18,'black')},['n']);
D.tire=anim(11,7,1,b=>{b.ell(5.5,3.5,5.5,3.5,'black');b.ell(5.5,3.5,2.2,1.4,'sand')},['n']);
D.barrel=anim(9,12,1,b=>{b.rect(0,1,9,11,'rust');b.ell(4.5,1,4.5,1.4,'rustL');b.rect(0,4,9,1,'black');b.rect(0,8,9,1,'black');b.set(3,6,'yellow');b.set(4,6,'yellow')},['n']);
D.skull=anim(8,7,1,b=>{b.ell(4,3,4,3,'bone');b.rect(2,5,4,2,'bone');b.set(2,3,'black');b.set(5,3,'black');b.set(3,6,'black')},['n']);
D.bones=anim(14,6,1,b=>{b.line(1,1,12,4,'bone');b.line(2,5,11,1,'bone');b.set(0,0,'bone');b.set(13,5,'bone');b.ell(7,3,1.5,1.5,'bone')},['n']);
D.cactus=anim(12,19,1,b=>{b.rect(4,1,4,18,'cactus');b.rect(0,6,2,6,'cactus');b.rect(0,11,4,2,'cactus');b.rect(10,3,2,7,'cactus');b.rect(8,9,3,2,'cactus');b.set(5,4,'bone');b.set(6,9,'bone');b.set(5,14,'bone')},['n']);
D.sign=anim(14,20,1,b=>{b.rect(6,6,2,14,'wood');b.poly([[0,1],[13,0],[14,8],[1,9]],'paper');b.rect(2,3,6,1,'red');b.rect(3,5,8,1,'black');b.set(11,2,'rust');b.set(2,7,'rust')},['n']);
D.crate=anim(12,11,1,b=>{b.rect(0,0,12,11,'wood');b.rect(0,0,12,1,'wood');b.line(1,1,10,9,'wood');b.rect(0,5,12,1,'leather');b.set(2,2,'metal');b.set(9,8,'metal')},['n']);
D.fence=anim(28,15,1,b=>{for(let i=0;i<4;i++)b.rect(1+i*7,2+(i%2),3,13-(i%2),'wood');b.rect(0,5,28,2,'wood');b.rect(8,3,8,8,'rust');b.rect(18,6,7,7,'metal');b.set(10,5,'black');b.set(20,9,'black')},['n']);
D.bush=anim(13,9,1,b=>{for(let i=0;i<6;i++)b.line(6,8,1+i*2.2,1+(i%2)*2,'grass');b.rect(4,7,5,2,'wood')},['n']);
D.post=anim(5,16,1,b=>{b.rect(1,0,3,16,'wood');b.rect(0,3,5,1,'metal');b.set(2,8,'rust')},['n']);
// decals
const DEC=[];
for(const m of['blood','blood','goo','oil'])for(let v=0;v<3;v++){DEC.push({m,c:anim(16,12,1,b=>{const R=mulberry(v*97+m.length*13+1);b.ell(8,6,3+R()*2,2+R()*1.5,m);for(let i=0;i<7;i++){const a=R()*6.28,d=3+R()*4;b.ell(8+Math.cos(a)*d,6+Math.sin(a)*d*.7,.8+R()*1.2,.6+R()*.9,m)}},['n']).f[0].n})}
// tracks / scorch
// explosions
function boomFrames(R,kind){const P={fire:['#fff4d0','#ffd040','#ff8a20','#c43a10'],toxic:['#f0ffd0','#b8ff40','#5ac020','#2a6a10'],cryo:['#ffffff','#c0f4ff','#60c8f0','#2a6aa0'],shock:['#ffffff','#fff080','#ffd020','#a08010']}[kind].map(hexRgb);
  const sm=[[74,62,52],[52,44,38],[36,30,26]],B4=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]],out=[],N=7,SZ=Math.ceil(R*2.3)+4,C=SZ/2;
  for(let k=0;k<N;k++){const c=document.createElement('canvas');c.width=c.height=SZ;const g=c.getContext('2d'),img=g.createImageData(SZ,SZ),d=img.data,op=new Uint8Array(SZ*SZ);const p=k/(N-1);
    const fr=R*(.45+.6*Math.sqrt(p)),core=fr*(.75-.7*p);
    for(let y=0;y<SZ;y++)for(let x=0;x<SZ;x++){const dist=Math.hypot(x+.5-C,y+.5-C)+(hf(x,y,k+3)-.5)*R*.28;let col=null;
      const th=(B4[y&3][x&3]+.5)/16;
      if(dist<core)col=P[0];else if(dist<fr*.62)col=P[1];else if(dist<fr*.85)col=P[2];else if(dist<fr)col=P[3];
      if(p>.3&&dist<fr*1.08&&dist>core){const s=(p-.3)/.7;if(th<s*1.2)col=sm[(dist/fr>.8)?2:dist/fr>.5?1:0]}
      if(col&&p>.6&&th<(p-.6)*2.4)col=null;
      if(col){const i=(y*SZ+x);op[i]=1;d[i*4]=col[0];d[i*4+1]=col[1];d[i*4+2]=col[2];d[i*4+3]=255}}
    if(k<4)for(let y=0;y<SZ;y++)for(let x=0;x<SZ;x++){const i=y*SZ+x;if(op[i])continue;if((x>0&&op[i-1])||(x<SZ-1&&op[i+1])||(y>0&&op[i-SZ])||(y<SZ-1&&op[i+SZ])){d[i*4]=16;d[i*4+1]=9;d[i*4+2]=6;d[i*4+3]=255}}
    g.putImageData(img,0,0);out.push(c)}return out}
const BOOM={};for(const k of['fire','toxic','cryo','shock'])BOOM[k]=[boomFrames(10,k),boomFrames(22,k),boomFrames(44,k)];
// ground tiles
function noiseFn(S,cells,seed){const R=mulberry(seed),g=[];for(let i=0;i<cells*cells;i++)g.push(R());const v=(x,y)=>g[(((y%cells)+cells)%cells)*cells+(((x%cells)+cells)%cells)];
  return(px,py)=>{const fx=px/S*cells,fy=py/S*cells,x0=Math.floor(fx),y0=Math.floor(fy),tx=fx-x0,ty=fy-y0,sx=tx*tx*(3-2*tx),sy=ty*ty*(3-2*ty),a=v(x0,y0),b=v(x0+1,y0),c=v(x0,y0+1),d=v(x0+1,y0+1);return a+(b-a)*sx+(c-a)*sy+(a-b-c+d)*sx*sy}}
function groundTile(seed){const SZ=384,c=document.createElement('canvas');c.width=c.height=SZ;const g=c.getContext('2d'),img=g.createImageData(SZ,SZ),d=img.data,R=mulberry(seed);
  const n1=noiseFn(SZ,4,seed),n2=noiseFn(SZ,8,seed+1),n3=noiseFn(SZ,16,seed+2),n4=noiseFn(SZ,40,seed+3),hp=noiseFn(SZ,3,seed+9);
  const sand=['#54402c','#674e36','#7a5d40','#8b6b4a','#9a7954','#a8875e'].map(hexRgb),pan=['#4c3a2c','#5a4636','#67513e'].map(hexRgb),crack=hexRgb('#30231a');
  const B4=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  // worley points for cracks
  const WC=10,pts=[];for(let j=0;j<WC;j++)for(let i=0;i<WC;i++)pts.push([(i+R())*SZ/WC,(j+R())*SZ/WC]);
  const worley=(x,y)=>{const cx=Math.floor(x/(SZ/WC)),cy=Math.floor(y/(SZ/WC));let f1=1e9,f2=1e9;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const ii=((cx+i)%WC+WC)%WC,jj=((cy+j)%WC+WC)%WC,[px,py]=pts[jj*WC+ii],ox=(cx+i)*(SZ/WC)+(px-ii*(SZ/WC)),oy=(cy+j)*(SZ/WC)+(py-jj*(SZ/WC)),dd=Math.hypot(x-ox,y-oy);if(dd<f1){f2=f1;f1=dd}else if(dd<f2)f2=dd}return f2-f1};
  for(let y=0;y<SZ;y++)for(let x=0;x<SZ;x++){const v=n1(x,y)*.45+n2(x,y)*.3+n3(x,y)*.17+n4(x,y)*.08,th=(B4[y&3][x&3]+.5)/16-.5;let col;
    const h=hp(x,y);
    if(h>.62){const w=worley(x,y);if(w<1.3)col=crack;else{const t=Math.max(0,Math.min(2,Math.floor(v*3+th*.8)));col=pan[t];if(w<2.4&&th>0)col=pan[0]}}
    else{const t=Math.max(0,Math.min(5,Math.floor((v-.18)*8.5+th)));col=sand[t];if(h>.57&&th>.2)col=pan[1]}
    const i=(y*SZ+x)*4;d[i]=col[0];d[i+1]=col[1];d[i+2]=col[2];d[i+3]=255}
  g.putImageData(img,0,0);
  for(let i=0;i<150;i++){const x=R()*SZ|0,y=R()*SZ|0,s=R()<.3?3:2;g.fillStyle='#2e2219';g.fillRect(x,y+1,s,1);g.fillStyle='#7a6858';g.fillRect(x,y,s,1);g.fillStyle='#a8968a';g.fillRect(x,y,1,1)}
  for(let i=0;i<55;i++){const x=R()*SZ,y=R()*SZ;g.fillStyle=R()<.5?'#6e6430':'#857840';for(let k=0;k<4;k++)g.fillRect(Math.round(x+k-1.5),Math.round(y-(k%2?2:3)+R()),1,(k%2?2:3))}
  return c}
const TILES=[groundTile(11)];
// digits 3x5
const DG=['111101101101111','010110010010111','111001111100111','111001111001111','101101111001001','111100111001111','111100111101111','111001010010010','111101111101111','111101111001111'];
function digits(col){const r=hexRgb(col);return DG.map(s=>{const c=document.createElement('canvas');c.width=5;c.height=7;const g=c.getContext('2d'),img=g.createImageData(5,7),d=img.data,op=new Uint8Array(35);
  for(let y=0;y<5;y++)for(let x=0;x<3;x++)if(s[y*3+x]==='1'){const i=(y+1)*5+x+1;op[i]=1;d[i*4]=r[0];d[i*4+1]=r[1];d[i*4+2]=r[2];d[i*4+3]=255}
  for(let y=0;y<7;y++)for(let x=0;x<5;x++){const i=y*5+x;if(op[i])continue;let n=false;for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){const xx=x+k,yy=y+j;if(xx>=0&&yy>=0&&xx<5&&yy<7&&op[yy*5+xx])n=true}if(n){d[i*4]=10;d[i*4+1]=6;d[i*4+2]=4;d[i*4+3]=255}}
  g.putImageData(img,0,0);return c})}
const DIG={w:digits('#f4ecdc'),y:digits('#ffd23a'),r:digits('#ff5a3a')};
// shadows (dithered)
const SHC={};function shadowC(w){w=Math.max(4,Math.round(w));if(SHC[w])return SHC[w];const h=Math.max(3,Math.round(w*.32)),c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle='rgba(28,14,6,.42)';
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const dx=(x+.5-w/2)/(w/2),dy=(y+.5-h/2)/(h/2);if(dx*dx+dy*dy<=1)g.fillRect(x,y,1,1)}return SHC[w]=c}
const toURL=(A,scale)=>{const c=A.f[0].n[0],s=document.createElement('canvas');s.width=c.width*scale;s.height=c.height*scale;const g=s.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(c,0,0,s.width,s.height);return s.toDataURL()};
// UI textures
function tex(base,seed,scr){const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d'),R=mulberry(seed);g.fillStyle=base;g.fillRect(0,0,96,96);
  for(let i=0;i<900;i++){g.fillStyle=R()<.5?'rgba(0,0,0,.18)':'rgba(255,230,200,.06)';g.fillRect(R()*96|0,R()*96|0,1+(R()<.2),1)}
  for(let i=0;i<scr;i++){g.fillStyle='rgba(0,0,0,.25)';let x=R()*96,y=R()*96;const a=R()*6.28;for(let k=0;k<10+R()*14;k++){g.fillRect(x|0,y|0,1,1);x+=Math.cos(a);y+=Math.sin(a)}}
  for(let i=0;i<5;i++){g.fillStyle='rgba(120,50,10,.15)';const x=R()*96,y=R()*96,r=3+R()*8;g.beginPath();g.arc(x,y,r,0,6.28);g.fill()}
  return c.toDataURL()}
return{S,BS,I,D,DEC,BOOM,TILES,DIG,shadowC,toURL,tex,mulberry,hash2,PB,anim,MI};
})();
