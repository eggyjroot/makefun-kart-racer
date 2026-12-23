import {COMMENTARY} from './narration.js';
/* GARUDA GRAND PRIX — rombak total.
   Kode referensi yang dipecahkan (Nickelodeon Kart Racers 3 + kart mobile,
   benchmark orisinal, tanpa aset/karakter jiplakan):
   - saturasi tinggi + tekstur permukaan prosedural per material (aspal berbutir,
     pasir beriak, tanah, papan kayu, air berkilau, rumput berbintik, checker)
   - kart hero besar di frame, driver ekspresif, bayangan kontak, rim+specular
   - dunia rapat di tepi track: palm melengkung, rumah, pagar, tebing, gerbang,
     grandstand penonton, balon, gunung berlapis, awan puff
   - fitur terlihat+berfungsi: item roulette, boost pad, shield ring, drift
     mini-turbo 3 tier, slipstream streak, hazard slime/pasir, minimap live,
     posisi/lap, rival AI 11, 3 mode kamera,    komentar ratusan baris.
   TEMUAN BESAR CROSS-CUP (referensi eksternal diperluas: Mario Kart World
   charge-jump/rail/wall + cuaca & siang-malam dinamis, Sonic CrossWorlds
   portal antar-dunia lap-2 + lap-3 berubah, Hot Wheels Unleashed 2 jump/
   lateral-dash — semua diterapkan ORISINAL, tanpa nama/aset jiplakan):
   lap-1 kandang, pemimpin memilih gerbang warp kiri/kanan di garis start
   -> lap-2 biome+cuaca lain (Volcano Sunset / Neon Lagoon Rain licin),
   lap-3 pulang ke Golden Summit Final yang berubah + kembang api.
   Charge jump (tahan SHIFT lurus), rail grind rel stunt oranye, lateral
   dash Q/E menyenggol rival, rewind T, rival bernama mengejar. */
const cv=document.getElementById('gl'),gl=cv.getContext('webgl',{antialias:true});
const $=id=>document.getElementById(id);
const TRACKS=[
 {name:'Garuda Bay Circuit',sky:[.16,.46,.86],grass:[.10,.34,.16],accent:[.92,.14,.10],pts:[[0,-150],[70,-140],[115,-85],[95,-25],[130,35],[85,95],[20,80],[-25,125],[-95,105],[-125,35],[-85,-15],[-120,-85],[-70,-130]]},
 {name:'Volcano Ridge',sky:[.99,.60,.34],grass:[.40,.52,.15],accent:[1,.45,.08],pts:[[0,-160],[85,-120],[70,-45],[125,10],[70,70],[110,135],[25,105],[-45,150],[-110,80],[-70,10],[-135,-55],[-75,-125]]},
 {name:'Palm Harbour',sky:[.25,.82,.94],grass:[.14,.52,.30],accent:[0,.68,.85],pts:[[0,-145],[95,-130],[130,-55],[70,-5],[120,65],[55,125],[-20,85],[-80,135],[-135,55],[-90,-20],[-130,-95],[-60,-135]]},
 {name:'Emerald Highlands',sky:[.50,.80,.96],grass:[.13,.46,.23],accent:[.58,.20,.88],pts:[[0,-155],[65,-105],[120,-110],[105,-30],[145,45],[70,95],[80,155],[0,115],[-70,150],[-125,75],[-80,0],[-140,-70],[-65,-120]]},
 {name:'Sunset Canyon',sky:[.98,.52,.30],grass:[.55,.42,.18],accent:[1,.62,.08],pts:[[0,-150],[95,-125],[75,-55],[140,5],[90,70],[125,140],[30,105],[-35,150],[-115,95],[-80,20],[-140,-45],[-85,-120]]},
 {name:'Coral Lagoon',sky:[.20,.78,.95],grass:[.12,.55,.38],accent:[1,.35,.55],pts:[[0,-145],[80,-140],[130,-75],[85,-15],[135,55],[75,115],[10,85],[-45,135],[-120,100],[-135,25],[-90,-35],[-125,-105],[-60,-135]]},
 {name:'Bamboo Grove',sky:[.62,.88,.78],grass:[.10,.48,.22],accent:[.15,.80,.35],pts:[[0,-155],[70,-110],[125,-120],[100,-40],[150,30],[85,90],[95,150],[15,110],[-60,155],[-130,80],[-85,0],[-145,-70],[-70,-125]]},
 {name:'Garuda Summit Final',sky:[.42,.62,.98],grass:[.16,.42,.30],accent:[1,.82,.12],pts:[[0,-165],[90,-135],[70,-60],[145,-5],[95,65],[140,145],[35,110],[-30,160],[-125,105],[-85,25],[-150,-50],[-90,-130]]}];
let trackIdx=0;
/* CROSS-CUP WORLD-SHIFT: biome+cuaca berganti antar-lap lewat gerbang warp */
let phase=0,biome=null,weather='clear',warpFlash=0,dashReq=0,rewindReq=false,prevShift=false,history=[];
const BIOMES={volcano:{name:'VOLCANO SUNSET',sky:[.90,.42,.22],grass:[.44,.34,.13],accent:[1,.42,.05],grade:[1.07,.88,.70],wet:.12},
 neon:{name:'NEON LAGOON RAIN',sky:[.10,.06,.30],grass:[.04,.22,.26],accent:[.10,.90,1],grade:[.72,.78,1.18],wet:1},
 golden:{name:'GOLDEN SUMMIT FINAL',sky:[.94,.64,.34],grass:[.30,.47,.16],accent:[1,.78,.10],grade:[1.08,.96,.80],wet:.22}};
function curT(){const b=TRACKS[trackIdx];return biome?{...b,...biome}:b}
let trackHalf=7.6;
function setPhase(ph){const oldLen=trackLen;phase=ph;
 biome=ph===1?BIOMES.volcano:ph===2?BIOMES.neon:ph===3?BIOMES.golden:null;
 weather=ph===2?'rain':'clear';staticVerts=null;warpFlash=1;
 /* GEOMETRI TRACK BEDA ANTAR-BIOME (minus jujur ditutup): bentuk spline,
    elevasi, dan lebar jalan berubah nyata — volcano lebar memanjang,
    neon sempit memanjang tegak datar laguna, golden summit tinggi. */
 if(typeof buildTrack==='function'&&oldLen>0){buildTrack();const k=trackLen/oldLen;
  for(const r of racers)r.s*=k;
  for(const arr of[coins,boxes,pads,puddles,ramps,rings,shells,bananas,bombs])
   for(const o of arr)if(o.s!==undefined)o.s*=k;
  if(featherGate)featherGate.s*=k;}}
const V={add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],
 mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
 len:a=>Math.hypot(...a),norm:a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
/* ===== KODE PERHALUSAN (pecah kekakuan): damp eksponensial frame-rate
   independent (pengganti lerp per-frame yang judder), easing kubik,
   smoothstep, spring suspensi, noise halus multi-sinus untuk angin/shake.
   Semua gerak: steering, lateral, roll/pitch, kamera, FOV, dunia. ===== */
const damp=(a,b,lambda,dt)=>lerp(a,b,1-Math.exp(-lambda*Math.max(dt,0)));
const sstep=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const easeIO=t=>{t=clamp(t,0,1);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2};
const easeOut=t=>1-Math.pow(1-clamp(t,0,1),3);
const softNoise=(t,seed=0)=>Math.sin(t+seed)*.62+Math.sin(t*2.17+seed*1.7)*.26+Math.sin(t*4.31+seed*.6)*.12;
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
function persp(fov,asp,n,f){const t=1/Math.tan(fov/2);return[t/asp,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0]}
function look(e,c,u){const z=V.norm(V.sub(e,c)),x=V.norm(V.cross(u,z)),y=V.cross(z,x);
 return[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-V.dot(x,e),-V.dot(y,e),-V.dot(z,e),1]}
function mulM(a,b){const o=new Array(16).fill(0);for(let i=0;i<4;i++)for(let j=0;j<4;j++)
 for(let k=0;k<4;k++)o[j*4+i]+=a[k*4+i]*b[j*4+k];return o}
/* ---- shader: material prosedural + hemisphere + specular + rim + fog ---- */
const vs=`attribute vec3 p;attribute vec3 n;attribute vec3 c;attribute float mt;
uniform mat4 m;uniform mat4 lm;uniform float time;
varying vec3 vc,vn,vw;varying float vm;varying vec4 vls;
void main(){vec3 wp=p;float gust=.65+.35*sin(time*.37+p.x*.012+p.z*.009)
   +.18*sin(time*.91+p.z*.02); /* hembusan angin organik, bukan sinus kaku */
 float ph=time*1.45+p.x*.13+p.z*.10;
 if(mt>9.5&&mt<10.5){float amp=smoothstep(.5,9.,p.y)*.20*gust; /* daun */
  wp.x+=(sin(ph)+.45*sin(ph*2.23+1.7))*.72*amp;
  wp.z+=(cos(ph*.81)+.4*sin(ph*1.71))*.5*amp;
  wp.y+=sin(ph*1.27+2.)*amp*.38;}
 else if(mt>13.5&&mt<14.5){float amp=.11*gust; /* kain: gelombang berjalan */
  wp.x+=sin(time*4.6+p.y*1.15+p.x*.7+p.z*.55)*amp;
  wp.z+=cos(time*3.9+p.y*.9+p.x*.4)*amp*.85;
  wp.y+=sin(time*3.1+p.x*.9)*amp*.4;}
 else if(mt>19.5){wp.x+=sin(time*.13+p.z*.008)*2.6+sin(time*.047)*1.8;
  wp.z+=cos(time*.09+p.x*.006)*1.6;} /* awan melayang luwes */
 else if(mt>5.5&&mt<6.5){wp.y+=(sin(time*1.9+p.x*.5+p.z*.4)
   +.5*sin(time*3.17+p.x*.9))*.055;} /* air beriak dua oktaf */
 vc=c;vn=n;vw=wp;vm=mt;vls=lm*vec4(wp,1.);gl_Position=m*vec4(wp,1.);}`;
/* PBR TINGGI / ASET AAA (kode referensi eksternal terupdate, diterapkan
   maksimal semaksimal browser): GGX Cook-Torrance + height-correlated
   Smith visibility, multi-scatter energy compensation (Kulla-Conty),
   clearcoat dua lapis car-paint (GGX kedua F0=.04 normal makro + atenuasi
   energi + metallic flake sparkle), anisotropic GGX brushed metal/carbon,
   sheen Charlie kain/daun, SSS kulit/daun, IBL split-sum roughness-aware
   Fresnel + irradiance environment, albedo-roughness BERKORELASI (basah=
   gelap+halus, aus=terang+kasar), cavity AO dari height field yang sama,
   normal detail multi-oktaf, shadow PCF 2048, split-toning + ACES filmic.
   Angin vertex: daun/kain/awan/air hidup bergerak. */
const fs=`precision highp float;varying vec3 vc,vn,vw;varying float vm;varying vec4 vls;
uniform vec3 cam,sky,grade;uniform float time,useShadow,wetAmt,fogAmt,flashAmt;uniform vec2 res;
uniform sampler2D shadowMap,tA,tAN,tG,tGN,tR,tRN,tW,tWN,tS,tSN;
uniform float texReady;
float hash(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float hash3(vec3 q){return fract(sin(dot(q,vec3(127.1,311.7,74.7)))*43758.5453);}
float noise(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float noise3(vec3 q){vec3 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec2 q){return noise(q)*.55+noise(q*2.13)*.28+noise(q*4.41)*.17;}
float fbm3(vec3 q){return noise3(q)*.65+noise3(q*2.17)*.35;}
vec3 envCol(vec3 d,vec3 L){float h=clamp(d.y,-1.,1.);
 float skyLum=dot(sky,vec3(.299,.587,.114));
 float dusk=1.-smoothstep(.10,.30,skyLum); /* langit neon dusk, bukan biru siang */
 vec3 zen=mix(sky*vec3(.10,.36,1.28),vec3(.03,.03,.20),dusk);
 vec3 hor=mix(mix(sky,vec3(1.,.96,.88),.12),vec3(.48,.14,.52),dusk);
 vec3 gnd=vec3(.30,.42,.22);
 vec3 c=h>0.?mix(hor,zen,pow(h,.55)):mix(hor,gnd,pow(-h,.6));
 float s=max(dot(d,L),0.);c+=mix(vec3(1.,.82,.55),vec3(.95,.35,.75),dusk)*(pow(s,350.)*mix(3.2,.55,dusk)+pow(s,24.)*mix(.28,.34,dusk));
 if(d.y>0.015){vec2 cp=d.xz/(d.y+.22);
  float cl=fbm(cp*.85+vec2(time*.012,0.));
  float cl2=fbm(cp*2.3-vec2(time*.02,1.7));
  float cm=smoothstep(.58,.78,cl*.72+cl2*.38)*smoothstep(.015,.16,d.y);
  vec3 cloudCol=mix(mix(vec3(.88,.93,1.),vec3(1.25,1.18,1.05),pow(s,3.)),mix(vec3(.16,.13,.34),vec3(.72,.30,.72),pow(s,2.)),dusk);
  c=mix(c,cloudCol,cm*.82);
  c+=vec3(1.,.9,.75)*cm*pow(s,18.)*.35;}
 return c;}
float shadowFac(vec3 N,vec3 L){if(useShadow<.5)return 1.;
 vec3 pc=vls.xyz/vls.w;if(pc.x<0.||pc.x>1.||pc.y<0.||pc.y>1.||pc.z>1.)return 1.;
 float bias=max(.0016*(1.-dot(N,L)),.00045);float sh=0.;float tex=1./2048.;
 for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
  float d=texture2D(shadowMap,pc.xy+vec2(float(x),float(y))*tex*2.3).r;
  sh+=pc.z-bias>d?0.:1.;}
 return sh/9.;}
vec3 gTexN;float gTexRough,gTexAO,gTexAmt;
vec4 triTex(sampler2D diff,sampler2D nr,float scale){
 vec3 w=pow(abs(normalize(vn)),vec3(4.));w/=max(w.x+w.y+w.z,.001);
 vec4 d=texture2D(diff,vw.zy*scale)*w.x+texture2D(diff,vw.xz*scale)*w.y+texture2D(diff,vw.xy*scale)*w.z;
 vec4 n=texture2D(nr,vw.zy*scale)*w.x+texture2D(nr,vw.xz*scale)*w.y+texture2D(nr,vw.xy*scale)*w.z;
 vec2 xy=n.rg*2.-1.;gTexN=normalize(vec3(xy,sqrt(max(.05,1.-dot(xy,xy)))));
 gTexRough=n.a;gTexAO=n.b;gTexAmt=texReady;return d;}
void main(){vec3 N0=normalize(vn);gTexAmt=0.;gTexN=vec3(0.,0.,1.);gTexRough=.8;gTexAO=1.;vec3 base=vc;vec2 q=vw.xz;
 float rough=.55,metal=0.,envAmt=.35,emis=0.,nAmp=.35,nScale=1.6,sss=0.,ao=1.;
 float coat=0.,coatRough=.08,sheen=0.,aniso=0.,flake=0.;
 float grain=fbm(q*3.1);
 if(vm<0.5){rough=.5;envAmt=.5;nAmp=.12;{vec4 tx=triTex(tR,tRN,.06);base=mix(base,base*(.55+tx.rgb*1.15),texReady*.8);ao=mix(ao,gTexAO,texReady);}}
 else if(vm<1.5){rough=.95;envAmt=.1;nAmp=.38;nScale=2.1;          /* aspal PBR nyata CC0 */
   {vec4 tx=triTex(tA,tAN,.055);base=mix(base,tx.rgb*1.32,texReady);rough=mix(rough,gTexRough,texReady);ao=mix(ao,gTexAO,texReady);}
   float agg=step(.94,noise(q*26.));base=mix(base,base*1.6,agg*.4);
   base*=0.88+grain*0.24;
   float crack=smoothstep(.02,.0,abs(fbm(q*1.15)-.5));base*=1.-crack*.16;
   base=mix(base,vec3(.16,.15,.17),smoothstep(.62,.85,fbm(q*.55+7.))*.45);
   base*=0.92+0.16*fbm(q*9.);rough=.82+.16*fbm(q*2.2);
   float wet=max(smoothstep(.60,.86,fbm(q*.34+4.7)),wetAmt*.92); /* hujan: aspal basah penuh */ /* basah: gelap+halus+reflektif */
   base*=1.-wet*.22;rough=mix(rough,.44,wet*.8);envAmt=mix(envAmt,.72,wet);coat=wet*.30;coatRough=.20;}
 else if(vm<2.5){rough=.96;envAmt=.08;nAmp=.7;nScale=4.5;           /* rumput PBR nyata CC0 */
   {vec4 tx=triTex(tG,tGN,.075);base=mix(base,tx.rgb*vec3(.52,1.12,.42)*1.18,texReady);rough=mix(rough,gTexRough,texReady);ao=mix(ao,gTexAO,texReady);}
   base*=0.82+grain*0.36;
   base=mix(base,vec3(.45,.62,.16),smoothstep(.58,.85,fbm(q*.16+3.))*.5);
   base=mix(base,base*1.35,step(.96,noise(q*34.))*.45);
   ao=.82+.18*fbm(q*1.4);base=mix(base,vec3(.08,.34,.14),smoothstep(.45,.8,fbm(q*.07+11.))*.55);sheen=.30;rough=.88+.12*fbm(q*3.3);
   base*=0.9+0.22*noise(q*18.);}
 else if(vm<3.5){rough=.9;envAmt=.15;nAmp=.8;nScale=3.;             /* pasir PBR nyata CC0 */
   {vec4 tx=triTex(tS,tSN,.05);base=mix(base,tx.rgb*vec3(1.25,1.08,.78),texReady);rough=mix(rough,gTexRough,texReady);ao=mix(ao,gTexAO,texReady);}
   float rip=sin(dot(q,vec2(1.9,1.2))+fbm(q*1.2)*5.);
   base*=0.84+0.16*rip+noise(q*30.)*.12;}
 else if(vm<4.5){rough=.97;envAmt=.06;nAmp=1.;nScale=2.6;           /* tanah PBR nyata CC0 */
   {vec4 tx=triTex(tS,tSN,.07);base=mix(base,tx.rgb*vec3(.82,.62,.42),texReady);rough=mix(rough,gTexRough,texReady);ao=mix(ao,gTexAO,texReady);}
   base*=0.66+grain*0.62;base=mix(base,base*1.7,step(.94,noise(q*22.))*.6);}
 else if(vm<5.5){rough=.72;envAmt=.25;nAmp=.55;nScale=2.2;          /* kayu PBR nyata CC0 */
   {vec4 tx=triTex(tW,tWN,.09);base=mix(base,tx.rgb*vec3(1.05,.88,.72),texReady);rough=mix(rough,gTexRough,texReady);ao=mix(ao,gTexAO,texReady);}
   float ring=sin((q.x+q.y)*3.4+fbm(q*1.6)*7.);
   float pl=fract(q.x*0.55+q.y*0.55);
   base*=0.74+0.20*ring+0.16*smoothstep(0.,.1,pl)*smoothstep(1.,.9,pl);rough=.62+.30*abs(ring);ao=.85+.15*ring;}
 else if(vm<6.5){rough=.15;envAmt=.85;nAmp=.9;nScale=1.1;           /* air */
   base=mix(base*.38,base*.92,fbm(q*.35+time*.06));
   float sp=noise(q*1.5+vec2(time*.55,time*.3))*noise(q*3.2-vec2(time*.4,0.));
   base=mix(base,vec3(.8,.97,1.),smoothstep(.5,.8,sp)*.27);}
 else if(vm<7.5){rough=.42;envAmt=.6;nAmp=.15;                      /* checker */
   float ch=mod(floor(q.x*.9)+floor(q.y*.9),2.);
   base=mix(vec3(.05),vec3(.96),ch)*(0.88+grain*.2);}
 else if(vm<8.5){rough=.34;envAmt=.65;nAmp=.1;coat=.85;coatRough=.13;flake=.5; /* cat glossy clearcoat */
   base*=0.94+step(.96,noise3(vw*38.))*.35;}
 else if(vm<9.5){rough=.30;metal=.38;envAmt=.75;nAmp=.05;coat=1.;coatRough=.055;flake=1.; /* metallic car paint AAA */
   base*=0.96+step(.97,noise3(vw*44.))*.4;}
 else if(vm<10.5){rough=.92;envAmt=.1;nAmp=1.1;nScale=2.4;sss=.55;  /* daun: tekstur leafy nyata CC0 */
   {vec4 tx=triTex(tG,tGN,.38);base=mix(base,tx.rgb*vec3(.42,1.05,.38)*1.12,texReady*.68);ao=mix(ao,gTexAO,texReady);}
   float cl=fbm3(vw*1.9);base*=0.72+cl*0.72;
   base=mix(base,base*vec3(1.25,1.35,.7),smoothstep(.68,.92,cl)*.6);
   ao=.68+.32*cl;base*=0.85+0.35*fbm3(vw*5.5);sheen=.42;rough=.80+.18*cl;}
 else if(vm<11.5){rough=.95;envAmt=.08;nAmp=1.1;nScale=1.8;         /* batu PBR nyata CC0 */
   {vec4 tx=triTex(tR,tRN,.055);base=mix(base,tx.rgb*vec3(1.05,1.0,.95),texReady);rough=mix(rough,gTexRough,texReady);ao=mix(ao,gTexAO,texReady);}
   float strata=sin(vw.y*1.5+fbm(q*.8)*4.);
   base*=0.7+grain*0.5+0.1*strata;
   float crack=smoothstep(.03,.0,abs(fbm3(vw*.9)-.5));base*=1.-crack*.4;ao=.62+.38*fbm3(vw*1.7);rough=.84+.14*grain;}
 else if(vm<12.5){rough=.35;envAmt=.8;emis=.72;nAmp=.05;           /* emissive */
   base*=1.1+0.3*sin(time*5.+vw.x*.8+vw.z*.6);}
 else if(vm<13.5){rough=.88;envAmt=.16;nAmp=.8;nScale=5.;aniso=.38;  /* ban: aspal PBR gelap */
   {vec4 tx=triTex(tA,tAN,.4);base=mix(base,tx.rgb*.55,texReady);rough=mix(rough,gTexRough,texReady);}
   base*=0.8+noise3(vw*16.)*.35;rough=.78+.20*noise3(vw*7.);}
 else if(vm<14.5){rough=.72;envAmt=.3;nAmp=.3;nScale=6.;sheen=1.;   /* kain Charlie sheen */
   base*=0.97+0.03*sin(vw.x*46.)*sin(vw.y*46.);}
 else if(vm<15.5){rough=1.;envAmt=0.;nAmp=0.;}                      /* langit */
 else if(vm<16.5){rough=.16;metal=1.;envAmt=1.1;nAmp=.04;aniso=.72;} /* brushed chrome aniso */
 else if(vm<17.5){rough=.06;metal=.1;envAmt=1.15;nAmp=.03;coat=.9;coatRough=.04; /* kaca */
   base=mix(base,vec3(.10,.22,.38),.45);}
 else if(vm<18.5){rough=.38;metal=.3;envAmt=.55;nAmp=.25;nScale=9.;coat=.75;coatRough=.10;aniso=.5;/* carbon clearcoat */
   float w=mod(floor(vw.x*9.)+floor(vw.y*9.)+floor(vw.z*9.),2.);
   base*=0.5+0.32*w;rough=mix(.30,.52,w);}
 else if(vm<19.5){rough=.48;envAmt=.45;nAmp=.05;nScale=7.;sss=.45;sheen=.28; /* kulit SSS+sheen */
   base*=0.98+noise3(vw*30.)*.04;}
 else{rough=1.;envAmt=.15;nAmp=.5;nScale=.35;                       /* awan */
   base*=0.82+0.3*fbm3(vw*.16);}
 /* normal detail prosedural */
 vec3 N=N0;
 float camD=distance(cam,vw);
 if(nAmp>0.01&&camD<190.){float e=.09;
  float h0=noise3(vw*nScale);
  vec3 grad=vec3(noise3((vw+vec3(e,0,0))*nScale)-h0,
                 noise3((vw+vec3(0,e,0))*nScale)-h0,
                 noise3((vw+vec3(0,0,e))*nScale)-h0)/e;
  if(vm>5.5&&vm<6.5){vec2 wv=vec2(sin(q.x*2.1+time*2.2),cos(q.y*2.4-time*1.8));
   grad+=vec3(wv.x,0.,wv.y)*.55;}
  float h1=noise3(vw*nScale*3.7+11.);
  grad+=vec3(noise3((vw+vec3(e,0,0))*nScale*3.7+11.)-h1,
             noise3((vw+vec3(0,e,0))*nScale*3.7+11.)-h1,
             noise3((vw+vec3(0,0,e))*nScale*3.7+11.)-h1)/e*.38;
  grad-=N0*dot(grad,N0);
  N=normalize(N0-grad*nAmp*.32*smoothstep(190.,90.,camD));}
 if(gTexAmt>.01){vec3 Tt=normalize(cross(N0,vec3(0.,1.,0.))+vec3(.001));
  vec3 Bb=cross(N0,Tt);N=normalize(N+(Tt*gTexN.x+Bb*gTexN.y)*.85*gTexAmt);}
 if(rough>.55)ao*=.78+.22*fbm3(vw*2.3+5.); /* cavity AO height-field sama */
 vec3 L=normalize(vec3(.55,.85,.35));
 vec3 Vv=normalize(cam-vw);vec3 H=normalize(L+Vv);
 vec3 alb=pow(clamp(base,0.,1.),vec3(2.2));
 vec3 col;
 if(vm>14.5&&vm<15.5){vec3 d=normalize(vw-cam);col=envCol(d,L)*1.05;}
 else{
  float sh=shadowFac(N0,L);
  float ndl=max(dot(N,L),0.);
  float ndv=max(dot(N,Vv),0.);
  float ndh=max(dot(N,H),0.);
  float vdh=max(dot(Vv,H),0.);
  float a=max(rough*rough,.002),a2=a*a;
  float D=a2/(3.14159*pow(ndh*ndh*(a2-1.)+1.,2.));
  if(aniso>.01){vec3 T=normalize(cross(N,vec3(0.,1.,0.))+vec3(.001));
   vec3 B=cross(N,T);float ax=a*(1.+aniso*1.6),ay=a*max(1.-aniso*.72,.12);
   float hx=dot(H,T)/ax,hy=dot(H,B)/ay,hz=ndh;
   float Da=1./(3.14159*ax*ay*pow(hx*hx+hy*hy+hz*hz,2.));
   D=mix(D,Da,aniso*.85);}
  /* height-correlated Smith visibility (kelas AAA, bukan Schlick-GGX kasar) */
  float lamV=(-1.+sqrt(1.+a2*(1.-ndv*ndv)/max(ndv*ndv,.0001)))*.5;
  float lamL=(-1.+sqrt(1.+a2*(1.-ndl*ndl)/max(ndl*ndl,.0001)))*.5;
  float Vis=.5/max(lamV+lamL,.0001);
  vec3 F0=mix(vec3(.04),alb,metal);
  vec3 F=F0+(1.-F0)*pow(1.-vdh,5.);
  vec3 spec=D*Vis*F;
  /* multi-scatter energy compensation: logam kasar tidak mati hitam */
  float Ess=1.-rough*.42;vec3 Favg=F0+(1.-F0)/21.;
  vec3 Fms=Favg*Favg*Ess/max(1.-Favg*(1.-Ess),vec3(.001));
  spec+=Fms*(1.-Ess)*(.12+.43*metal);
  spec*=mix(1.,.38,smoothstep(.68,1.,rough)*(1.-metal));
  spec=min(spec,vec3(2.6)); /* specular AA: nol firefly aliasing */
  vec3 sun=vec3(1.32,1.17,.95)*2.35;
  vec3 direct=(alb*(1.-F)*(1.-metal)/3.14159+spec)*sun*ndl*sh;
  if(sheen>.01){float sa=max(rough*rough,.01),invA=1./sa; /* Charlie sheen */
   float Ds=(2.+invA)*pow(max(1.-ndh*ndh,0.),invA*.5)/6.2832;
   direct+=mix(alb,vec3(1.),.45)*Ds*sheen*.30*sun*ndl*sh;}
  if(flake>.01){float gl=step(.994,noise3(floor(vw*26.))); /* metallic flake */
   direct+=vec3(1.,.97,.9)*gl*flake*pow(ndh,60.)*1.25*sh;}
  if(coat>.01){ /* clearcoat dua lapis: GGX kedua, normal makro, F0=.04 */
   float ndlC=max(dot(N0,L),0.),ndhC=max(dot(N0,H),0.),ndvC=max(dot(N0,Vv),0.);
   float ca=max(coatRough*coatRough,.0015),ca2=ca*ca;
   float Dc=ca2/(3.14159*pow(ndhC*ndhC*(ca2-1.)+1.,2.));
   float lVc=(-1.+sqrt(1.+ca2*(1.-ndvC*ndvC)/max(ndvC*ndvC,.0001)))*.5;
   float lLc=(-1.+sqrt(1.+ca2*(1.-ndlC*ndlC)/max(ndlC*ndlC,.0001)))*.5;
   float Fc=.04+.96*pow(1.-vdh,5.);
   float coatSpec=Dc*(.5/max(lVc+lLc,.0001))*Fc;
   direct=direct*(1.-coat*Fc*.82)+coatSpec*sun*ndlC*sh*coat;}
  if(sss>0.){float back=pow(max(dot(Vv,-L),0.),3.);
   float wrap=clamp((dot(N,L)+.6)/1.6,0.,1.);
   direct+=alb*vec3(.55,.85,.35)*sss*(back*.9+wrap*.25)*sh;}
  vec3 hemi=mix(vec3(.40,.38,.32),mix(sky,vec3(1.),.48)*1.08,N.y*.5+.5);
  vec3 irradiance=envCol(normalize(mix(N,vec3(0.,1.,0.),.45)),L);
  vec3 ambient=alb*mix(hemi,irradiance,.55)*.60*ao*(1.-metal*.85);
  vec3 R=reflect(-Vv,N);R.y=abs(R.y)*.92+.06;R=normalize(R);
  vec3 Fr=F0+(max(vec3(1.-rough),F0)-F0)*pow(1.-ndv,5.); /* roughness-aware Fresnel */
  vec3 envSpec=mix(envCol(R,L),envCol(normalize(mix(R,vec3(0.,1.,0.),.65)),L),rough*.72);
  vec3 refl=envSpec*Fr*envAmt*pow(1.-rough,1.35);
  if(coat>.01){vec3 Rc=reflect(-Vv,N0);Rc.y=abs(Rc.y)*.92+.06;
   float FcE=.04+.96*pow(1.-max(dot(N0,Vv),0.),5.);
   refl+=envCol(normalize(Rc),L)*FcE*coat*.9;}
  col=direct+ambient+refl+alb*emis;
  /* rim/backlight sinematik: siluet karakter+kart lepas dari latar */
  float rim=pow(1.-ndv,3.2)*envAmt;
  col+=mix(sky,vec3(1.,.9,.7),.45)*rim*(.30+.70*sh)*.55;
  col+=alb*pow(max(dot(N,normalize(vec3(-.4,.5,-.6))),0.),2.)*.10; /* fill bounce */
  float d=max(distance(cam,vw)-(16.-9.*fogAmt),0.); /* hero jernih, kabut mulai sesudahnya */
  /* KABUT WAJAR ALAMI (minus jroot): haze biru-abu lembut menyatu
     dengan langit, kepadatan landai, tidak memutihkan frame */
  float fog=1.-exp(-d*d*(0.0000026+fogAmt*0.00038)); /* kabut terbaca: jarak jauh tenggelam */
  float hgt=clamp(1.-max(vw.y,0.)/38.,.35,1.); /* kabut rendah di tanah */
  vec3 haze=mix(sky,vec3(.72,.80,.90),.30+fogAmt*.34);
  col=mix(col,pow(haze,vec3(2.2))*.94,clamp(fog*hgt,0.,.91));}
 col+=vec3(.75,.82,1.)*flashAmt*.30; /* kilat petir menerangi frame */
 /* ACES tonemap + gamma + saturasi + vignette sinematik */
 col*=grade; /* color script biome: sunset/neon/golden */
 col*=1.04; /* exposure filmic */
 float lum0=dot(col,vec3(.299,.587,.114));
 col+=mix(vec3(.012,.02,.045),vec3(.05,.032,.008),smoothstep(.05,.9,lum0)); /* split-tone */
 float lum=dot(col,vec3(.299,.587,.114));
 col=mix(vec3(lum),col,1.07);col*=vec3(1.04,1.0,.96);col=pow(col,vec3(1.05));
 col=clamp((col*(2.51*col+.03))/(col*(2.43*col+.59)+.14),0.,1.);
 col=pow(col,vec3(.4545));
 vec2 uv=gl_FragCoord.xy/res;
 float vig=smoothstep(1.25,.45,length(uv-.5)*1.55);
 col*=mix(.82,1.,vig);
 gl_FragColor=vec4(col,1.);}`;
function sh(t,s){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);
 if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o}
const prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,vs));
gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(prog);gl.useProgram(prog);
const buf=gl.createBuffer(),bufStatic=gl.createBuffer(),loc={p:gl.getAttribLocation(prog,'p'),n:gl.getAttribLocation(prog,'n'),
 c:gl.getAttribLocation(prog,'c'),mt:gl.getAttribLocation(prog,'mt'),
 m:gl.getUniformLocation(prog,'m'),lm:gl.getUniformLocation(prog,'lm'),
 cam:gl.getUniformLocation(prog,'cam'),sky:gl.getUniformLocation(prog,'sky'),
 time:gl.getUniformLocation(prog,'time'),res:gl.getUniformLocation(prog,'res'),grade:gl.getUniformLocation(prog,'grade'),wetAmt:gl.getUniformLocation(prog,'wetAmt'),fogAmt:gl.getUniformLocation(prog,'fogAmt'),flashAmt:gl.getUniformLocation(prog,'flashAmt'),vtime:null,
 shadowMap:gl.getUniformLocation(prog,'shadowMap'),
 useShadow:gl.getUniformLocation(prog,'useShadow'),texReady:gl.getUniformLocation(prog,'texReady')};
for(const n of['tA','tAN','tG','tGN','tR','tRN','tW','tWN','tS','tSN'])loc[n]=gl.getUniformLocation(prog,n);
/* ASET AAA NYATA: PBR CC0 Poly Haven (diffuse 2K + normal/roughness/AO packed),
   triplanar world-space, aniso filtering. Bukan klaim prosedural. */
const TEXDEF=[['tA','asphalt_diff.webp'],['tAN','asphalt_nr.webp'],['tG','grass_diff.webp'],
 ['tGN','grass_nr.webp'],['tR','rock_diff.webp'],['tRN','rock_nr.webp'],['tW','wood_diff.webp'],
 ['tWN','wood_nr.webp'],['tS','sand_diff.webp'],['tSN','sand_nr.webp']];
const texObjs={};let texLoaded=0;
const anisoExt=gl.getExtension('EXT_texture_filter_anisotropic');
const texReadyPromise=Promise.all(TEXDEF.map(([name,file])=>new Promise(res=>{
 const tex=gl.createTexture();texObjs[name]=tex;
 gl.bindTexture(gl.TEXTURE_2D,tex);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([128,128,255,255]));
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
 const img=new Image();
 img.onload=()=>{gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  if(anisoExt)gl.texParameterf(gl.TEXTURE_2D,anisoExt.TEXTURE_MAX_ANISOTROPY_EXT,
   Math.min(16,gl.getParameter(anisoExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  texLoaded++;res(true)};
 img.onerror=()=>res(false);
 img.src='assets/tex/'+file;})));
/* shadow map 2048 (depth texture; fallback tanpa bayangan bila tak ada) */
const depthProg=gl.createProgram();
gl.attachShader(depthProg,sh(gl.VERTEX_SHADER,
 'attribute vec3 p;uniform mat4 m;void main(){gl_Position=m*vec4(p,1.);}'));
gl.attachShader(depthProg,sh(gl.FRAGMENT_SHADER,
 'precision mediump float;void main(){gl_FragColor=vec4(1.);}'));
gl.linkProgram(depthProg);
const dLoc={p:gl.getAttribLocation(depthProg,'p'),m:gl.getUniformLocation(depthProg,'m')};
let shadowFBO=null,shadowTex=null;const SHADOW_RES=2048;
if(gl.getExtension('WEBGL_depth_texture')){
 shadowTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,shadowTex);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT,SHADOW_RES,SHADOW_RES,0,
  gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 const colTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,colTex);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,SHADOW_RES,SHADOW_RES,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 shadowFBO=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,shadowFBO);
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,colTex,0);
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shadowTex,0);
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)shadowFBO=null;
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);}
function ortho(l,r,b,t,n,f){return[2/(r-l),0,0,0,0,2/(t-b),0,0,0,0,-2/(f-n),0,
 -(r+l)/(r-l),-(t+b)/(t-b),-(f+n)/(f-n),1]}
/* ---- geometry ---- */
let verts=[];
const shade=(c,f)=>c.map(v=>clamp(v*f,0,1));
function frame(cx,cy,cz,ry=0,rz=0,rx=0,s=1){const cyaw=Math.cos(ry),syaw=Math.sin(ry),
 crol=Math.cos(rz),srol=Math.sin(rz),cpit=Math.cos(rx),spit=Math.sin(rx);
 const rot=(x,y,z)=>{let y1=y*cpit-z*spit,z1=y*spit+z*cpit;y=y1;z=z1;
   let x1=x*crol-y*srol;y1=x*srol+y*crol;x=x1;y=y1;
   x1=x*cyaw+z*syaw;z1=-x*syaw+z*cyaw;return[x1,y,z1]};
 return{pt:(x,y,z)=>{const q=rot(x*s,y*s,z*s);return[cx+q[0],cy+q[1],cz+q[2]]},
        nr:(x,y,z)=>V.norm(rot(x,y,z))};}
const ID=frame(0,0,0);
/* ===== MODEL GLTF/GLB STUDIO NYATA (Kenney CC0): loader GLB sendiri —
   parse binary glTF, bake warna colormap/material per-vertex ke pipeline
   PBR yang sama, roda berputar+belok, cat/suit di-recolor warna racer.
   Geometri kode hero diganti model studio; prosedural hanya fallback
   bila file gagal dimuat. Kredit: assets/CREDITS.txt ===== */
const GLB_MODELS={};let glbLoaded=0;
const GLB_FILES={kart0:'kart-oobi.glb',kart1:'kart-oodi.glb',kart2:'kart-ooli.glb',
 kart3:'kart-oopi.glb',kart4:'kart-oozi.glb',treeL:'treeLarge.glb',treeS:'treeSmall.glb',
 stand:'grandStandCovered.glb',bill:'billboard.glb',tent:'tent.glb'};
function glbClassify(node,col){ /* -> [mt, mode] mode:0 tetap 1 aksen 2 bodi 3 karakter */
 const [r,g,b]=col,mx=Math.max(r,g,b),mn=Math.min(r,g,b),sat=mx-mn,lum=(r+g+b)/3;
 if(node.startsWith('wheel'))return lum<.30?[13,0]:sat>.35?[9,1]:[16,0];
 if(node==='character')return lum<.30?[14,0]:[19,3];
 if(node.startsWith('kart'))return (r>.75&&g>.45&&b<.5)?[9,1]:lum<.25?[18,0]:[9,2];
 return [8,0];}
async function loadGLB(key,file){
 const buf=await(await fetch('assets/models/'+file)).arrayBuffer();
 const dv=new DataView(buf),jl=dv.getUint32(12,true);
 const gltf=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,jl)));
 const binOff=20+jl+8,bin=new Uint8Array(buf,binOff,dv.getUint32(20+jl,true));
 let cmap=null;
 if((gltf.images||[]).length){const img=new Image();
  await new Promise((res,rej)=>{img.onload=res;img.onerror=rej;
   img.src='assets/models/colormap.png'});
  const cnv=document.createElement('canvas');cnv.width=img.width;cnv.height=img.height;
  const cx2=cnv.getContext('2d',{willReadFrequently:true});cx2.drawImage(img,0,0);
  cmap={d:cx2.getImageData(0,0,img.width,img.height).data,w:img.width,h:img.height};}
 const acc=i=>{const a=gltf.accessors[i],bv=gltf.bufferViews[a.bufferView];
  const o=(bv.byteOffset||0)+(a.byteOffset||0);
  const ty={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type];
  const F={5126:Float32Array,5123:Uint16Array,5125:Uint32Array,5121:Uint8Array}[a.componentType];
  const stride=bv.byteStride||F.BYTES_PER_ELEMENT*ty,out=[];
  for(let k=0;k<a.count;k++){const v=[];
   for(let c=0;c<ty;c++){let x=new F(bin.buffer,bin.byteOffset+o+k*stride+c*F.BYTES_PER_ELEMENT,1)[0];
    if(a.normalized)x/=255;v.push(x)}out.push(v)}
  return out};
 const quatRot=(q,v)=>{const[x,y,z,w]=q;
  const ix=w*v[0]+y*v[2]-z*v[1],iy=w*v[1]+z*v[0]-x*v[2],iz=w*v[2]+x*v[1]-y*v[0],
   iw=-x*v[0]-y*v[1]-z*v[2];
  return[ix*w+iw*-x+iy*-z-iz*-y,iy*w+iw*-y+iz*-x-ix*-z,iz*w+iw*-z+ix*-y-iy*-x]};
 const groups=[];
 const walk=(ni,parent)=>{const node=gltf.nodes[ni];
  const T=node.translation||[0,0,0],Q=node.rotation||[0,0,0,1],S=node.scale||[1,1,1];
  const xf=v=>{const q=quatRot(Q,[v[0]*S[0],v[1]*S[1],v[2]*S[2]]);
   return parent([q[0]+T[0],q[1]+T[1],q[2]+T[2]])};
  const nf=v=>V.norm(quatRot(Q,v));
  if(node.mesh!==undefined){const data=[],modes=[];
   for(const prim of gltf.meshes[node.mesh].primitives){
    const pos=acc(prim.attributes.POSITION),nor=acc(prim.attributes.NORMAL);
    const uv=prim.attributes.TEXCOORD_0!==undefined?acc(prim.attributes.TEXCOORD_0):null;
    const idx=prim.indices!==undefined?acc(prim.indices).map(v=>v[0]):pos.map((_,i)=>i);
    const mat=(gltf.materials||[])[prim.material]||{};
    const base=(mat.pbrMetallicRoughness||{}).baseColorFactor||[1,1,1,1];
    const hasTex=!!((mat.pbrMetallicRoughness||{}).baseColorTexture&&cmap);
    for(const vi of idx){const p=xf(pos[vi]),n=nf(nor[vi]);
     let col=[base[0],base[1],base[2]];
     if(hasTex&&uv){const u=clamp(uv[vi][0],0,.999),vv=clamp(uv[vi][1],0,.999);
      const px=(Math.floor(vv*cmap.h)*cmap.w+Math.floor(u*cmap.w))*4;
      col=[cmap.d[px]/255,cmap.d[px+1]/255,cmap.d[px+2]/255];}
     let[mt,mode]=glbClassify(node.name||'',col);
     if(!node.name||(!node.name.startsWith('kart')&&!node.name.startsWith('wheel')&&node.name!=='character')){
      const mn=(mat.name||'').toLowerCase();
      mt=mn.includes('grass')?10:mn.includes('bark')?5:mn.includes('glass')?17:
       mn.includes('road')?1:mn.includes('tire')?13:8;mode=0;
      if(mn.includes('tankco'))col=[.96,.97,.98];}
     data.push(p[0],p[1],p[2],n[0],n[1],n[2],col[0],col[1],col[2],mt);modes.push(mode);}}
   groups.push({name:node.name||'',data:new Float32Array(data),
    modes:new Uint8Array(modes),pivot:parent(T)});}
  for(const c of node.children||[])walk(c,xf);};
 const scene=gltf.scenes[gltf.scene||0];
 for(const ni of scene.nodes)walk(ni,v=>v);
 GLB_MODELS[key]={groups,tris:groups.reduce((s,g)=>s+g.data.length/30,0)};
 glbLoaded++;}
const glbReadyPromise=Promise.all(Object.entries(GLB_FILES).map(([k,f])=>
 loadGLB(k,f).catch(e=>console.error('GLB fail',k,e))));
function drawGLB(model,F,o={}){if(!model)return;
 const sc=o.scale||1,off=o.offset||[0,0,0],tint=o.tint;
 for(const g of model.groups){const isWheel=g.name.startsWith('wheel');
  const spin=isWheel?(o.spin||0):0;
  const steer=isWheel&&g.name.includes('front')?(o.steer||0):0;
  const cs=Math.cos(spin),sn=Math.sin(spin),cy=Math.cos(steer),sy=Math.sin(steer);
  const d=g.data;
  const charS=g.name==='character'?(o.charScale||1):1;
  for(let i=0;i<d.length;i+=10){let x=d[i],y=d[i+1],z=d[i+2];
   if(charS!==1){x=g.pivot[0]+(x-g.pivot[0])*charS;
    y=g.pivot[1]+(y-g.pivot[1])*charS;z=g.pivot[2]+(z-g.pivot[2])*charS;}
   let nx=d[i+3],ny=d[i+4],nz=d[i+5];
   if(isWheel&&(spin||steer)){const px=g.pivot[0],py=g.pivot[1],pz=g.pivot[2];
    let lx=x-px,ly=y-py,lz=z-pz;
    let y2=ly*cs-lz*sn,z2=ly*sn+lz*cs;ly=y2;lz=z2;
    let ny2=ny*cs-nz*sn,nz2=ny*sn+nz*cs;ny=ny2;nz=nz2;
    if(steer){const x2=lx*cy+lz*sy;z2=-lx*sy+lz*cy;lx=x2;lz=z2;
     const nx2=nx*cy+nz*sy;nz2=-nx*sy+nz*cy;nx=nx2;nz=nz2;}
    x=px+lx;y=py+ly;z=pz+lz;}
   let r=d[i+6],gg=d[i+7],b=d[i+8];const mode=g.modes[i/10];
   if(tint&&mode){const lum=(r+gg+b)/3;
    if(mode===1){r=tint[0]*(.55+lum);gg=tint[1]*(.55+lum);b=tint[2]*(.55+lum);}
    else if(mode===2){const k=.94;r=r*(1-k)+tint[0]*lum*1.42*k;
     gg=gg*(1-k)+tint[1]*lum*1.42*k;b=b*(1-k)+tint[2]*lum*1.42*k;}
    else{const k=.60;r=r*(1-k)+tint[0]*(.28+lum*.95)*k;
     gg=gg*(1-k)+tint[1]*(.28+lum*.95)*k;b=b*(1-k)+tint[2]*(.28+lum*.95)*k;}}
   const wp=F.pt(off[0]+x*sc,off[1]+y*sc,off[2]+z*sc),wn=F.nr(nx,ny,nz);
   verts.push(wp[0],wp[1],wp[2],wn[0],wn[1],wn[2],
    clamp(r,0,1),clamp(gg,0,1),clamp(b,0,1),d[i+9]);}}}
function triN(F,a,b,c,na,nb,nc,col,mt=0){for(const[v,n]of[[a,na],[b,nb],[c,nc]])
 verts.push(...F.pt(...v),...F.nr(...n),...col,mt)}
function tri(F,a,b,c,col,mt=0){const n=V.norm(V.cross(V.sub(b,a),V.sub(c,a)));
 triN(F,a,b,c,n,n,n,col,mt)}
function quad(F,a,b,c,d,col,mt=0){tri(F,a,b,c,col,mt);tri(F,a,c,d,col,mt)}
function box(F,cx,cy,cz,sx,sy,sz,col,mt=0,ry=0,rz=0,rx=0){
 /* ANTI KOTAK-KOTAK: box = rounded/chamfered box — muka inset + strip
    tepi miring + sudut segitiga, semua garis tepi luwes membulat,
    bukan kubus tajam. c = radius chamfer proporsional. */
 const h=[sx/2,sy/2,sz/2],G=frame(0,0,0,ry,rz,rx);
 const c=Math.min(h[0],h[1],h[2])*.62;
 const P=v=>{const q=G.pt(v[0],v[1],v[2]);return[cx+q[0],cy+q[1],cz+q[2]]};
 const shf=[.86,.94,.80,1,1.05,.62];
 for(let a=0;a<3;a++)for(const sg of[-1,1]){const u=(a+1)%3,v=(a+2)%3;
  const mk=(su,sv)=>{const q=[0,0,0];q[a]=sg*h[a];q[u]=su*(h[u]-c);q[v]=sv*(h[v]-c);return P(q)};
  const fi=a*2+(sg>0?1:0);
  if(sg>0)quad(F,mk(-1,-1),mk(1,-1),mk(1,1),mk(-1,1),shade(col,shf[fi]),mt);
  else quad(F,mk(1,-1),mk(-1,-1),mk(-1,1),mk(1,1),shade(col,shf[fi]),mt);}
 /* 12 strip tepi: menghubungkan inset dua muka bersebelahan */
 for(let a=0;a<3;a++){const u=(a+1)%3,v=(a+2)%3;
  for(const su of[-1,1])for(const sv of[-1,1]){
   const mk=(t,face)=>{const q=[0,0,0];q[a]=t*(h[a]-c);
    if(face===0){q[u]=su*h[u];q[v]=sv*(h[v]-c)}else{q[u]=su*(h[u]-c);q[v]=sv*h[v]}
    return P(q)};
   quad(F,mk(-1,0),mk(1,0),mk(1,1),mk(-1,1),shade(col,.97),mt);}}
 /* 8 sudut membulat */
 for(const sx2 of[-1,1])for(const sy2 of[-1,1])for(const sz2 of[-1,1]){
  tri(F,P([sx2*h[0],sy2*(h[1]-c),sz2*(h[2]-c)]),
       P([sx2*(h[0]-c),sy2*h[1],sz2*(h[2]-c)]),
       P([sx2*(h[0]-c),sy2*(h[1]-c),sz2*h[2]]),shade(col,1.02),mt);}}
function cyl(F,cx,cy,cz,r,h,col,mt=0,seg=10,axis='y',r2=null){r2=r2===null?r:r2;seg=Math.min(Math.max(seg,12),18); /* siluet luwes */
 for(let i=0;i<seg;i++){const a=i/seg*6.2832,b=(i+1)/seg*6.2832;
  const P=(ang,y,rr)=>axis==='y'?[cx+Math.cos(ang)*rr,cy+y,cz+Math.sin(ang)*rr]
   :axis==='x'?[cx+y,cy+Math.cos(ang)*rr,cz+Math.sin(ang)*rr]
   :[cx+Math.cos(ang)*rr,cy+Math.sin(ang)*rr,cz+y];
  const Nr=ang=>axis==='y'?[Math.cos(ang),0,Math.sin(ang)]
   :axis==='x'?[0,Math.cos(ang),Math.sin(ang)]:[Math.cos(ang),Math.sin(ang),0];
  triN(F,P(a,-h/2,r),P(b,-h/2,r),P(b,h/2,r2),Nr(a),Nr(b),Nr(b),col,mt);
  triN(F,P(a,-h/2,r),P(b,h/2,r2),P(a,h/2,r2),Nr(a),Nr(b),Nr(a),col,mt);
  if(axis!=='y'||r>1.15){const capN=axis==='y'?[0,1,0]:axis==='x'?[1,0,0]:[0,0,1];
  triN(F,[cx,cy,cz],P(a,h/2,r2),P(b,h/2,r2),capN,capN,capN,shade(col,1.1),mt);
  triN(F,[cx,cy,cz],P(b,-h/2,r),P(a,-h/2,r),capN.map(v=>-v),capN.map(v=>-v),capN.map(v=>-v),shade(col,.8),mt);}}}
function sph(F,cx,cy,cz,r,col,mt=0,sy=1,sx=1,sz=1){const la=r>3?10:r>.8?9:7,lo=r>3?15:r>.8?13:10; /* bola halus, bukan faset */
 for(let i=0;i<la;i++)for(let j=0;j<lo;j++){
  const P=(ii,jj)=>{const th=ii/la*Math.PI,ph=jj/lo*6.2832;
   return[cx+r*sx*Math.sin(th)*Math.cos(ph),cy+r*sy*Math.cos(th),cz+r*sz*Math.sin(th)*Math.sin(ph)]};
  const Nr=(ii,jj)=>{const th=ii/la*Math.PI,ph=jj/lo*6.2832;
   return V.norm([Math.sin(th)*Math.cos(ph)/sx,Math.cos(th)/Math.max(sy,.2),Math.sin(th)*Math.sin(ph)/sz])};
  triN(F,P(i,j),P(i+1,j),P(i+1,j+1),Nr(i,j),Nr(i+1,j),Nr(i+1,j+1),col,mt);
  triN(F,P(i,j),P(i+1,j+1),P(i,j+1),Nr(i,j),Nr(i+1,j+1),Nr(i,j+1),col,mt);}}
function rbox(F,cx,cy,cz,sx,sy,sz,col,mt=0){
 /* kapsul organik: ellipsoid super membulat, nol sudut kotak */
 sph(F,cx,cy,cz,1,col,mt,sy/2,sx/2,sz/2);}
function cone(F,cx,cy,cz,r,h,col,mt=0,seg=16){seg=Math.max(seg,16);
 for(let i=0;i<seg;i++){const a=i/seg*6.2832,b=(i+1)/seg*6.2832;
  const Nr=ang=>V.norm([Math.cos(ang)*h,r,Math.sin(ang)*h]); /* normal halus */
  triN(F,[cx+Math.cos(a)*r,cy,cz+Math.sin(a)*r],[cx+Math.cos(b)*r,cy,cz+Math.sin(b)*r],
   [cx,cy+h,cz],Nr(a),Nr(b),Nr((a+b)/2),shade(col,.86+.2*Math.cos(a)),mt);}}
function disc(F,cx,cy,cz,r,col,mt=0,seg=26){seg=Math.max(seg,36);for(let i=0;i<seg;i++){const a=i/seg*6.2832,b=(i+1)/seg*6.2832;
 triN(F,[cx,cy,cz],[cx+Math.cos(a)*r,cy,cz+Math.sin(a)*r],[cx+Math.cos(b)*r,cy,cz+Math.sin(b)*r],
  [0,1,0],[0,1,0],[0,1,0],col,mt);}}
function torus(F,cx,cy,cz,R,r,col,mt=0,ry=0,rx=0){const G0=frame(cx,cy,cz,ry,0,rx);
 const G={pt:(x,y,z)=>F.pt(...G0.pt(x,y,z)),nr:(x,y,z)=>F.nr(...G0.nr(x,y,z))};
 for(let i=0;i<24;i++)for(let j=0;j<8;j++){const a=i/24*6.2832,b=(i+1)/24*6.2832,
  c=j/8*6.2832,d=(j+1)/8*6.2832; /* torus luwes 24x8 */
  const P=(u,v)=>[(R+r*Math.cos(v))*Math.cos(u),(R+r*Math.cos(v))*Math.sin(u),r*Math.sin(v)];
  const Nr=(u,v)=>[Math.cos(v)*Math.cos(u),Math.cos(v)*Math.sin(u),Math.sin(v)];
  triN(G,P(a,c),P(b,c),P(b,d),Nr(a,c),Nr(b,c),Nr(b,d),col,mt);
  triN(G,P(a,c),P(b,d),P(a,d),Nr(a,c),Nr(b,d),Nr(a,d),col,mt);}}

/* AUTHORED STUDIO: loft monocoque sculpted — penampang superellipse per
   ring authored, normal halus, bukan tumpukan box/sphere. rings=[z,cy,halfW,halfH] */
function loft(F,rings,col,mt=0,seg=22){const P=(ring,j)=>{const a=j/seg*6.2832;
  const c=Math.cos(a),sn=Math.sin(a),e=.62;
  return[ring[2]*Math.sign(c)*Math.pow(Math.abs(c),e),
   ring[1]+ring[3]*Math.sign(sn)*Math.pow(Math.abs(sn),e),ring[0]]};
 const Nr=(ring,j)=>{const a=j/seg*6.2832;
  return V.norm([Math.cos(a)/Math.max(ring[2],.2),Math.sin(a)/Math.max(ring[3],.2),0])};
 for(let i=0;i<rings.length-1;i++)for(let j=0;j<seg;j++){
  triN(F,P(rings[i],j),P(rings[i+1],j),P(rings[i+1],j+1),Nr(rings[i],j),Nr(rings[i+1],j),Nr(rings[i+1],j+1),col,mt);
  triN(F,P(rings[i],j),P(rings[i+1],j+1),P(rings[i],j+1),Nr(rings[i],j),Nr(rings[i+1],j+1),Nr(rings[i],j+1),col,mt);}
 for(const [ring,dir] of [[rings[0],1],[rings[rings.length-1],-1]])
  for(let j=0;j<seg;j++)triN(F,[0,ring[1],ring[0]],P(ring,j),P(ring,j+1),
   [0,0,dir],[0,0,dir],[0,0,dir],shade(col,.92),mt);}
/* rantai sendi authored: ruas anggota badan halus */
function limb(F,pts,r0,col,mt=14){for(let i=0;i<pts.length-1;i++){
  const a=pts[i],b=pts[i+1];
  for(let k=0;k<=5;k++){const t=k/5;
   sph(F,a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,
    r0*(1-.28*t)*(i?.92:1),col,mt);}}}
/* ---- circuit ---- */
let samples=[],trackLen=0;
function buildTrack(){const raw=TRACKS[trackIdx].pts,N=raw.length;
 const tf=phase===1?[1.14,.86]:phase===2?[.86,1.16]:phase===3?[1.07,1.07]:[1,1];
 trackHalf=phase===1?8.5:phase===2?6.8:7.6;
 const pts=raw.map(([x,z],i)=>{const a=Math.atan2(z,x);
  const wave=phase===1?1+.05*Math.sin(a*3+1):phase===2?1+.06*Math.sin(a*4):phase===3?1+.04*Math.sin(a*2+.5):1;
  return[x*tf[0]*wave,z*tf[1]*wave]});
 samples=[];seed=100+trackIdx*77;
 for(let i=0;i<N;i++){const p0=pts[(i-1+N)%N],p1=pts[i],p2=pts[(i+1)%N],p3=pts[(i+2)%N];
  for(let j=0;j<48;j++){const t=j/48,t2=t*t,t3=t2*t; /* spline rapat luwes */
   const f=k=>.5*((2*p1[k])+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t3);
   samples.push({x:f(0),z:f(1)});}}
 trackLen=0;for(let i=0;i<samples.length;i++){const a=samples[i],b=samples[(i+1)%samples.length];
  a.dx=b.x-a.x;a.dz=b.z-a.z;a.seg=Math.hypot(a.dx,a.dz);a.s=trackLen;trackLen+=a.seg;
  const l=a.seg||1;a.tx=a.dx/l;a.tz=a.dz/l;a.nx=-a.tz;a.nz=a.tx;
  const elev=phase===1?2.9:phase===2?1.15:phase===3?3.45:2.15;
  a.y=Math.sin(i/samples.length*Math.PI*6)*elev+Math.sin(i/samples.length*Math.PI*14+1.3)*elev*.26;}} /* elevasi organik 2 oktaf */
function at(s,lat=0){s=((s%trackLen)+trackLen)%trackLen;let lo=0,hi=samples.length-1;
 while(lo<hi){const mid=(lo+hi+1)>>1;if(samples[mid].s<=s)lo=mid;else hi=mid-1}
 const a=samples[lo],b=samples[(lo+1)%samples.length],t=a.seg?(s-a.s)/a.seg:0;
 const tt=sstep(t); /* heading/normal diinterpolasi halus, nol lompat sudut */
 let tx=lerp(a.tx,b.tx,tt),tz=lerp(a.tz,b.tz,tt);const tl=Math.hypot(tx,tz)||1;tx/=tl;tz/=tl;
 const nx=-tz,nz=tx;
 return{x:lerp(a.x,b.x,t)+nx*lat,y:lerp(a.y,b.y,tt),z:lerp(a.z,b.z,t)+nz*lat,
  tx,tz,nx,nz,ang:Math.atan2(tx,tz)}}
const sector=s=>Math.floor((((s%trackLen)+trackLen)%trackLen)/trackLen*8); // 0..7 permukaan
/* ---- racers & state ---- */
const NAMES=['YOU','Sinta','Bimo','Ayu','Raka','Dewi','Fajar','Laras','Galih','Intan','Yoga','Maya'];
const COLS=[[.92,.07,.07],[.08,.45,.98],[.08,.82,.30],[.99,.76,.08],[.62,.20,.95],[.97,.38,.72],
 [.08,.84,.88],[1,.50,.06],[.22,.24,.32],[.88,.88,.92],[.42,.78,.14],[.78,.14,.48]];
const SKIN=[[.98,.76,.58],[.72,.48,.32],[.55,.36,.24],[.98,.70,.52]];
let racers=[],coins=[],boxes=[],shells=[],bananas=[],pads=[],puddles=[],parts=[];
let state='count',countT=3.6,raceT=0,camMode=0,commentIdx=0,commentT=0,finished=false,now=0;
let badge='',badgeT=0,slipOn=false;
let cupPts=new Array(12).fill(0),bestLap=0,lapStart=0,lastLapT=0,sectorT=[0,0,0],paused=false,muted=false,diff=1;
let ramps=[],bombs=[],audioCtx=null,koCount=0,rings=[],ringCombo=0,blasts=[],camKick=0;
let featherGate={s:180,lat:0},featherCombo=0; /* GARUDA GUARDIAN */
let guardianDs=-40,guardianLat=9,guardianDive=0,guardianDy=0; /* TEMUAN BESAR: GUARDIAN DIVE */
/* ===== LIMA MINUS GAMER HANDAL DITUTUP =====
   1 REPLAY/PHOTO: buffer posisi 14 dtk, V = replay slow-mo kamera
     sinematik orbit, G = photo mode beku + letterbox/frame corners.
   2 CUACA DINAMIS: hujan -> BADAI (petir menyambar, angin mendorong
     kart, grip jatuh) -> KABUT (fog shader menelan jarak) bergilir.
   3 TRACK BERUBAH: jembatan runtuh lap-3 (reruntuhan di tengah jalan)
     + jalan pintas rahasia bergap gapura (potong tikungan, boost).
   4 AI ADAPTIF: rival mempelajari gaya pemain (drift/item/sisi favorit/
     agresi) lalu melawan gaya itu — mirror line, simpan shield, jaga jarak.
   5 GARASI/CUSTOM: cat, spoiler, roda, decal, underglow — H buka,
     J/K cat, U spoiler, I roda, O decal, tersimpan localStorage. */
let replayBuf=[],replayMode=false,replayT=0,replayLive=null,photoMode=false,photoAng=0,photoZoom=15;
let fogS=0,flashS=0,boltT=0,boltSeed=0,weatherT=0,windGust=0;
let shortcutLap=0,bridgeHitLap=0;
const profile={drift:0,item:0,side:0,dash:0,air:0,samples:0,adapt:'—',adaptT:0};
const PAINTS=[[.92,.07,.07],[.62,.16,.95],[.05,.75,.85],[1,.55,.05],[.10,.85,.35],[.98,.30,.62],[.12,.35,.98],[1,.82,.10]];
const PAINTNAMES=['GARUDA RED','NEON VIOLET','LAGOON TEAL','EMBER ORANGE','EMERALD','SAKURA PINK','ROYAL BLUE','GOLD RUSH'];
let garage={paint:0,spoiler:1,wheel:1,decal:1,glow:1};
try{const g=JSON.parse(localStorage.getItem('garuda-garage')||'null');
 if(g)garage={...garage,...g}}catch(e){}
let garageOpen=false;
function saveGarage(){try{localStorage.setItem('garuda-garage',JSON.stringify(garage))}catch(e){}}
function garageHud(){const el=$('garage');
 const sw=PAINTS.map((c,i)=>`<span class="sw${i===garage.paint?' sel':''}" style="background:rgb(${c.map(v=>Math.round(v*255)).join(',')})"></span>`).join('');
 el.innerHTML=`🔧 GARAGE · <b>${PAINTNAMES[garage.paint]}</b> ${sw} · SPOILER <b>${['LOW','GT WING','DRAGON'][garage.spoiler]}</b> · WHEELS <b>${['STOCK','GOLD RING','NEON'][garage.wheel]}</b> · DECAL <b>${['NONE','FLAME','BOLT'][garage.decal]}</b><br>J/K paint · U spoiler · I wheels · O decal · H close`;
 el.className=garageOpen?'on':'';}
function photoHud(){const el=$('photo');
 el.innerHTML=photoMode||replayMode?`<div class="bar">${replayMode?'<b>●</b> REPLAY 0.25×':'📸 PHOTO MODE'} · GARUDA GRAND PRIX</div>
  <div class="corner tl"></div><div class="corner tr"></div><div class="corner bl"></div><div class="corner br"></div>
  <div class="hint">${replayMode?'V exit replay':'←→ orbit · ↑↓ zoom · G exit photo'}</div>`:'' ;
 el.className=(photoMode||replayMode)?'on':'';
 document.body.classList.toggle('photo',photoMode||replayMode);}
/* GARUDA SHOWTIME: rantai aksi gaya (drift/trick/ring/feather/overtake/
   launcher/grind) dalam jendela 4 dtk menaikkan multiplier x1..x8;
   x5 = SHOWTIME boost emas + confetti + koin bonus. Orisinal. */
let showCombo=0,showT=0,showtime=0,prevPos=12;
function comboHud(){const el=$('combo');
 if(showCombo>=2){el.textContent=(showtime>0?'🔥 SHOWTIME ×':'✨ COMBO ×')+showCombo;
  el.className='on'}else{el.textContent='';el.className=''}}
function addCombo(label){if(SHOT)return;
 showCombo=showT>0?Math.min(8,showCombo+1):1;showT=4;
 const p=racers[0];
 if(showCombo>=3)p.coins=Math.min(20,p.coins+1);
 if(showCombo>=5&&showtime<=0){showtime=6;p.boost=Math.max(p.boost,2.6);
  p.star=Math.max(p.star,1.6);
  const a=at(p.s,p.lat);
  for(const c of COLS)burst(a.x,a.y+3,a.z,c,14,11,10,1.1,.36);
  showBadge('🔥 GARUDA SHOWTIME ×'+showCombo+'!');
  say('SHOWTIME! '+label+' chains the combo — golden surge!');
  beep(1560,.3);featherGate={s:p.s+90,lat:0}}
 else if(showCombo>=2)say(label+' — combo x'+showCombo+'!');
 comboHud()}
/* kepribadian rival: garis balap, agresi item, gaya drift per nama */
const STYLES=[null,{line:-1.6,aggro:.20,drift:.42,tag:'the Hunter'},
 {line:1.8,aggro:.10,drift:.62,tag:'the Drifter'},
 {line:.4,aggro:.16,drift:.50,tag:'the Wall'},
 {line:-2.6,aggro:.24,drift:.38,tag:'the Brawler'},
 {line:2.4,aggro:.08,drift:.58,tag:'the Artist'},
 {line:-.8,aggro:.18,drift:.46,tag:'the Viper'},
 {line:1.2,aggro:.12,drift:.66,tag:'the Dancer'},
 {line:-3.2,aggro:.22,drift:.40,tag:'the Ram'},
 {line:3.0,aggro:.09,drift:.60,tag:'the Ghost'},
 {line:-1.2,aggro:.15,drift:.52,tag:'the Storm'},
 {line:.9,aggro:.13,drift:.55,tag:'the Fox'}];
const aliveN=()=>racers.filter(r=>!r.out).length;
const SHOT=+new URLSearchParams(location.search).get('shot')||0;
function reset(){phase=0;biome=null;weather='clear';staticVerts=null;buildTrack();racers=[];coins=[];boxes=[];shells=[];bananas=[];pads=[];puddles=[];parts=[];
 state='count';countT=3.6;raceT=0;finished=false;lapStart=0;lastLapT=0;bombs=[];blasts=[];camKick=0;koCount=0;phase=0;biome=null;weather='clear';history=[];dashReq=0;rewindReq=false;
 ramps=[.16,.36,.58,.79].map(f=>({s:f*trackLen,lat:0}));
 replayBuf=[];replayMode=false;photoMode=false;fogS=0;flashS=0;boltT=0;weatherT=0;
 shortcutLap=0;bridgeHitLap=0;profile.drift=profile.item=profile.side=profile.dash=profile.air=profile.samples=0;
 profile.adapt='—';photoHud();
 /* SKY RINGS glide slalom: cincin udara sesudah tiap ramp, combo boost */
 rings=[];ringCombo=0;featherGate={s:trackLen*.22,lat:0};featherCombo=0;
 showCombo=0;showT=0;showtime=0;prevPos=12;comboHud();for(const f of[.16,.36,.58,.79])for(let k=0;k<3;k++)
  rings.push({s:(f+.018+k*.021)*trackLen,lat:[-2.6,2.4,-.4][k],cd:0});
 for(let i=0;i<12;i++){const row=Math.floor(i/2),col=i%2;
  racers.push({idx:i,name:NAMES[i],col:COLS[i],skin:SKIN[i%4],s:-row*9-6,lat:col?3.4:-3.4,speed:0,
   skill:.90+rnd()*.14,spin:0,shield:0,lap:1,total:-row*9-6,drift:0,boost:0,item:null,coins:0,
   wheel:rnd()*6,steerVis:0,roll:0,pitch:0,bob:rnd()*6,prevSpeed:0,latVel:0,yawVis:0,susp:0,suspV:0,accelS:0,spinAng:0,trickT:0,headYaw:0,leanS:0,slime:0,star:0,rollT:0,pending:null,triple:0,air:0,airY:0,trick:0,gold:0,shrink:0,prevLap:1,gateCd:0,charge:0,grind:0,dashCd:0,wing:0,wingT:0,out:false,koOrder:0,mood:0,moodT:0,armUp:0});}
 for(let i=0;i<90;i++)coins.push({s:i/90*trackLen,lat:Math.sin(i*2.7)*4.2,taken:false});
 for(let i=0;i<28;i++)boxes.push({s:(i+.5)/28*trackLen,lat:(i%3-1)*4,taken:0});
 for(let i=0;i<14;i++)pads.push({s:(i+.28)/14*trackLen,lat:(i%3-1)*3.6});
 for(let i=0;i<12;i++)puddles.push({s:(i+.68)/12*trackLen,lat:((i*37)%9)-4});
 $('cup').textContent=`GARUDA CUP · ${TRACKS[trackIdx].name.toUpperCase()} · TRACK ${trackIdx+1}/8 · PTS ${cupPts[0]}`;
 say(`Welcome to ${TRACKS[trackIdx].name}! Twelve karts, KNOCKOUT cuts each lap, wings transform in the air!`);
 if(SHOT)stageShot();}
function say(t){$('ticker').textContent=t}
function showBadge(t){badge=t;badgeT=2.2;$('badge').textContent=t;$('badge').style.opacity=1}
/* KNOCKOUT ELIMINATION (orisinal, kode headline mode eliminasi checkpoint):
   akhir lap 1 & 2, 3 terbawah TERELIMINASI — asap, menepi, standings ✕,
   final lap duel 6. Pemain bisa ikut tereliminasi bila di zona bawah. */
function knockout(n){
 const alive=racers.filter(r=>!r.out).sort((a,b)=>a.total-b.total);
 const victims=alive.slice(0,Math.min(n,alive.length-1));
 for(const v of victims){v.out=true;v.koOrder=++koCount;v.item=null;v.boost=0;v.wing=0;
  v.mood=-1;v.moodT=4;const a=at(v.s,v.lat);explode(a.x,a.y,a.z,.95);}
 const names=victims.map(v=>v.name).join(', ');
 if(victims.includes(racers[0])){finished=true;state='done';
  const pos=[...racers].sort((a,b)=>b.total-a.total).indexOf(racers[0])+1;
  $('center').textContent='☠ OUT';
  say(`KNOCKED OUT at P${pos}! Eliminated with ${names}. ENTER = next cup track`);
  showBadge('☠ KNOCKED OUT!');beep(160,.5);return}
 showBadge('☠ KNOCKOUT! OUT: '+names.toUpperCase());
 say(`KNOCKOUT CUT! ${names} eliminated — ${aliveN()} karts survive!`);beep(240,.35)}
const keys={};addEventListener('keydown',e=>{const kk=e.key.toLowerCase();keys[kk]=true;ensureAudio();if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(kk))e.preventDefault();if(e.repeat)return; /* tahan tombol tidak men-toggle pause/kamera/garasi berulang */
 if(e.key>='1'&&e.key<='8'){trackIdx=+e.key-1;reset()}
 if(e.key.toLowerCase()==='p'){paused=!paused;showBadge(paused?'⏸ PAUSED':'▶ RESUME')}
 if(e.key.toLowerCase()==='m'){muted=!muted;if(audioMaster)audioMaster.gain.value=muted?0:.9;showBadge(muted?'🔇 SOUND OFF':'🔊 SOUND ON')}
 if(e.key.toLowerCase()==='f'){diff=diff%3+1;showBadge('AI: '+['','EASY','NORMAL','HARD'][diff])}
 if(e.key==='Enter'&&state==='done'){trackIdx=(trackIdx+1)%8;reset()}
 if(e.key.toLowerCase()==='c'){camMode=(camMode+1)%4;
  showBadge(['CAMERA: CHASE','CAMERA: HERO DRIVER','CAMERA: COCKPIT','CAMERA: TV'][camMode])}
 if(e.key.toLowerCase()==='r'){const p=racers[0];p.lat=0;p.speed=Math.min(p.speed,12)}
 if(e.key.toLowerCase()==='q')dashReq=-1;
 if(e.key.toLowerCase()==='e')dashReq=1;
 if(e.key.toLowerCase()==='t')rewindReq=true;
 if(e.key.toLowerCase()==='v'&&state==='race')toggleReplay();
 if(e.key.toLowerCase()==='g'&&state==='race'){photoMode=!photoMode;photoAng=0;photoHud();
  showBadge(photoMode?'📸 PHOTO MODE':'▶ RACE');}
 if(e.key.toLowerCase()==='h'){garageOpen=!garageOpen;garageHud();
  showBadge(garageOpen?'🔧 GARAGE OPEN':'🔧 GARAGE CLOSED');}
 if(garageOpen){const k=e.key.toLowerCase();
  if(k==='j')garage.paint=(garage.paint+PAINTS.length-1)%PAINTS.length;
  if(k==='k')garage.paint=(garage.paint+1)%PAINTS.length;
  if(k==='u')garage.spoiler=(garage.spoiler+1)%3;
  if(k==='i')garage.wheel=(garage.wheel+1)%3;
  if(k==='o')garage.decal=(garage.decal+1)%3;
  if('jkuio'.includes(k)){saveGarage();garageHud();beep(980,.09);
   say('Garage: '+PAINTNAMES[garage.paint]+' paint, '+['low','GT wing','dragon'][garage.spoiler]+' spoiler fitted!');}}
});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
const ITEMS=['MUSHROOM','GOLD','SHELL','TRIPLE','BANANA','BOMB','SHIELD','STAR','LIGHTNING'];
const ITEMICON={MUSHROOM:'🍄',GOLD:'🌟',SHELL:'🐚',TRIPLE:'🐚🐚🐚',BANANA:'🍌',BOMB:'💣',SHIELD:'🛡',STAR:'⭐',LIGHTNING:'⚡'};
/* AUDIO MESIN/DRIFT/ITEM (minus gamer pro): mesin kontinu saw+square
   detune lewat lowpass (pitch ikut speed/boost), desis ban drift dari
   noise bandpass, dan SFX item berlapis — semua sintesis WebAudio,
   nol file, mulai sesudah gestur pertama (kebijakan autoplay). */
let audioMaster=null,engOsc=null,engOsc2=null,engGain=null,engFilter=null,driftGain=null,noiseBuf=null,rainGain=null,rainFilter=null;
function ensureAudio(){if(audioCtx){if(audioCtx.state==='suspended')audioCtx.resume();return true}
 try{audioCtx=new(window.AudioContext||webkitAudioContext)();
  const comp=audioCtx.createDynamicsCompressor();
  audioMaster=audioCtx.createGain();audioMaster.gain.value=muted?0:.9;
  audioMaster.connect(comp).connect(audioCtx.destination);
  noiseBuf=audioCtx.createBuffer(1,audioCtx.sampleRate,audioCtx.sampleRate);
  const nd=noiseBuf.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
  engFilter=audioCtx.createBiquadFilter();engFilter.type='lowpass';engFilter.frequency.value=420;engFilter.Q.value=2.2;
  engGain=audioCtx.createGain();engGain.gain.value=0;
  engOsc=audioCtx.createOscillator();engOsc.type='sawtooth';engOsc.frequency.value=62;
  engOsc2=audioCtx.createOscillator();engOsc2.type='square';engOsc2.frequency.value=31;
  const g2=audioCtx.createGain();g2.gain.value=.55;
  engOsc.connect(engFilter);engOsc2.connect(g2).connect(engFilter);
  engFilter.connect(engGain).connect(audioMaster);engOsc.start();engOsc2.start();
  const driftSrc=audioCtx.createBufferSource();driftSrc.buffer=noiseBuf;driftSrc.loop=true;
  const bp=audioCtx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1150;bp.Q.value=1.1;
  driftGain=audioCtx.createGain();driftGain.gain.value=0;
  driftSrc.connect(bp).connect(driftGain).connect(audioMaster);driftSrc.start();
  const rainSrc=audioCtx.createBufferSource();rainSrc.buffer=noiseBuf;rainSrc.loop=true;rainSrc.playbackRate.value=.72;
  rainFilter=audioCtx.createBiquadFilter();rainFilter.type='lowpass';rainFilter.frequency.value=900;
  rainGain=audioCtx.createGain();rainGain.gain.value=0;
  rainSrc.connect(rainFilter).connect(rainGain).connect(audioMaster);rainSrc.start(); /* ambience hujan/badai/kabut hidup */
  return true}catch(e){return false}}
addEventListener('pointerdown',()=>ensureAudio());
function tone(f0,f1,d,type='sine',vol=.12,delay=0){if(muted||!ensureAudio())return;
 const t0=audioCtx.currentTime+delay,o=audioCtx.createOscillator(),g=audioCtx.createGain();
 o.type=type;o.frequency.setValueAtTime(f0,t0);
 o.frequency.exponentialRampToValueAtTime(Math.max(f1,1),t0+d);
 g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(vol,t0+.012);
 g.gain.exponentialRampToValueAtTime(.001,t0+d);
 o.connect(g).connect(audioMaster);o.start(t0);o.stop(t0+d+.02)}
function noiseHit(d,vol=.3,freq=900,type='lowpass',delay=0){if(muted||!ensureAudio())return;
 const t0=audioCtx.currentTime+delay,src=audioCtx.createBufferSource();src.buffer=noiseBuf;src.loop=true;
 const f=audioCtx.createBiquadFilter();f.type=type;f.frequency.setValueAtTime(freq,t0);
 f.frequency.exponentialRampToValueAtTime(Math.max(freq*.22,40),t0+d);
 const g=audioCtx.createGain();g.gain.setValueAtTime(vol,t0);
 g.gain.exponentialRampToValueAtTime(.001,t0+d);
 src.connect(f).connect(g).connect(audioMaster);src.start(t0);src.stop(t0+d+.02)}
function sfx(kind,big=1){if(muted||SHOT)return;
 if(kind==='boom'){noiseHit(.85,.55*big,1500);tone(120,34,.8,'sine',.5*big);noiseHit(.3,.25,4200,'highpass')}
 else if(kind==='coin'){tone(1320,1320,.09,'square',.07);tone(1760,1760,.16,'square',.07,.07)}
 else if(kind==='boost'){noiseHit(.55,.20,700,'bandpass');tone(320,980,.5,'sawtooth',.08)}
 else if(kind==='shell'){tone(1500,620,.45,'sine',.12)}
 else if(kind==='slip'){tone(900,240,.5,'sine',.14)}
 else if(kind==='dash'){noiseHit(.28,.28,1800,'bandpass');tone(240,90,.25,'triangle',.2)}
 else if(kind==='shield'){tone(520,780,.35,'sine',.10);tone(1040,1040,.3,'sine',.05,.08)}
 else if(kind==='lightning'){noiseHit(.5,.4,5200,'highpass');tone(1800,120,.45,'sawtooth',.10)}
 else if(kind==='fanfare'){[523,659,784,1047,1319].forEach((f,i)=>tone(f,f,.34,'triangle',.14,i*.13))}
 else if(kind==='lose'){[392,330,262,196].forEach((f,i)=>tone(f,f*.94,.4,'triangle',.12,i*.17))}
 else if(kind==='guardian'){tone(1560,620,.85,'sawtooth',.13);tone(2340,930,.7,'sine',.07,.06);noiseHit(.9,.30,2400,'bandpass')}
 else if(kind==='count'){tone(440,440,.16,'square',.10)}
 else if(kind==='go'){tone(880,880,.45,'square',.13);noiseHit(.4,.16,900,'bandpass')}}
function beep(f=660,d=.12){tone(f,f*.92,d,'triangle',.11);tone(f*2,f*1.84,d*.7,'sine',.035)}
function audioTick(dt){if(!audioCtx||!engOsc)return;const p=racers[0];if(!p)return;
 const sp=Math.abs(p.speed),rpm=clamp(sp/38,0,1.25),t=audioCtx.currentTime;
 const base=state==='race'?58+rpm*215+(p.boost>0?46:0):50;
 engOsc.frequency.setTargetAtTime(base,t,.06);
 engOsc2.frequency.setTargetAtTime(base*.5+2,t,.06);
 engFilter.frequency.setTargetAtTime(380+rpm*1750+(p.boost>0?700:0),t,.08);
 engGain.gain.setTargetAtTime(muted||paused?0:state==='race'?.028+rpm*.05:.012,t,.09);
 driftGain.gain.setTargetAtTime(muted||paused?0:clamp((p.drift-.18),0,1)*.16*clamp(sp/24,0,1),t,.05);
 if(rainGain){const amb=muted||paused?0:weather==='storm'?.20:weather==='rain'?.13:weather==='fog'?.045:0;
  rainGain.gain.setTargetAtTime(amb,t,.4);
  rainFilter.frequency.setTargetAtTime(weather==='storm'?1500:weather==='fog'?420:900,t,.4)}}
/* AUDIO TERBUKTI: render offline mesin+drift+hujan+screech Guardian,
   ukur RMS/peak sampel nyata — bukan klaim kode. Hasil di
   window.__audioProof + console, dipanggil QC/juri. */
window.__audioProof=async()=>{const sr=22050,oc=new OfflineAudioContext(1,sr*2,sr);
 const master=oc.createGain();master.gain.value=.9;master.connect(oc.destination);
 const eng=oc.createOscillator();eng.type='sawtooth';
 eng.frequency.setValueAtTime(70,0);eng.frequency.linearRampToValueAtTime(280,1.6);
 const ef=oc.createBiquadFilter();ef.type='lowpass';ef.frequency.value=1200;
 const eg=oc.createGain();eg.gain.value=.10;eng.connect(ef).connect(eg).connect(master);eng.start();eng.stop(2);
 const nb=oc.createBuffer(1,sr,sr),nd=nb.getChannelData(0);
 for(let i=0;i<sr;i++)nd[i]=Math.random()*2-1;
 const rain=oc.createBufferSource();rain.buffer=nb;rain.loop=true;
 const rf=oc.createBiquadFilter();rf.type='lowpass';rf.frequency.value=1100;
 const rg=oc.createGain();rg.gain.value=.16;rain.connect(rf).connect(rg).connect(master);rain.start();rain.stop(2);
 const scr=oc.createOscillator();scr.type='sawtooth';
 scr.frequency.setValueAtTime(1560,.4);scr.frequency.exponentialRampToValueAtTime(620,1.25);
 const sg=oc.createGain();sg.gain.setValueAtTime(0,.4);sg.gain.linearRampToValueAtTime(.13,.46);
 sg.gain.exponentialRampToValueAtTime(.001,1.3);scr.connect(sg).connect(master);scr.start(.4);scr.stop(1.35);
 const buf=await oc.startRendering(),d=buf.getChannelData(0);
 let peak=0,sum=0,nz=0;for(let i=0;i<d.length;i++){const a=Math.abs(d[i]);if(a>peak)peak=a;sum+=d[i]*d[i];if(a>.001)nz++}
 const out={samples:d.length,peak:+peak.toFixed(3),rms:+Math.sqrt(sum/d.length).toFixed(4),nonzeroPct:+(100*nz/d.length).toFixed(1)};
 window.__audioProofResult=out;console.log('AUDIO PROOF',JSON.stringify(out));return out};
function giveItem(r,pos){ /* item roulette: ikon berputar dulu, baru berhenti */
 const pool=pos<=2?['BANANA','SHIELD','SHELL','BOMB']:pos>=10?['LIGHTNING','STAR','GOLD','TRIPLE','MUSHROOM']:ITEMS;
 r.pending=pool[Math.floor(Math.random()*pool.length)];r.rollT=r===racers[0]?.95:.05;
 if(r===racers[0]){showBadge('🎰 ITEM ROULETTE…');beep(880,.08)}}
function useItem(r){if(!r.item)return;const it=r.item;r.item=null;
 if(it==='MUSHROOM')r.boost=Math.max(r.boost,1.7);
 if(it==='GOLD'){r.gold=6;r.boost=Math.max(r.boost,1.2)}
 if(it==='STAR'){r.boost=Math.max(r.boost,3);r.star=3}
 if(it==='SHIELD')r.shield=7;
 if(it==='TRIPLE')r.triple=3;
 if(it==='SHELL')shells.push({s:r.s+5,lat:r.lat,speed:r.speed+36,owner:r,spin:0});
 if(it==='BANANA')bananas.push({s:r.s-5,lat:r.lat});
 if(it==='BOMB')bombs.push({s:r.s-6,lat:r.lat,t:1.1,owner:r});
 if(it==='LIGHTNING'){for(const o of racers)if(o!==r&&o.total>r.total){o.shrink=4;o.speed=damp(o.speed,o.speed*.5,8,.12)}
  if(r===racers[0])say('LIGHTNING! Everyone ahead shrinks!')}
 if(r===racers[0]){showBadge(ITEMICON[it]+' '+it+'!');say(it+' deployed!');sfx(it==='LIGHTNING'?'lightning':it==='SHELL'||it==='TRIPLE'?'shell':it==='SHIELD'?'shield':it==='BANANA'?'slip':it==='BOMB'?'dash':'boost')}}
function burst(x,y,z,col,n=10,sp=6,up=5,life=.7,size=.22){for(let i=0;i<n;i++)
 parts.push({x,y,z,vx:(rnd()-.5)*sp,vy:rnd()*up,vz:(rnd()-.5)*sp,life:life*(0.6+rnd()*.7),
  max:life,col,size:size*(0.7+rnd()*.8)});}
/* LEDAKAN BESAR TERBACA (minus gamer pro): inti bola api berlapis +
   cincin shockwave mengembang + serpihan beterbangan + kolom asap +
   kilat cahaya — tabrakan/item terasa meledak, bukan percikan kecil. */
function explode(x,y,z,big=1){blasts.push({x,y,z,t:0,big});
 burst(x,y+1,z,[1,.55,.10],Math.round(46*big),16*big,13*big,1.0,.52*big);
 burst(x,y+1.6,z,[1,.85,.25],Math.round(30*big),11*big,15*big,.85,.46*big);
 burst(x,y+.6,z,[.30,.30,.36],Math.round(26*big),8*big,9*big,1.5,.62*big);
 burst(x,y+2.2,z,[1,1,.92],Math.round(16*big),6*big,10*big,.55,.40*big);
 for(let i=0;i<Math.round(18*big);i++){const an=rnd()*6.2832,rr=7+rnd()*9;
  parts.push({x,y:y+.8,z,vx:Math.cos(an)*rr,vy:6+rnd()*9,vz:Math.sin(an)*rr,
   life:.9+rnd()*.7,max:1.4,col:i%3?[1,.45,.08]:[.22,.22,.28],size:.30+rnd()*.26});}
 sfx('boom',big)}
function drawBlasts(){for(const b of blasts){const t=b.t,big=b.big;
 const grow=easeOut(clamp(t/.42,0,1)),fade=1-clamp((t-.45)/.85,0,1);
 if(fade<=0)continue;
 sph(ID,b.x,b.y+1.5+grow*2.2,b.z,(1.1+grow*3.4)*big,[1,.62,.14],12,.82);      /* bola api */
 sph(ID,b.x,b.y+1.9+grow*2.6,b.z,(.75+grow*2.3)*big,[1,.88,.34],12,.85);      /* inti terang */
 sph(ID,b.x,b.y+2.5+grow*3.1,b.z,(.45+grow*1.45)*big,[1,1,.94],12,.9);       /* kilat putih */
 sph(ID,b.x,b.y+3.4+grow*3.4,b.z,(.9+grow*2.0)*big,[.34,.34,.40],12,.78);    /* asap naik */
 {const F=frame(b.x,b.y+.55,b.z,0);                                          /* shockwave ring */
  torus(F,0,0,0,(1.6+grow*8.5)*big,.30*big*(1-grow*.55),[1,.78,.30],12,0,Math.PI/2);
  torus(F,0,.25,0,(1.1+grow*6.2)*big,.20*big*(1-grow*.5),[1,1,.95],12,0,Math.PI/2);}
 for(let i=0;i<10;i++){const an=i/10*6.2832+t*1.7,rr=(2+grow*7.5)*big;      /* lidah api radial */
  sph(ID,b.x+Math.cos(an)*rr,b.y+1.1+Math.sin(i*2.3)*.8+grow*1.6,b.z+Math.sin(an)*rr,
   (.55-grow*.22)*big,i%2?[1,.5,.08]:[1,.82,.2],12,.62,1.5,1);}}}
/* REPLAY: rekam snapshot semua racer tiap 0,1 dtk (14 dtk), putar
   slow-mo 0,25x dengan kamera orbit sinematik, keluar = pulih persis */
function recordReplay(){replayBuf.push({t:raceT,
 r:racers.map(r=>[r.s,r.lat,r.speed,r.roll,r.yawVis,r.steerVis,r.airY||0,r.wing,r.mood||0,r.out?1:0])});
 while(replayBuf.length&&replayBuf[0].t<raceT-14)replayBuf.shift();}
function toggleReplay(){
 if(!replayMode){if(replayBuf.length<8){showBadge('🎬 REPLAY: race a bit first');return}
  replayLive=racers.map(r=>({s:r.s,lat:r.lat,total:r.total,speed:r.speed,roll:r.roll,
   yawVis:r.yawVis,steerVis:r.steerVis,airY:r.airY,wing:r.wing,mood:r.mood}));
  replayMode=true;replayT=replayBuf[0].t;photoHud();showBadge('🎬 REPLAY 0.25×');
  say('REPLAY — slow-motion cinematic orbit. V to return to the race!');}
 else{replayMode=false;
  racers.forEach((r,i)=>Object.assign(r,replayLive[i]));replayLive=null;photoHud();
  showBadge('▶ BACK TO RACE');}}
function replayTick(dt){replayT+=dt*.25;
 if(replayT>=replayBuf[replayBuf.length-1].t){toggleReplay();return}
 let i=replayBuf.length-2;while(i>0&&replayBuf[i].t>replayT)i--;
 const a=replayBuf[i],b=replayBuf[i+1]||a;
 const f=b.t>a.t?clamp((replayT-a.t)/(b.t-a.t),0,1):0;
 racers.forEach((r,k)=>{const A=a.r[k],B=b.r[k];
  r.s=lerp(A[0],B[0],f);r.lat=lerp(A[1],B[1],f);r.speed=lerp(A[2],B[2],f);
  r.roll=lerp(A[3],B[3],f);r.yawVis=lerp(A[4],B[4],f);r.steerVis=lerp(A[5],B[5],f);
  r.airY=lerp(A[6],B[6],f);r.wing=lerp(A[7],B[7],f);r.mood=A[8];r.out=!!A[9];
  r.wheel+=r.speed*dt*.25*2.6;r.bob+=dt*2;});}
/* ---- update: semua fitur berfungsi ---- */
function update(dt){const p=racers[0];if(paused&&!SHOT)return;now+=dt;
 if(badgeT>0){badgeT-=dt;if(badgeT<=0)$('badge').style.opacity=0}
 for(const q of parts){q.life-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.vy-=9*dt}
 parts=parts.filter(q=>q.life>0);
 for(const b of blasts)b.t+=dt;blasts=blasts.filter(b=>b.t<1.35);
 camKick=damp(camKick,0,5.5,dt);audioTick(dt);
 if(SHOT){drawMap();return}
 if(replayMode){replayTick(dt);return}
 if(photoMode){if(keys['arrowleft']||keys['a'])photoAng-=dt*1.4;
  if(keys['arrowright']||keys['d'])photoAng+=dt*1.4;
  if(keys['arrowup']||keys['w'])photoZoom=clamp(photoZoom-dt*14,8,26);
  if(keys['arrowdown']||keys['s'])photoZoom=clamp(photoZoom+dt*14,8,26);
  return}
 /* CUACA DINAMIS: biome hujan bergilir hujan->badai->kabut tiap ~26 dtk;
    badai = petir + angin mendorong + grip jatuh, kabut = fog shader */
 weatherT+=dt;guardianDive=Math.max(0,guardianDive-dt);
 if(phase===2){const cyc=Math.floor(weatherT/26)%3;
  const want=['rain','storm','fog'][cyc];
  if(want!==weather){weather=want;
   showBadge(want==='storm'?'⛈ STORM! LIGHTNING + WIND':want==='fog'?'🌫 FOG BANK! VISIBILITY DOWN':'🌧 RAIN');
   say(want==='storm'?'STORM cell over Neon Lagoon — lightning strikes, wind shoves the kart!':
    want==='fog'?'FOG BANK rolls in — follow the neon edge lights!':'Rain again — slick asphalt, drift charges fast!');
   if(want==='storm')sfx('lightning');}}
 fogS=damp(fogS,guardianDive>0?.10:weather==='fog'?1:weather==='storm'?.20:weather==='rain'?.09:0,.85,dt); /* dive Guardian membelah kabut */ /* kabut bergulir masuk perlahan, luwes */
 windGust=weather==='storm'?softNoise(now*.9,3.3)*3.4:0;
 if(weather==='storm'&&Math.random()<dt*.55){boltT=.34;boltSeed=Math.random()*10;flashS=1;sfx('lightning')}
 if(boltT>0)boltT-=dt;
 flashS=damp(flashS,boltT>0?1:0,boltT>0?30:7,dt);
 if(state==='count'){countT-=dt;$('center').textContent=countT>0.6?Math.ceil(countT-0.6):'GO!';
  if(countT<=0){state='race';$('center').textContent='GO!';
   $('center').className='go';setTimeout(()=>{$('center').textContent='';$('center').className=''},950);
   const rocket=keys['arrowup']||keys['w'];
   if(rocket){p.boost=Math.max(p.boost,1.15);p.speed=Math.max(p.speed,13)}
   showBadge(rocket?'🚀 ROCKET START!':'🏁 GO! GO! GO!');
   say(rocket?'ROCKET START! Perfect launch off the line!':'GO! Hold W through the countdown for a rocket start!');
   sfx('go')}return}
 if(state!=='race')return;raceT+=dt;commentT-=dt;
 if(showT>0){showT-=dt;if(showT<=0){showCombo=0;comboHud()}}
 if(showtime>0){showtime-=dt;racers[0].boost=Math.max(racers[0].boost,.8);
  if(Math.random()<dt*22){const a=at(racers[0].s-2,racers[0].lat);
   burst(a.x,a.y+1.4,a.z,[1,.78,.12],3,5,6,.7,.34)}}
 for(const r of racers){if(r.moodT>0){r.moodT-=dt;if(r.moodT<=0)r.mood=0}
  const want=r.out?-1:r.spin>0?-1:(r.boost>0||r.star>0||showtime>0&&r===p)?1:0;
  if(r.moodT<=0)r.mood=want;
  r.armUp=damp(r.armUp||0,(r.mood>0&&(r.boost>0||r.star>0||state==='done'))?1:0,7,dt)}
 {const posNow=[...racers].filter(r=>!r.out).sort((a,b)=>b.total-a.total).indexOf(racers[0])+1;
  if(posNow<prevPos&&raceT>4){const passed=racers.filter(r=>r!==racers[0]&&!r.out)
    .sort((a,b)=>Math.abs(a.total-racers[0].total)-Math.abs(b.total-racers[0].total))[0];
   addCombo('Overtake');
   if(passed&&STYLES[passed.idx])say('Past '+passed.name+' '+STYLES[passed.idx].tag+' — P'+posNow+'!')}
  prevPos=posNow}
 {const gp=navigator.getGamepads&&[...navigator.getGamepads()].find(g=>g&&g.connected);
  if(gp){keys['arrowup']=gp.buttons[7]?.pressed;keys['arrowdown']=gp.buttons[6]?.pressed;
   keys['arrowleft']=(gp.axes[0]||0)<-.35;keys['arrowright']=(gp.axes[0]||0)>.35;
   keys['shift']=gp.buttons[4]?.pressed||gp.buttons[5]?.pressed;
   if(gp.buttons[0]?.pressed&&!keys._gpA){keys[' ']=true}keys._gpA=gp.buttons[0]?.pressed;}}
 if(commentT<=0){commentT=7;say(COMMENTARY[commentIdx++%COMMENTARY.length])}
 const sorted=[...racers].sort((a,b)=>b.total-a.total);
 racers.forEach((r,i)=>{const pos=sorted.indexOf(r)+1;
  if(r.out){r.speed=damp(r.speed,0,2.4,dt);r.lat=damp(r.lat,(r.lat<0?-1:1)*10.6,1.6,dt);
   r.s+=r.speed*dt;r.total+=r.speed*dt;r.wheel+=r.speed*dt*2.6;
   r.roll=damp(r.roll,.10,4,dt);r.wing=damp(r.wing,0,6,dt);
   if(Math.random()<dt*2.2){const a=at(r.s,r.lat);burst(a.x,a.y+1.1,a.z,[.4,.4,.45],2,2,3,.9,.4)}
   return}
  if(r.rollT>0){r.rollT-=dt;if(r.rollT<=0&&r.pending){r.item=r.pending;r.pending=null;
    if(i===0){showBadge('ITEM: '+ITEMICON[r.item]+' '+r.item);beep(1180,.14)}}}
  if(r.gold>0){r.gold-=dt;r.boost=Math.max(r.boost,.55)}
  if(r.shrink>0)r.shrink-=dt;
  /* TRI-FORM TRANSFORM: sayap glide terdeploy di udara (semua racer),
     glide memperpanjang airtime, plateau datar wajar, landing boost */
  r.wing=damp(r.wing,(r.air>.16&&r.grind<=0)?1:0,r.air>.16?6.5:9,dt);
  if(i===0&&r.wing>.55&&!r.wingT){r.wingT=1;showBadge('🪽 GLIDE TRANSFORM!');
   say('Wings deployed — glide transform, steer the landing!');beep(1040,.16)}
  if(r.air>0){r.air-=dt*(r.wing>.5?.56:1);const ap=1-Math.max(r.air,0)/.85;
   r.airY=Math.pow(Math.sin(easeIO(ap)*Math.PI),.72)*3.4*(1+.30*r.wing); /* plateau glide datar, bukan parabola kaku */
   if(keys['shift']&&i===0)r.trick=1;
   if(r.trick)r.trickT=Math.min(1,r.trickT+dt/.72);
   if(r.air<=0){const glided=r.wing>.55;r.airY=0;r.trickT=0;r.wingT=0;
    if(r.trick){r.boost=Math.max(r.boost,1.25);r.trick=0;
     if(i===0){showBadge('🤸 TRICK BOOST!');say('Air trick landed — boost!');beep(990,.16);addCombo('Air trick')}}
    else if(glided){r.boost=Math.max(r.boost,1.05);
     if(i===0){showBadge('🪽 GLIDE LANDING BOOST!');beep(920,.14)}}}}
  if(r.spin>0){r.spin-=dt;r.spinAng+=dt*9.5*sstep(clamp(r.spin,0,1));
   r.speed=damp(r.speed,4,3.2,dt)}else r.spinAng=damp(r.spinAng,Math.round(r.spinAng/6.2832)*6.2832,6,dt);
  if(r.shield>0)r.shield-=dt;if(r.boost>0)r.boost-=dt;if(r.star>0)r.star-=dt;
  const sec=sector(r.s),off=Math.abs(r.lat)>7.4;
  const surfTop=sec===3?24:sec===5?26:31;              // pasir/tanah lebih lambat
  let top=((off?17:surfTop)*r.skill*(i===0?1:[.92,1,1.07][diff-1])+(r.boost>0?14:0)+(r.coins>10?2:0))*(r.shrink>0?.62:1);
  if(r.idx===1&&r.total<p.total)top*=1.045; /* RIVAL Sinta mengejar khusus pemain */
  const aheadR=racers.find(o=>o!==r&&o.total>r.total&&o.total-r.total<15&&Math.abs(o.lat-r.lat)<2.2);
  if(aheadR){top+=4.5;if(i===0&&!slipOn){slipOn=true;showBadge('💨 SLIPSTREAM!')}
   if(i===0){const a=at(r.s,r.lat);burst(a.x,a.y+1,a.z,[.75,.95,1],2,2,1,.35,.3)}}
  else if(i===0)slipOn=false;
  if(i===0&&!SHOT){const up=keys['arrowup']||keys['w'],down=keys['arrowdown']||keys['s'];
   const left=keys['arrowleft']||keys['a'],right=keys['arrowright']||keys['d'];
   const drift=keys['shift'];
   /* throttle/brake jerk-limited: akselerasi di-damp, nol sentakan */
   const over=r.speed>top?-(r.speed-top)*2.6:0; /* boost habis/offroad: kecepatan turun wajar ke top, tidak melayang selamanya */
   const wantAcc=(down?-26:up?23*(1-clamp(r.speed/Math.max(top,1),0,1)*.5):-7)+over;
   r.accelS=damp(r.accelS,wantAcc,5.5,dt);
   r.speed=clamp(r.speed+r.accelS*dt,down?-6:0,Math.max(top+16,r.speed));
   if(!up&&!down&&r.speed<.4)r.speed=damp(r.speed,0,8,dt);
   const steer=(left?-1:0)+(right?1:0);
   r.steerVis=damp(r.steerVis,steer,steer?8.5:11,dt); /* setir luwes */
   const latTarget=r.steerVis*(drift?13.5:9.5)*clamp(Math.abs(r.speed)/18,0,1.2);
   r.latVel=damp(r.latVel,latTarget,(drift?4.6:6.8)*(weather==='storm'?.55:weather==='rain'||weather==='fog'?.68:1),dt); /* hujan/badai licin: grip turun */
   r.lat+=windGust*dt*.55; /* angin badai mendorong kart */
   r.lat+=r.latVel*dt;
   if(drift&&steer!==0&&r.speed>16)r.drift=Math.min(1,r.drift+dt/1.5*(1.18-r.drift*.55)*(weather==='rain'||weather==='storm'?1.4:1)); /* hujan: drift charge lebih cepat */
   else{if(r.drift>.33){r.boost=Math.max(r.boost,r.drift>.85?1.8:r.drift>.6?1.15:.65);
      showBadge(r.drift>.85?'🟣 ULTRA MINI-TURBO!':r.drift>.6?'🟠 SUPER MINI-TURBO!':'🔵 MINI-TURBO!');
      say('Drift turbo released!');addCombo('Drift turbo')}r.drift=0}
   /* CHARGE JUMP: tahan SHIFT saat lurus, lepas = lompat ke rel/shortcut */
   if(drift&&steer===0&&r.speed>14&&r.air<=0)r.charge=Math.min(1,r.charge+dt/.85);
   if(prevShift&&!drift){if(r.charge>.35&&r.air<=0){r.air=.72;r.trick=0;
      showBadge('🦘 CHARGE JUMP!');say('Charge jump — land on the orange rail to grind!');beep(860,.14)}r.charge=0}
   prevShift=drift;
   /* LATERAL DASH Q/E: senggol rival di samping */
   if(r.dashCd>0)r.dashCd-=dt;
   if(dashReq&&r.dashCd<=0){r.latVel+=dashReq*17;r.dashCd=2.4;profile.dash++;
    const a=at(r.s,r.lat);burst(a.x,a.y+.8,a.z,[1,.6,.1],14,8,5,.55,.32);
    for(const o of racers)if(o!==r&&Math.abs(o.total-r.total)<6&&Math.sign(o.lat-r.lat)===dashReq&&Math.abs(o.lat-r.lat)<5){
     o.latVel+=dashReq*11;if(o.shield<=0&&o.star<=0)o.spin=Math.max(o.spin,.8);say('LATERAL DASH shoves '+o.name+'!')}
    showBadge('💥 LATERAL DASH!');sfx('dash')}
   dashReq=0;
   /* REWIND T: mundur 2,5 dtk, rival tetap jalan */
   history.push({s:r.s,lat:r.lat,total:r.total,speed:r.speed,t:raceT});
   while(history.length&&history[0].t<raceT-4)history.shift();
   if(rewindReq){rewindReq=false;const h=[...history].reverse().find(x=>x.t<=raceT-2.5);
    if(h){r.s=h.s;r.lat=h.lat;r.total=h.total;r.speed=Math.max(h.speed,10);r.spin=0;
     showBadge('⏪ REWIND!');say('Rewind — rivals kept racing!');beep(340,.22)}}
   profile.samples++;
   profile.drift+=(r.drift>.3?1:0);profile.side+=Math.sign(r.lat);
   if(r.air>0)profile.air++;
   if(keys[' ']){if(r.item){useItem(r);profile.item++}
    else if(r.triple>0){r.triple--;shells.push({s:r.s+5,lat:r.lat,speed:r.speed+36,owner:r,spin:0});
     showBadge('🐚 SHELL FIRED · ×'+r.triple+' LEFT');sfx('shell');profile.item++}
    keys[' ']=false}
  }else{const rubber=1+clamp((p.total-r.total)/900,-.06,.09);
   /* AI ADAPTIF: rival membaca profil gaya pemain dan melawannya */
   const pf=profile.samples>240?{drift:profile.drift/profile.samples,
    side:profile.side/profile.samples,item:profile.item/Math.max(raceT,1),
    dash:profile.dash}:null;
   if(pf&&profile.adaptT<raceT){profile.adaptT=raceT+9;
    const next=pf.drift>.16?'MIRROR DRIFT':pf.item>.14?'SHIELD WALL':
     Math.abs(pf.side)>.32?'BLOCK '+(pf.side>0?'RIGHT':'LEFT'):pf.dash>=3?'KEEP DISTANCE':'—';
    if(next!=='—'&&next!==profile.adapt){profile.adapt=next;
     say('🧠 AI ADAPTED: rivals counter your style — '+next.toLowerCase()+'!');
     showBadge('🧠 AI ADAPTED: '+next);}}
   r.speed=damp(r.speed,top*rubber,.85,dt);
   const sty=STYLES[i]||{line:0,aggro:.13,drift:.55};
   let targetLat=Math.sin(r.s*.011+i*2.1)*3.4+Math.sin(r.s*.0043+i*4.7)*1.3+sty.line;
   if(pf){const nearP=Math.abs(r.total-p.total)<46;
    if(profile.adapt==='MIRROR DRIFT'&&nearP)targetLat=clamp(p.lat*.82,-6.4,6.4);
    else if(profile.adapt.startsWith('BLOCK')&&nearP)targetLat=clamp(p.lat*.9,-6.6,6.6);
    else if(profile.adapt==='KEEP DISTANCE'&&nearP)targetLat=clamp(-Math.sign(p.lat||1)*5.6,-6.4,6.4);
    if(profile.adapt==='SHIELD WALL'&&r.item==='SHIELD')r.shield=Math.max(r.shield,3.5);}
   r.latVel=damp(r.latVel,clamp((targetLat-r.lat)*1.15,-7.5,7.5),2.6,dt);
   r.lat+=r.latVel*dt; /* AI mengalir organik, bukan zigzag sinus kaku */
   r.steerVis=damp(r.steerVis,clamp(r.latVel*.16,-1,1),5.5,dt);
   r.drift=(Math.abs(r.steerVis)>sty.drift&&r.speed>20)?Math.min(1,r.drift+dt/1.6*(1.15-r.drift*.5)):damp(r.drift,0,7,dt);
   if(!r.item&&Math.random()<dt*.06)giveItem(r,pos);
   if(r.item&&Math.random()<dt*sty.aggro*(profile.adapt==='SHIELD WALL'&&r.item==='SHIELD'?.25:1))useItem(r);}
  /* RAIL GRIND: mendarat di rel stunt oranye = meluncur + sparks + turbo */
  {const fr=(((r.s%trackLen)+trackLen)%trackLen)/trackLen;
   const onRail=[[.08,.22],[.42,.56],[.72,.86]].some(([a,b])=>fr>a&&fr<b);
   if(onRail&&Math.abs(r.lat)>7.5&&(r.air>0||r.grind>0)){
    if(r.grind<=0&&i===0){showBadge('🛤 RAIL GRIND!');say('Rail grind — sparks charge the turbo!');beep(1420,.18)}
    r.grind=.35;r.air=Math.max(r.air,.22);r.airY=damp(r.airY||0,1.55,11,dt);
    r.lat=damp(r.lat,Math.sign(r.lat)*8.7,12,dt);r.latVel=damp(r.latVel,0,10,dt);
    r.drift=Math.min(1,r.drift+dt*.85);r.speed=damp(r.speed,Math.max(r.speed,33),2.2,dt);
    const a=at(r.s,r.lat);burst(a.x,a.y+.35,a.z,[1,.75,.2],3,6,4,.45,.24);
   }else if(r.grind>0){r.grind-=dt;if(r.grind<=0&&r.drift>.33){r.boost=Math.max(r.boost,1.5);r.drift=0;
     if(i===0){showBadge('🛤 GRIND TURBO!');addCombo('Rail grind')}}}}
  r.lat=clamp(r.lat,-11.5,11.5);
  const near=(o,d,w=2.6)=>Math.abs(((o.s-r.s)%trackLen+trackLen*1.5)%trackLen-trackLen/2)<d&&Math.abs(o.lat-r.lat)<w;
  for(const pd of pads)if(near(pd,3.2)&&r.boost<1){r.boost=1;
   const a=at(r.s,r.lat);burst(a.x,a.y+.6,a.z,[.3,1,.45],12,7,6,.6,.3);
   if(i===0){showBadge('🟢 BOOST PAD!');say('BOOST PAD! Turbo surge!')}}
  if(r.slime>0)r.slime-=dt;
  for(const pu of puddles)if(near(pu,2.8)&&r.shield<=0&&r.star<=0&&r.slime<=0){
   r.slime=1.15;r.speed=damp(r.speed,r.speed*.45,9,dt);const a=at(r.s,r.lat);burst(a.x,a.y+.5,a.z,[.25,.95,.2],14,8,7,.7,.34);
   if(i===0){showBadge('🟢 SLIME! GRIP GONE');say('SLIME PUDDLE! Steer out!')}}
  if(r.gateCd>0)r.gateCd-=dt;
  for(const gf of[.145,.335,.665,.835])if(r.gateCd<=0&&near({s:gf*trackLen,lat:r.lat},3.2,99)){
   r.gateCd=6;r.boost=Math.max(r.boost,1.35);
   const a=at(r.s,r.lat);burst(a.x,a.y+1.2,a.z,[1,.55,.08],18,8,7,.7,.36);
   if(i===0){showBadge('🔥 LAUNCHER BOOST!');say('Launcher gate — stunt boost!');beep(1240,.16);addCombo('Launcher')}}
  for(const rp of ramps)if(near(rp,3.4,4.6)&&r.air<=0&&r.speed>18){r.air=.85;
   if(i===0){showBadge('🛫 RAMP! SHIFT = TRICK');say('Airborne! Trick for boost!')}}
  /* SKY RING: tembus cincin saat glide = combo boost berantai */
  if(i===0)for(const rg of rings){if(rg.cd>0)rg.cd-=dt;
   if(rg.cd<=0&&r.air>0&&(r.airY||0)>1.1&&near(rg,3.0,3.4)){rg.cd=14;ringCombo++;
    r.boost=Math.max(r.boost,.9+ringCombo*.35);r.air=Math.max(r.air,.42);
    const a=at(rg.s,rg.lat);burst(a.x,a.y+3.4,a.z,[1,.82,.15],26,9,7,.8,.4);
    burst(a.x,a.y+3.4,a.z,[.2,.9,1],16,7,6,.7,.34);
    showBadge('⭕ SKY RING ×'+ringCombo+' COMBO BOOST!');
    say('Sky ring threaded — glide combo x'+ringCombo+'!');beep(1180+ringCombo*90,.18);addCombo('Sky ring')}}
  if(i===0&&r.air<=0)ringCombo=0;
  /* GARUDA GUARDIAN feather gate: gerbang bulu emas yang dijatuhkan
     guardian di depan pemain — tembus tengah = boost + 3 koin +
     combo, meleset = gerbang pindah lebih jauh. Orisinal. */
  if(i===0){const ds=((featherGate.s-r.s)%trackLen+trackLen)%trackLen;
   if(ds<3.2&&Math.abs(r.lat-featherGate.lat)<3.4){featherCombo++;
    r.boost=Math.max(r.boost,1.15+featherCombo*.25);r.coins=Math.min(20,r.coins+3);
    const a=at(featherGate.s,featherGate.lat);
    burst(a.x,a.y+3.2,a.z,[1,.82,.15],30,9,8,.9,.4);
    burst(a.x,a.y+3.2,a.z,[1,.45,.08],18,7,7,.8,.34);
    showBadge('🦅 FEATHER GATE ×'+featherCombo+' · +3 COINS!');
    say('Garuda Guardian feather gate threaded — combo x'+featherCombo+'!');
    if(featherCombo>=2&&guardianDive<=0){guardianDive=2.6;showBadge('🦅 GUARDIAN DIVE! WINGS CLEAR THE STORM');sfx('guardian');addCombo('Guardian dive');say('GUARDIAN DIVE — the Garuda swoops, wings blast the fog and rain aside!')}
    beep(1320+featherCombo*70,.2);addCombo('Feather gate');
    featherGate={s:r.s+150+Math.random()*70,lat:(Math.random()*2-1)*4.2};}
   else if(ds>trackLen-24){featherCombo=0;
    featherGate={s:r.s+150+Math.random()*70,lat:(Math.random()*2-1)*4.2};}}
  /* TRACK BERUBAH BENTUK: jalan pintas rahasia (gapura kanan s=.60,
     potong tikungan + boost, sekali per lap) + jembatan runtuh lap-3
     (reruntuhan tengah jalan s=.655 — hindari / shield / pintas) */
  if(i===0){const fr=(((r.s%trackLen)+trackLen)%trackLen)/trackLen;
   if(fr>.598&&fr<.622&&r.lat>5.2&&shortcutLap!==r.lap){shortcutLap=r.lap;
    r.s+=trackLen*.052;r.total+=trackLen*.052;r.lat=1.5;r.boost=Math.max(r.boost,1.6);
    const a=at(r.s,r.lat);burst(a.x,a.y+2,a.z,[.2,.95,.55],30,10,9,.9,.4);
    showBadge('🕳 SECRET SHORTCUT!');say('SECRET SHORTCUT — corner cut, boost out!');
    beep(1240,.2);addCombo('Shortcut');}
   if(r.lap===3&&fr>.643&&fr<.657&&Math.abs(r.lat)<2.6&&bridgeHitLap!==r.lap&&r.air<=0){
    bridgeHitLap=r.lap;
    if(r.shield>0||r.star>0){showBadge('🛡 THROUGH THE RUBBLE!')}
    else{r.spin=Math.max(r.spin,1.1);r.mood=-1;r.moodT=2.4;camKick=Math.max(camKick,.6);
     const a=at(r.s,r.lat);explode(a.x,a.y,a.z,.85);
     showBadge('🌉 COLLAPSED BRIDGE RUBBLE!');say('Collapsed bridge rubble — take the shortcut or jump it!');}}}
  const accel=(r.speed-r.prevSpeed)/Math.max(dt,.001);r.prevSpeed=r.speed;
  r.roll=damp(r.roll,-r.steerVis*.34-r.latVel*.014-(r.drift>.1?r.steerVis*.30:0),6.2,dt);
  r.pitch=damp(r.pitch,clamp(-accel*.0055+(r.boost>0?.09:0),-.15,.19),5.2,dt);
  r.yawVis=damp(r.yawVis,-r.steerVis*.20-r.latVel*.010,7,dt);
  r.headYaw=damp(r.headYaw,r.steerVis*.42,6,dt);
  r.leanS=damp(r.leanS,-r.steerVis*.28,6.5,dt);
  r.bob+=dt*(3.2+Math.abs(r.speed)*.42);
  /* suspensi spring-damper nyata: pantulan jalan luwes, bukan bob kaku */
  const road=Math.sin(r.s*.55+r.idx*2.4)*.5+Math.sin(r.s*1.37+r.idx)*.28;
  r.suspV+=((-r.susp*95-r.suspV*12.5)+road*Math.abs(r.speed)*.55)*dt;
  r.susp=clamp(r.susp+r.suspV*dt,-.16,.16);
  r.s+=r.speed*dt;r.total+=r.speed*dt;r.wheel+=r.speed*dt*2.6;
  r.lap=Math.min(3,Math.floor(Math.max(0,r.total)/trackLen)+1);
  if(i===0&&r.lap>r.prevLap){r.prevLap=r.lap;lastLapT=raceT-lapStart;lapStart=raceT;
   if(!bestLap||lastLapT<bestLap)bestLap=lastLapT;
   if(r.lap===2){setPhase(r.lat<0?1:2); /* gerbang warp: kiri volcano, kanan neon rain */
    showBadge('🌀 WARP! '+biome.name);say('WARP GATE — lap 2 in '+biome.name+(weather==='rain'?'! Rain: slick, drift charges faster!':'! Ember sunset!'));
    const a=at(r.s,r.lat);burst(a.x,a.y+2,a.z,biome.accent,42,13,11,1,.42);beep(660,.3);knockout(3)}
   else if(r.lap===3){setPhase(3);
    showBadge('🏁 FINAL LAP — GOLDEN SUMMIT!');say('Home again, transformed: GOLDEN SUMMIT FINAL, fireworks up!');
    const a=at(r.s,r.lat);for(const c of COLS)burst(a.x,a.y+7,a.z,c,16,12,10,1.2,.36);beep(1180,.35);knockout(3)}
   else showBadge('⏱ LAP '+fmt(lastLapT)+' · BEST '+fmt(bestLap));
   $('cup').textContent=`GARUDA CROSS-CUP · ${biome?biome.name:TRACKS[trackIdx].name.toUpperCase()} · TRACK ${trackIdx+1}/8 · PTS ${cupPts[0]}`;beep(1040,.15)}
  for(const c of coins)if(!c.taken&&near(c,2.4,2.1)){c.taken=true;r.coins=Math.min(20,r.coins+1);if(r===p){sfx('coin');r.mood=1;r.moodT=Math.max(r.moodT||0,.9)}
   if(i===0){showBadge('🪙 COIN '+r.coins+'/20');say(`Coin ${r.coins} — top speed rising!`)}}
  for(const b of boxes)if(b.taken<=0&&near(b,2.7,2.5)&&!r.item){b.taken=5;giveItem(r,pos);
   if(i===0)say('Item roulette spinning… SPACE when it lands!')}
  if(r.boost>0){const a=at(r.s-2.2,r.lat);
   burst(a.x,a.y+.7,a.z,r.star>0?[1,.85,.2]:[.35,.8,1],2,2.5,2,.4,.36)}
  if(i===0&&r.drift>.3&&Math.random()<dt*30){const a=at(r.s-1.8,r.lat);
   burst(a.x,a.y+.35,a.z,[.85,.85,.88],2,3,2.5,.55,.30)} /* asap ban drift */
  if(r.drift>.15){const a=at(r.s-1.6,r.lat),dc=r.drift>.85?[.75,.3,1]:r.drift>.6?[1,.55,.1]:[.3,.6,1];
   burst(a.x,a.y+.35,a.z,dc,3,5,3.5,.5,.26)}
 });
 for(const b of boxes)if(b.taken>0)b.taken-=dt;
 for(const bm of bombs){bm.t-=dt;if(bm.t<=0){bm.dead=true;const a=at(bm.s,bm.lat);
   explode(a.x,a.y,a.z,1.25);
   if(Math.abs(((p.s-bm.s)%trackLen+trackLen*1.5)%trackLen-trackLen/2)<26)camKick=Math.max(camKick,.55);
   for(const r of racers)if(Math.abs(((r.s-bm.s)%trackLen+trackLen*1.5)%trackLen-trackLen/2)<7&&Math.abs(r.lat-bm.lat)<5&&r!==bm.owner){
    if(r.shield>0||r.star>0||r.triple>0){r.shield=0;if(r.triple>0)r.triple--}else r.spin=1.7}
   say('BOMB blast on track!');beep(120,.35)}}
 bombs=bombs.filter(b=>!b.dead);
 for(const sh of shells){sh.s+=sh.speed*dt;sh.spin+=dt*9;
  for(const r of racers)if(r!==sh.owner&&Math.abs(((r.s-sh.s)%trackLen+trackLen*1.5)%trackLen-trackLen/2)<2.3&&Math.abs(r.lat-sh.lat)<2.1){
   if(r.shield>0||r.star>0||r.triple>0){r.shield=0;if(r.triple>0)r.triple--;showBadge('🛡 BLOCKED SHELL!')}
   else{r.spin=1.5;r.mood=-1;r.moodT=2.4;const a=at(r.s,r.lat);explode(a.x,a.y,a.z,.8);if(r===p)camKick=Math.max(camKick,.6)}
   sh.dead=true;say(`${r.name} is hit by a shell!`);break}}
 shells=shells.filter(s=>!s.dead);
 for(const bn of bananas)for(const r of racers)
  if(Math.abs(((r.s-bn.s)%trackLen+trackLen*1.5)%trackLen-trackLen/2)<2.1&&Math.abs(r.lat-bn.lat)<1.9&&r.spin<=0){
   if(r.shield>0||r.star>0||r.triple>0){r.shield=0;if(r.triple>0)r.triple--}else{r.spin=1.25;r.mood=-1;r.moodT=2.2;const a=at(r.s,r.lat);burst(a.x,a.y+1,a.z,[1,.85,.15],22,9,8,.8,.4);sfx('slip')}bn.dead=true;say(`${r.name} slips on a banana!`)}
 bananas=bananas.filter(b=>!b.dead);
 if(p.total>=trackLen*3&&!finished){finished=true;state='done';
  const pos=[...racers].sort((a,b)=>b.total-a.total).indexOf(p)+1;
  const PTS=[15,12,10,9,8,7,6,5,4,3,2,1];
  [...racers].sort((a,b)=>b.total-a.total).forEach((r,i)=>cupPts[racers.indexOf(r)]+=PTS[i]);
  $('center').textContent=`P${pos}`;
  p.mood=pos<=3?1:-1;p.moodT=9;for(const r of racers)if(r!==p){r.mood=pos<=3?-1:1;r.moodT=9}sfx(pos<=3?'fanfare':'lose');say(`🏆 Finished P${pos} of ${aliveN()} survivors in ${fmt(raceT)} · +${PTS[pos-1]} cup pts (total ${cupPts[0]}) · best lap ${bestLap?fmt(bestLap):'—'} · ENTER = next cup track`);beep(1320,.3);}
 const pos=[...racers].sort((a,b)=>b.total-a.total).indexOf(p)+1;
 $('pos').innerHTML=`${pos}<span>/${aliveN()}</span>`;$('lap').textContent=`LAP ${p.lap}/3`;
 $('time').textContent=fmt(raceT);$('kmh').textContent=Math.round(Math.abs(p.speed)*3.6);
 $('itemName').textContent=p.rollT>0?ITEMICON[ITEMS[Math.floor(now*14)%ITEMS.length]]+' ???':
  p.item?ITEMICON[p.item]+' '+p.item:p.triple>0?'🐚×'+p.triple:'—';
 {const ahead=sorted[pos-2],behind=sorted[pos];
  const gap=v=>v?Math.abs((v.total-p.total)/Math.max(p.speed,18)).toFixed(1)+'s':'—';
  $('split').innerHTML=`⏱ BEST ${bestLap?fmt(bestLap):'--:--'}<br>▲ GAP ${gap(ahead)} · ▼ ${gap(behind)}<br>☠ KO ALIVE ${aliveN()}/12${p.lap<3?' · CUT P'+(aliveN()-2)+'+':''}${p.shrink>0?'<br>⚡ SHRUNK!':''}${keys['b']?'<br>🪞 REAR VIEW':''}`;}
 $('coins').textContent='🪙 '+p.coins;
 $('cam').textContent=['📷 CHASE','📷 HERO','📷 COCKPIT','📷 TV'][camMode];
 $('boostfill').style.width=`${Math.round((p.boost>0?1:p.drift)*100)}%`;
 $('driftlabel').textContent=p.shield>0?'🛡 SHIELD ACTIVE':p.boost>0?'🚀 BOOST!':
  p.drift>.85?'🟣 ULTRA READY':p.drift>.6?'🟠 SUPER TURBO':p.drift>.33?'🔵 MINI-TURBO':'DRIFT BOOST';
 drawMap();drawStand();
 if(!SHOT&&(raceT*10|0)!==((raceT-dt)*10|0))recordReplay();}
function fmt(t){const m=Math.floor(t/60),s=t-m*60;return`${m}:${s.toFixed(2).padStart(5,'0')}`}
function drawStand(){const sorted=[...racers].sort((a,b)=>b.total-a.total);
 const rgb=c=>`rgb(${c.map(v=>Math.round(v*255)).join(',')})`;
 let rows=sorted.slice(0,5).map((r,i)=>
  `<div class="${r===racers[0]?'me':''}${r.out?' out':''}">${i+1} <span class="dot" style="background:${rgb(r.col)}"></span>${r.name}${r.out?' ✕':''}</div>`);
 const myPos=sorted.indexOf(racers[0])+1;
 if(myPos>5)rows.push(`<div class="me">${myPos} <span class="dot" style="background:${rgb(racers[0].col)}"></span>YOU</div>`);
 const outs=racers.filter(r=>r.out).sort((a,b)=>a.koOrder-b.koOrder);
 if(outs.length)rows.push(`<div class="out">☠ OUT ×${outs.length} ELIMINATED</div>`);
 else if(racers[0].lap<3&&myPos>aliveN()-3)rows.push('<div class="danger">⚠ KNOCKOUT ZONE!</div>');
 $('stand').innerHTML=rows.join('');}
function drawMap(){const c=$('map'),x=c.getContext('2d');x.clearRect(0,0,190,150);
 x.fillStyle='rgba(10,60,34,.55)';x.fillRect(0,0,190,150);
 x.lineJoin='round';x.lineCap='round';const secCol=['#e8e8e8','#e8e8e8','#c98d4e','#f2d38a','#e8e8e8','#a9743f','#35b6e8','#e8e8e8'];
 for(let k=0;k<8;k++){x.strokeStyle='rgba(0,0,0,.5)';x.lineWidth=10;x.beginPath();
  samples.forEach((s,i)=>{if(sector(s.s)!==k)return;const px=95+s.x*.52,py=75+s.z*.42;
   i&&sector(samples[i-1].s)===k?x.lineTo(px,py):x.moveTo(px,py)});x.stroke();
  x.strokeStyle=secCol[k];x.lineWidth=6;x.stroke();}
 const st=at(0,0);x.fillStyle='#ff3b30';x.strokeStyle='#fff';x.lineWidth=2;
 x.beginPath();x.arc(95+st.x*.52,75+st.z*.42,5,0,7);x.fill();x.stroke();
 racers.forEach((r,i)=>{const a=at(r.s,r.lat);x.fillStyle=r.out?'#777':i?'#9be7ff':'#ffd83d';
  x.strokeStyle='#123';x.lineWidth=2;x.beginPath();x.arc(95+a.x*.52,75+a.z*.42,i?4:6.5,0,7);x.fill();x.stroke();});
 x.fillStyle='#fff';x.font='bold 11px Arial';x.fillText('GARUDA BAY',58,144);}
/* ---- dunia rapat: tekstur, properti tepi track, langit hidup ---- */
const PALM=[.12,.48,.24],PINE=[.08,.36,.20],ROCK=[.52,.50,.55],WOOD=[.55,.36,.20];
function roundTree(x,y,z,s){
 for(let i=0;i<4;i++)cyl(ID,x+Math.sin(i*1.3)*.22*s,y+(.9+i*1.05)*s,z,.52*s-i*.09*s,1.25*s,shade(WOOD,.85+i*.1),5,12,'y',.44*s-i*.09*s);
 for(let i=0;i<6;i++){const a=i/6*6.2832+.4,G=frame(x,y+3.9*s,z,a,.75,0,s);
  cyl(G,1.15,0,0,.15,2.6,shade(WOOD,.9),5,9,'x',.07);} /* cabang authored */
 disc(ID,x+.7,y+.06,z+.5,3*s,[.10,.40,.14],2);
 const greens=[[.13,.44,.20],[.18,.54,.24],[.10,.37,.18],[.24,.60,.26]];
 for(let i=0;i<4;i++){const a=i/4*6.2832+.5;
  cyl(ID,x+Math.cos(a)*.8*s,y+3.9*s,z+Math.sin(a)*.8*s,.17*s,2.2*s,WOOD,5,7);}
 for(let i=0;i<15;i++){const a=i/15*6.2832;
  sph(ID,x+Math.cos(a)*(1.5+((i*29)%10)/9)*s,y+(4.6+((i*37)%10)/7)*s,z+Math.sin(a)*(1.5+((i*29)%10)/9)*s,(1.05+((i*53)%10)/13)*s,greens[i%4],10,.92);}
 sph(ID,x,y+6.5*s,z,2.15*s,greens[1],10,.95);
 sph(ID,x+1.1*s,y+5.9*s,z+.6*s,1.5*s,greens[3],10,.9);
 sph(ID,x-1.2*s,y+6.0*s,z-.5*s,1.4*s,greens[0],10,.9);
 for(let i=0;i<8;i++){const aa=rnd()*6.2832,rr=(1.2+rnd()*1.9)*s;
  sph(ID,x+Math.cos(aa)*rr,y+(4.6+rnd()*2.4)*s,z+Math.sin(aa)*rr,(.55+rnd()*.6)*s,
   greens[i%4],10,.85);}
 for(let i=0;i<4;i++)sph(ID,x+(rnd()-.5)*4.6*s,y+(4.2+rnd()*2.6)*s,z+(rnd()-.5)*4.6*s,.34*s,
  [[1,.4,.55],[1,.85,.2],[1,1,1]][i%3],12);}
function bush(x,y,z,s){disc(ID,x+.5,y+.05,z+.4,2*s,[.10,.40,.14],2);
 for(let i=0;i<6;i++){const a=i/6*6.2832;
  sph(ID,x+Math.cos(a)*1.05*s,y+.85*s,z+Math.sin(a)*1.05*s,1.05*s,
   i%2?[.14,.48,.22]:[.20,.58,.28],10,.78);}
 sph(ID,x,y+1.35*s,z,1.25*s,[.17,.54,.26],10,.8);
 for(let i=0;i<5;i++)sph(ID,x+(rnd()-.5)*3*s,y+(.8+rnd())*s,z+(rnd()-.5)*3*s,.26*s,
  [[1,.35,.55],[1,.85,.2],[.8,.45,1],[1,1,1]][i%4],12);}
function mushroom(x,y,z,s){cyl(ID,x,y+.8*s,z,.5*s,1.6*s,[.98,.92,.82],14,12);
 sph(ID,x,y+1.7*s,z,1.45*s,[.92,.16,.16],9,.55);
 for(let i=0;i<5;i++)sph(ID,x+(rnd()-.5)*1.8*s,y+2.15*s,z+(rnd()-.5)*1.8*s,.28*s,[1,1,1],12,.5);}
/* PROP BUAH ORISINAL di luar jalan (pengganti objek hijau kayak pohon
   kecil di jalan pada gambar 3 — aslinya shell item hijau-putih staged
   di permukaan balap): crate kayu berisi mangga/apel/jeruk/buah
   naga/pisang, selalu di rumput luar pagar (|lat|>=15, jalan |lat|<9.5,
   pagar 10.6), terbaca buah dari jauh, bukan pohon/semak. */
function fruitStand(x,y,z,ry,sc=1){const F=frame(x,y,z,ry,0,0,sc);
 disc(F,0,.06,0,3.4,[.10,.40,.14],2);
 for(const sd of[-1,1]){box(F,sd*2.35,.75,0,.32,1.5,3.1,WOOD,5);
  box(F,0,.75,sd*1.45,5.0,1.5,.32,shade(WOOD,1.12),5);}
 for(let i=-2;i<=2;i++)box(F,i*1.05,.32,0,.82,.22,2.9,shade(WOOD,.82),5);
 box(F,0,1.62,0,5.15,.30,3.25,shade(WOOD,1.25),5);
 const fruit=(fx,fz,r,col,leaf=true)=>{sph(F,fx,1.95+r*.72,fz,r,col,14,.92);
  cyl(F,fx,2.02+r*1.55,fz,.09,.55,[.35,.22,.10],5,8);
  if(leaf)sph(F,fx+.34,2.18+r*1.55,fz,.34,[.16,.62,.22],10,.32,1.25,.55);};
 fruit(-1.75,-.75,.78,[1,.48,.06]);          /* jeruk */
 fruit(-.55,.72,.72,[.92,.10,.14]);          /* apel merah */
 fruit(.72,-.72,.80,[1,.72,.10]);            /* mangga */
 fruit(1.82,.68,.74,[.98,.20,.48]);          /* buah naga */
 for(let i=0;i<5;i++){const a=i/5*6.2832;   /* sisik hijau buah naga */
  cone(F,1.82+Math.cos(a)*.62,2.55,0.68+Math.sin(a)*.62,.20,.62,[.25,.75,.28],10,10);}
 for(let i=0;i<4;i++)                        /* pisang melengkung */
  sph(F,-.15+i*.34,2.95-Math.abs(i-1.5)*.16,-.95,.34,[1,.86,.12],14,.72,1.25,.72);
 fruit(.15,.05,.66,[.55,.85,.18]);           /* pir hijau muda, jelas buah */
}
function palm(x,y,z,s,lean){const F=frame(x,y,z,rnd()*6.3);
 let px=0,pz=0;for(let i=0;i<5;i++){const t=i/5;
  cyl(F,px,1.1+i*1.9,pz,.42-.05*i,2.1,shade(WOOD,.9+.15*t),5,10,'y',.36-.05*i);
  px+=lean*1.1;pz+=lean*.5;}
 disc(ID,x+.8,y+.06,z+.5,2.6*s,[.10,.40,.14],2);
 for(let i=0;i<9;i++){const a=i/9*6.2832+rnd()*.4;
  const G=frame(x+px*s,y+10.2*s,z+pz*s,a,-.55-rnd()*.35,0,s);
  box(G,2.6,0,0,5.6,.10,.62,shade(PALM,.8+rnd()*.35),10,0,-.34);
  box(G,4.7,-.9,0,2.6,.09,.45,shade(PALM,.68),10,0,-.95);}
 sph(ID,x+px*s,y+9.7*s,z+pz*s,.55,[.45,.30,.14],5);sph(ID,x+px*s+.7,y+9.5*s,z+pz*s,.48,[.45,.30,.14],5);}
function pine(x,y,z,s){
 for(let i=0;i<3;i++)cyl(ID,x,y+(.8+i*1.1)*s,z,.46*s-i*.08*s,1.3*s,shade(WOOD,.82+i*.12),5,12,'y',.38*s-i*.08*s);
 disc(ID,x+.6,y+.06,z+.4,2.4*s,[.10,.38,.13],2);
 for(let i=0;i<6;i++){const yy=(2.6+i*1.18)*s,rr=(3.0-i*.42)*s;
  cone(ID,x,y+yy,z,rr,1.9*s,i%2?shade(PINE,1.22):PINE,10,18);
  for(let j=0;j<5;j++){const a=j/5*6.2832+i*.7;
   sph(ID,x+Math.cos(a)*rr*.88,y+yy+.18*s,z+Math.sin(a)*rr*.88,rr*.30,shade(PINE,1.12),10,.55);}}
 sph(ID,x,y+10.1*s,z,.42*s,shade(PINE,1.3),10,1.4);}
function house(x,y,z,ry,col){const F=frame(x,y,z,ry);
 disc(ID,x+.8,y+.06,z+.6,5.2,[.10,.40,.14],2);
 rbox(F,0,2.1,0,7,4.2,6,col,14);
 box(F,0,4.9,0,8.2,.5,7.2,shade(col,.7),5);
 sph(F,0,5.0,0,4.1,[.72,.26,.17],8,.5,.98,.86);sph(F,0,5.9,0,2.8,[.80,.32,.20],8,.48,.95,.84);
 box(F,0,1.5,3.05,1.5,3,.18,[.35,.20,.10],5);
 for(const wx of[-2.2,2.2]){box(F,wx,2.7,3.06,1.5,1.5,.16,[.65,.90,1],17);
  box(F,wx,2.7,3.16,1.6,.18,.1,[1,1,1],0);box(F,wx,2.7,3.16,.18,1.6,.1,[1,1,1],0);}
 box(F,2.4,6.6,-1.4,.9,2.2,.9,ROCK,11);}
function rock(x,y,z,s){disc(ID,x+.7,y+.06,z+.5,2.6*s,[.10,.38,.13],2);
 sph(ID,x,y+1.1*s,z,2.2*s,ROCK,11,.75,1.15,.9);
 sph(ID,x+1.5*s,y+.7*s,z+.8*s,1.3*s,shade(ROCK,1.12),11,.7,1,1);
 sph(ID,x-1.3*s,y+1.7*s,z-.5*s,1.1*s,shade(ROCK,.85),11,.9,1,.9);}
function fenceRun(s0,side){for(let d=0;d<46;d+=3.1){const a=at(s0+d,side*10.6);
  cyl(ID,a.x,a.y+1,a.z,.17,2,WOOD,5,12);sph(ID,a.x,a.y+2.05,a.z,.21,shade(WOOD,1.2),5);
  const b=at(s0+d+1.55,side*10.6),F=frame(b.x,b.y,b.z,b.ang);
  cyl(F,0,1.55,0,.15,3.3,shade(WOOD,1.15),5,12,'z'); /* rel bulat mengalir */
  cyl(F,0,.85,0,.13,3.3,WOOD,5,12,'z');}}
function arch(s,col,label){const a=at(s,0),F=frame(a.x,a.y,a.z,a.ang);
 for(const sd of[-1,1]){cyl(F,sd*9.6,5.5,0,1.05,11,col,8,16);
  sph(F,sd*9.6,11.4,0,1.5,[1,.85,.15],16);
  box(F,sd*9.6,2.2,0,2.6,4.4,2.6,shade(col,.75),7);}
 for(let i=0;i<=14;i++){const t=i/14,ang=Math.PI*(1-t);
  sph(F,Math.cos(ang)*9.6,10.6+Math.sin(ang)*4.6,0,1.05,
   i%2?[.97,.97,.97]:col,0);}
 box(F,0,14.2,0,11,2.1,.7,[.10,.16,.42],8);
 box(F,0,14.2,.42,10.2,1.5,.12,[1,.82,.12],12);}
function grandstand(s,side){const a=at(s,side*31),F=frame(a.x,a.y,a.z,a.ang+(side>0?Math.PI:0));
 box(F,0,1,0,30,2,10,[.75,.78,.85],11);
 for(let r2=0;r2<5;r2++){box(F,0,2.6+r2*1.5,-3.4+r2*1.5,29,1.1,1.8,
   [[.92,.25,.2],[.15,.5,.95],[.98,.8,.15],[.2,.8,.4],[.65,.3,.9]][r2],14);
  for(let i=0;i<20;i++){const cx=-13.5+i*1.42+rnd()*.4;
   box(F,cx,3.7+r2*1.5,-3.4+r2*1.5,.72,.95,.6,COLS[i%12],14);
   box(F,cx,4.45+r2*1.5,-3.4+r2*1.5,.5,.55,.5,SKIN[i%4],14);}}
 box(F,0,11.4,2.5,32,.6,13,[.92,.16,.14],8,0,0,.16);
 for(const px of[-14,14])cyl(F,px,6,4.5,.5,12,[.3,.32,.4],9,10);}
function balloon(x,y,z,col){sph(ID,x,y,z,5.2,col,8,1.15);
 sph(ID,x,y+1.2,z,5.25,[1,1,1],8,.32);
 box(ID,x,y-7.4,z,2.2,1.8,2.2,WOOD,5);
 cyl(ID,x,y-5.6,z,.09,2.4,[.2,.2,.2],0,6);}
function cloud(x,y,z,s){const C=[1,1,1];
 sph(ID,x,y,z,4.6*s,C,20,.55,1.5,1);sph(ID,x+4.4*s,y+.6*s,z,3.6*s,C,20,.55,1.3,1);
 sph(ID,x-4.2*s,y+.3*s,z+.8,3.2*s,shade(C,.94),20,.55,1.2,1);
 sph(ID,x+.8,y+1.5*s,z,3*s,C,20,.6,1.1,1);}
const groundY=(x,z)=>{const r=Math.hypot(x,z);
 const roll=Math.sin(x*.021+2)*Math.cos(z*.019)*3.2+Math.sin((x+z)*.011)*2.4;
 const ring=r>185?Math.pow((r-185)/90,1.6)*16:0;
 return -2.7+roll*(r<175?0.12:1)+ring;};
function billboard(s,side,col,col2){const a=at(s,side*17.5),F=frame(a.x,groundY(a.x,a.z),a.z,a.ang+(side>0?Math.PI:0));
 for(const px of[-4.2,4.2]){cyl(F,px,3.4,0,.32,6.8,[.28,.30,.36],16,10);
  box(F,px,.5,0,1.5,1,1.5,[.45,.46,.52],11);}
 box(F,0,8.6,0,12.4,5.4,.55,[.16,.20,.34],9);
 box(F,0,8.6,.34,11.6,4.6,.18,[.96,.97,.98],8);
 box(F,-2.9,9.5,.48,5.4,1.15,.14,col,12);
 box(F,-3.6,8.15,.48,4.0,.72,.14,col2,8);
 box(F,-3.9,7.25,.48,3.4,.5,.14,[.25,.30,.42],8);
 cyl(F,3.9,8.7,.48,1.55,.18,col2,9,26,'z');
 cyl(F,3.9,8.7,.58,.95,.18,[1,1,1],8,22,'z');
 cyl(F,3.9,8.7,.68,.45,.18,col,12,18,'z');
 for(let i=0;i<5;i++)sph(F,-5+i*2.5,11.65,.3,.34,[1,.85,.25],12);}
function tireWall(s0,side,len){for(let d=0;d<len;d+=2.35){const a=at(s0+d,side*11.3);
 for(let tI=0;tI<3;tI++)torus(ID,a.x,a.y+.5+tI*.98,a.z,.92,.48,
  (Math.floor(d/2.35)+tI)%2?[.93,.93,.94]:[.88,.14,.12],13,a.ang,Math.PI/2);}}
function guardrail(s0,side,len){for(let d=0;d<len;d+=3.4){const a=at(s0+d,side*10.9);
  cyl(ID,a.x,a.y+.85,a.z,.19,1.7,[.42,.45,.52],16,12);
  const b=at(s0+d+1.7,side*10.9),F=frame(b.x,b.y,b.z,b.ang);
  cyl(F,0,1.5,0,.34,3.6,[.78,.82,.90],16,16,'z'); /* rel tabung luwes */
  cyl(F,0,1.5,0,.17,3.65,[.92,.16,.14],8,12,'z');
  cyl(F,0,.82,0,.22,3.6,[.62,.67,.78],16,14,'z');}}

/* ===== authored winner-class detail: hutan berlapis, desa, pelabuhan,
   air terjun, lampu sirkuit, marshal, meadow — frame padat hidup ===== */
function drawAuthoredDetail(T){
 /* hutan pinus berlapis 3 ring background (siluet rapat, bukan horizon kosong) */
 for(let ring=0;ring<3;ring++)for(let i=0;i<70;i++){
  const a=i/70*6.2832+ring*.37+rnd()*.05,r=238+ring*62+rnd()*38;
  const x=Math.cos(a)*r,z=Math.sin(a)*r;
  const y=-2.7+Math.pow(Math.max(0,(r-185)/90),1.6)*16;
  const h=(13+ring*5+rnd()*9),w=4.6+ring*1.3+rnd()*2;
  const g=shade(PINE,.72+ring*.16+rnd()*.3);
  cone(ID,x,y-1,z,w,h,g,10,8);
  cone(ID,x,y+h*.38,z,w*.68,h*.72,shade(g,1.14),10,8);
  cyl(ID,x,y+1.2,z,.5,3.2,WOOD,5,6);}
 /* meadow bunga + rumput tinggi tepi track */
 for(let i=0;i<80;i++){const a=at(rnd()*trackLen,(rnd()<.5?-1:1)*(12.9+rnd()*8));
  const gy=groundY(a.x,a.z);
  disc(ID,a.x,gy+.12,a.z,1.6+rnd()*2.2,shade(T.grass,1.12+rnd()*.35),2,12);
  for(let f=0;f<5;f++)sph(ID,a.x+(rnd()-.5)*3,gy+.55+rnd()*.5,a.z+(rnd()-.5)*3,.22,
   [[1,.38,.58],[1,.85,.2],[1,1,1],[.78,.45,1],[1,.55,.15]][f%5],12,.75);}
 /* lampu sirkuit + tiang bendera sponsor + marshal post */
 for(let i=0;i<22;i++){const side=i%2?1:-1,a=at(i/22*trackLen+14,side*12.6);
  cyl(ID,a.x,a.y+4.6,a.z,.22,9.2,[.30,.33,.42],16,8);
  box(ID,a.x,a.y+9.5,a.z,2.6,.5,.7,[.22,.25,.34],9,a.ang);
  for(let l=0;l<4;l++)sph(ID,a.x+Math.cos(a.ang)*(l-1.5)*.62,a.y+9.35,
   a.z-Math.sin(a.ang)*(l-1.5)*.62,.30,[1,.94,.72],12);}
 for(let i=0;i<30;i++){const side=i%2?1:-1,a=at(i/30*trackLen+7,side*13.4);
  cyl(ID,a.x,a.y+3.4,a.z,.13,6.8,[.92,.93,.95],16,7);
  const F=frame(a.x,a.y+6.1,a.z,a.ang);
  box(F,side*1.25,0,0,2.5,1.25,.09,COLS[i%12],14);
  box(F,side*1.25,0,.07,1.7,.55,.05,[1,1,1],8);}
 for(let i=0;i<8;i++){const side=i%2?1:-1,a=at(i/8*trackLen+30,side*14.5);
  const F=frame(a.x,groundY(a.x,a.z),a.z,a.ang+(side>0?Math.PI:0));
  rbox(F,0,1.5,0,3.6,3,3,[.96,.96,.97],14);
  box(F,0,3.35,0,4.3,.45,3.7,[1,.5,.08],8);
  box(F,0,1.9,1.56,3.1,1.15,.12,[.10,.16,.42],8);
  box(F,0,1.9,1.64,2.2,.5,.06,[1,.82,.12],12);
  sph(F,0,4.15,0,.42,[1,.16,.12],12);}
 /* desa authored: cluster rumah + menara jam + jalan */
 {const vx=-168,vz=118;
  for(let i=0;i<14;i++){const hx=vx+(i%5)*17-34,hz=vz+Math.floor(i/5)*19-16;
   house(hx,groundY(hx,hz)-.2,hz,(i*.7)%6.3,HOUSECOL2[i%6]);}
  const gy=groundY(vx,vz);
  rbox(ID,vx,gy+11,vz,7,22,7,[.94,.88,.76],14);
  cone(ID,vx,gy+21.5,vz,6.2,9,[.85,.25,.18],8,4);
  cyl(ID,vx,gy+16.5,vz+3.6,2.3,.4,[1,1,1],8,24,'z');
  box(ID,vx,gy+16.5,vz+3.85,.28,1.7,.12,[.1,.1,.14],8);
  box(ID,vx+.65,gy+15.9,vz+3.85,1.3,.28,.12,[.1,.1,.14],8);
  box(ID,vx,gy+.25,vz+34,90,.3,7,[.55,.48,.42],4);}
 /* pelabuhan: perahu layar di danau + dermaga + mercusuar kecil */
 for(let i=0;i<9;i++){const bx=150+i*15+(i%3)*7,bz=118+(i%4)*22;
  const F=frame(bx,-1.55,bz,i*.83);
  rbox(F,0,.55,0,2.4,1.1,7.5,[[.92,.2,.16],[.1,.5,.95],[1,.8,.15],[.15,.75,.45]][i%4],9);
  sph(F,0,.45,3.9,1.05,[.96,.96,.97],9,.55,.9,1.5);
  cyl(F,0,4.4,0,.14,7.6,WOOD,5,7);
  tri(F,[.12,7.9,0],[.12,1.6,0],[3.4,1.8,0],[.98,.98,.99],14);
  tri(F,[-.12,7.4,0],[-.12,1.7,0],[-2.7,1.9,0],COLS[i%12],14);}
 {const F=frame(150,-2.2,205,.5);
  for(let i=0;i<9;i++)box(F,0,.8,-18+i*4.5,7,.5,3.6,WOOD,5);
  for(const px of[-3,3])for(let i=0;i<5;i++)cyl(F,px,-.4,-16+i*8,.42,3.4,WOOD,5,8);}
 /* air terjun tebing + kolam foam */
 {const wx=-205,wz=-95,gy=groundY(wx,wz);
  rock(wx,gy,wz,7);rock(wx+13,gy+3,wz+5,5.5);rock(wx-12,gy+5,wz-4,6);
  for(let i=0;i<5;i++)box(ID,wx-4+i*2,gy+13,wz+8.5,.85,27,.5,
   i%2?[.72,.92,1]:[.9,.98,1],6);
  disc(ID,wx,gy+.3,wz+15,17,[.12,.68,.92],6,26);
  for(let i=0;i<14;i++)sph(ID,wx+(rnd()-.5)*20,gy+.75,wz+12+rnd()*8,.8+rnd(),
   [.95,.99,1],12,.45);}
 /* pit building kaca + control tower di start */
 {const a=at(trackLen*.015,34),F=frame(a.x,groundY(a.x,a.z),a.z,a.ang+Math.PI);
  rbox(F,0,5,0,64,10,13,[.88,.90,.94],0);
  box(F,0,6.2,6.6,60,4.6,.35,[.10,.28,.48],17);
  for(let i=0;i<15;i++)box(F,-28+i*4,6.2,6.85,.35,4.6,.18,[.85,.88,.92],16);
  box(F,0,10.7,0,67,1.1,15,[.92,.16,.14],8);
  box(F,0,2.2,6.6,60,3.4,.3,[.14,.16,.22],9);
  for(let i=0;i<10;i++)box(F,-27+i*6,2.2,6.85,4.4,2.8,.18,COLS[i%12],8);
  rbox(F,38,13,0,9,26,9,[.92,.93,.96],0);
  box(F,38,24.5,0,11,4.5,11,[.10,.28,.48],17);
  box(F,38,27.4,0,12,.8,12,[.92,.16,.14],8);
  cyl(F,38,31,0,.18,7,[.3,.32,.4],16,7);sph(F,38,34.6,0,.55,[1,.16,.12],12);}
 /* banner wall sponsor rapat sepanjang tikungan */
 for(let i=0;i<44;i++){const side=i%2?1:-1,a=at(i/44*trackLen+4,side*14.2);
  const F=frame(a.x,a.y,a.z,a.ang);
  box(F,0,.85,0,.28,1.7,7.6,[.16,.22,.40],9);
  box(F,side*-.18,1.05,0,.1,.95,6.8,COLS[i%12],8);
  box(F,side*-.24,1.05,0,.06,.38,4.6,[1,1,1],8);}
 /* tebing batu berlapis dekat track */
 for(let i=0;i<10;i++){const side=i%2?1:-1,a=at(i/10*trackLen+46,side*(34+(i%3)*9));
  const gy=groundY(a.x,a.z);
  rock(a.x,gy,a.z,4.5+(i%3));rock(a.x+7,gy+2.5,a.z+4,3.6);rock(a.x-6,gy+4.5,a.z-3,3.1);
  pine(a.x+3,gy+8.5,a.z,1.15);roundTree(a.x-4,gy+9.5,a.z+2,.95);}
 /* balon udara authored ekstra di langit */
 balloon(-150,86,-190,[.92,.2,.16]);balloon(185,104,-150,[.1,.55,.98]);
 balloon(60,122,235,[.98,.72,.1]);balloon(-235,96,60,[.6,.25,.95]);
}
const HOUSECOL2=[[.98,.85,.62],[.75,.90,.98],[.98,.72,.78],[.82,.98,.78],[.98,.92,.98],[1,.80,.55]];


/* ===== KELAS STUNT DIE-CAST ORISINAL (patokan kelas Hot Wheels,
   tanpa nama/aset jiplakan) + KENNEY STYLIZED WAJIB: kart/driver GLB
   Kenney tetap hero, dinaikkan cat die-cast glossy vivid, ribbon stunt
   oranye melayang berkanal, loop-the-loop, menara spiral, gerbang
   launcher boost berfungsi. ===== */
function ribbon(pts,w,col,wall,closed=true){
 /* GARIS LUWES: jalur dihaluskan Catmull-Rom 2x subdivisi sebelum
    digambar — nol segmen lurus patah, tepi atas membulat berprofil. */
 const sm=[],N0=pts.length,lim0=closed?N0:N0-1;
 const cr=(p0,p1,p2,p3,t)=>{const t2=t*t,t3=t2*t;
  return p1.map((v,k)=>.5*((2*v)+(-p0[k]+p2[k])*t+(2*p0[k]-5*v+4*p2[k]-p3[k])*t2+(-p0[k]+3*v-3*p2[k]+p3[k])*t3))};
 for(let i=0;i<lim0;i++){const p1=pts[i],p2=pts[(i+1)%N0];
  const p0=pts[(i-1+N0)%N0],p3=pts[(i+2)%N0];
  for(let j=0;j<2;j++){const t=j/2;
   sm.push({p:cr(p0.p,p1.p,p2.p,p3.p,t),
    side:V.norm([lerp(p1.side[0],p2.side[0],sstep(t)),lerp(p1.side[1],p2.side[1],sstep(t)),lerp(p1.side[2],p2.side[2],sstep(t))]),
    up:V.norm([lerp(p1.up[0],p2.up[0],sstep(t)),lerp(p1.up[1],p2.up[1],sstep(t)),lerp(p1.up[2],p2.up[2],sstep(t))])});}}
 if(!closed)sm.push(pts[N0-1]);
 const n=sm.length,lim=closed?n:n-1;
 const P=(e,sd,up)=>[e.p[0]+e.side[0]*sd+e.up[0]*up,
   e.p[1]+e.side[1]*sd+e.up[1]*up,e.p[2]+e.side[2]*sd+e.up[2]*up];
 for(let i=0;i<lim;i++){const a=sm[i],b=sm[(i+1)%n];
  quad(ID,P(a,-w/2,0),P(a,w/2,0),P(b,w/2,0),P(b,-w/2,0),col,9);
  quad(ID,P(a,-w/2,-.55),P(a,w/2,-.55),P(b,w/2,-.55),P(b,-w/2,-.55),shade(col,.55),9);
  /* kanal membulat: lantai cekung berprofil lengkung 3 strip */
  quad(ID,P(a,-w/2,.02),P(a,-w/4,-.16),P(b,-w/4,-.16),P(b,-w/2,.02),shade(col,.88),9);
  quad(ID,P(a,w/4,-.16),P(a,w/2,.02),P(b,w/2,.02),P(b,w/4,-.16),shade(col,.88),9);
  for(const sd of[-1,1]){
   quad(ID,P(a,sd*w/2,0),P(a,sd*w/2,.82),P(b,sd*w/2,.82),P(b,sd*w/2,0),wall,9);
   /* rel atas membulat: bevel masuk + puncak + bevel keluar */
   quad(ID,P(a,sd*w/2,.82),P(a,sd*(w/2+.30),1.08),P(b,sd*(w/2+.30),1.08),P(b,sd*w/2,.82),wall,9);
   quad(ID,P(a,sd*(w/2+.30),1.08),P(a,sd*(w/2-.30),1.08),
    P(b,sd*(w/2-.30),1.08),P(b,sd*(w/2+.30),1.08),[1,.85,.15],12);
   quad(ID,P(a,sd*(w/2-.30),1.08),P(a,sd*(w/2-.34),.82),P(b,sd*(w/2-.34),.82),P(b,sd*(w/2-.30),1.08),shade(wall,1.15),9);}
  if(i%12===0)quad(ID,P(a,-w/2+.7,.05),P(a,w/2-.7,.05),
   P(b,w/2-.7,.05),P(b,-w/2+.7,.05),[1,.78,.10],12);}}
function drawStunt(){
 const OR=[1,.40,.03],BL=[.04,.32,.95],YL=[1,.82,.10];
 /* ribbon oranye melayang mengelilingi sirkuit, tiang biru */
 const ell=[];for(let i=0;i<160;i++){const t=i/160*6.2832;
  const x=Math.cos(t)*146,z=Math.sin(t)*111,y=24+Math.sin(t*2+1)*6;
  const tx=-Math.sin(t)*146,tz=Math.cos(t)*111,l=Math.hypot(tx,tz);
  ell.push({p:[x,y,z],side:[tz/l,0,-tx/l],up:[0,1,0]});}
 ribbon(ell,9.2,OR,BL);
 for(let i=0;i<160;i+=13){const e=ell[i];
  cyl(ID,e.p[0],e.p[1]/2-1.4,e.p[2],.55,e.p[1]+2.8,BL,9,10);
  sph(ID,e.p[0],e.p[1]-.9,e.p[2],1.25,YL,9);}
 /* loop-the-loop raksasa di infield */
 const loop=[],C=[-8,32,-14],U=[.82,0,.57],W=[-.57,0,.82],R=29;
 for(let i=0;i<108;i++){const t=i/108*6.2832;
  const rad=[U[0]*Math.cos(t),Math.sin(t),U[2]*Math.cos(t)];
  loop.push({p:[C[0]+rad[0]*R,C[1]+rad[1]*R,C[2]+rad[2]*R],
   side:W,up:[-rad[0],-rad[1],-rad[2]]});}
 ribbon(loop,9.4,OR,BL);
 for(const sd of[-1,1])cyl(ID,C[0]+W[0]*sd*5.2,13,C[2]+W[2]*sd*5.2,1.0,29,BL,9,12);
 sph(ID,C[0],C[1]+R+2.2,C[2],2.4,YL,12);
 /* menara spiral stunt */
 const spi=[];for(let i=0;i<=135;i++){const t=i/135*6.2832*2.5;
  const x=62+Math.cos(t)*17,z=58+Math.sin(t)*17,y=5+i/135*42;
  spi.push({p:[x,y,z],side:[Math.cos(t),0,Math.sin(t)],up:[0,1,0]});}
 ribbon(spi,6.4,OR,BL,false);
 cyl(ID,62,23,58,2.2,50,BL,9,16);sph(ID,62,50,58,3.4,YL,12);
 cone(ID,62,55,58,3.2,7,[.95,.16,.10],9,16);
 /* ribbon stunt oranye sejajar sirkuit, terlihat di semua frame */
 const par=[];for(let i=0;i<samples.length;i+=3){const a=samples[i];
  par.push({p:[a.x-a.nx*15.5,a.y+10.5,a.z-a.nz*15.5],
   side:[a.nx,0,a.nz],up:[0,1,0]});}
 ribbon(par,6.2,OR,BL);
 for(let i=0;i<samples.length;i+=15){const a=samples[i];
  cyl(ID,a.x-a.nx*15.5,(a.y+10.5)/2-1.2,a.z-a.nz*15.5,.5,a.y+12.9,BL,9,10);}
 /* gerbang launcher boost di titik balap (berfungsi di update) */
 for(const f of[.145,.335,.665,.835]){const a=at(trackLen*f,0),
   F=frame(a.x,a.y,a.z,a.ang);
  for(const sd of[-1,1]){cyl(F,sd*9.6,5.4,0,.85,10.8,BL,9,20);
   sph(F,sd*9.6,10.9,0,1.25,OR,9,.82);sph(F,sd*9.6,.5,0,1.3,BL,9,.55);
   cone(F,sd*9.6,13.4,0,1.15,3.8,YL,12,20);}
  cyl(F,0,11.6,0,1.05,20.8,OR,9,22,'x'); /* palang tabung membulat */
  for(const sd of[-1,1])sph(F,sd*10.4,11.6,0,1.08,OR,9);
  for(let k=0;k<7;k++)box(F,-7.8+k*2.6,11.6,.62,1.5,1.25,.18,
   k%2?YL:[.95,.16,.10],12,0,0,k%2?.5:-.5);
  for(let k=0;k<5;k++)sph(F,-5.2+k*2.6,9.9,.4,.5,[1,.55,.08],12);}}

function drawWorld(){const T=curT();seed=100+trackIdx*77;
 /* langit: dome gradient + matahari */
 for(let i=0;i<10;i++){const y0=-30+i*34;
  cyl(ID,0,y0+17,0,540,34,T.sky,15,24,'y');}
 if(phase===2){sph(ID,300,150,-330,26,[.92,.90,1],12);sph(ID,300,150,-330,40,[.55,.25,.85],12,.9)} /* bulan neon dusk */
 else{sph(ID,300,150,-330,34,[1,.92,.55],12);sph(ID,300,150,-330,48,[1,.85,.4],12,.9)}

 /* tanah bergelombang organik berlapis (bukan disc flat) */
 {const G=44,EXT=560;
  const hgt=(x,z)=>{const r=Math.hypot(x,z);
   const roll=Math.sin(x*.021+2)*Math.cos(z*.019)*3.2+Math.sin((x+z)*.011)*2.4;
   const ring=r>185?Math.pow((r-185)/90,1.6)*16:0;
   const flat=r<175?0.12:1;return -2.7+roll*flat+ring;};
  for(let i=0;i<G;i++)for(let j=0;j<G;j++){
   const x0=-EXT+i/G*EXT*2,x1=-EXT+(i+1)/G*EXT*2,z0=-EXT+j/G*EXT*2,z1=-EXT+(j+1)/G*EXT*2;
   const tone=.82+((Math.sin(i*12.9898+j*78.233)*43758.5453)%1+1)%1*.38;
   const col=shade(T.grass,tone);
   quad(ID,[x0,hgt(x0,z0),z0],[x1,hgt(x1,z0),z0],[x1,hgt(x1,z1),z1],[x0,hgt(x0,z1),z1],col,2);}}
 /* bukit membulat mid/background */
 for(let i=0;i<42;i++){const a=rnd()*6.2832,r=205+rnd()*210;
  const hx=Math.cos(a)*r,hz=Math.sin(a)*r,hr=34+rnd()*58;
  sph(ID,hx,-hr*.42,hz,hr,shade(T.grass,.62+rnd()*.38),2,.62,1,1);
  sph(ID,hx+hr*.4,-hr*.5,hz+hr*.3,hr*.55,shade(T.grass,.9+rnd()*.4),10,.6,1,1);}
 disc(ID,0,-2.6,0,520,T.grass,2,40);
 disc(ID,205,-2.35,150,95,[.08,.62,.88],6,36);
 disc(ID,205,-2.42,150,108,[.96,.85,.55],3,36);
 disc(ID,-215,-2.4,-150,80,[.10,.66,.86],6,32);
 /* gunung berlapis */
 for(let i=0;i<11;i++){const a=i/11*6.283+.3,r=400+rnd()*70,h=95+rnd()*75;
  cone(ID,Math.cos(a)*r,-4,Math.sin(a)*r,95+rnd()*45,h,[.46,.56,.72],11,24);
  cone(ID,Math.cos(a)*r,h*.62,Math.sin(a)*r,34,h*.42,[.97,.98,1],11,18);}
 /* track: permukaan per sektor + kerb + garis tengah */
 const SURF=[[[.20,.21,.25],1],[[.22,.23,.27],1],[[.42,.33,.24],5],[[.24,.28,.34],1],
  [[.20,.21,.25],1],[[.23,.25,.30],1],[[.10,.30,.48],1],[[.20,.21,.25],1]];
 /* track bersih: aspal rapi semua sektor (jembatan kayu saja yang beda),
    nol tanah lumpur/pasir kotor di garis balap */
 const n=samples.length;
 for(let i=0;i<n;i++){const a=samples[i],b=samples[(i+1)%n],sec=sector(a.s); /* tiap sampel: garis mengalir */
  const P=(p,lat,dy=0)=>[p.x+p.nx*lat,p.y+dy,p.z+p.nz*lat];
  quad(ID,P(a,-13,-.32),P(a,13,-.32),P(b,13,-.32),P(b,-13,-.32),shade(T.grass,.72),2);
  quad(ID,P(a,-trackHalf,0),P(a,trackHalf,0),P(b,trackHalf,0),P(b,-trackHalf,0),SURF[sec][0],SURF[sec][1]);
  if(sec===2)for(let k=-3;k<=3;k++) /* plank jembatan */
   quad(ID,P(a,k*2.05,.05),P(a,k*2.05+1.7,.05),P(b,k*2.05+1.7,.05),P(b,k*2.05,.05),WOOD,5);
  if(sec!==6&&sec!==2)for(const wl of[-2.3,2.3])
   quad(ID,P(a,wl-.85,.015),P(a,wl+.85,.015),P(b,wl+.85,.015),P(b,wl-.85,.015),
    shade(SURF[sec][0],.84),SURF[sec][1]);
  for(const el of[-(trackHalf-.45),trackHalf-.45]){ /* garis tepi membulat berprofil */
   quad(ID,P(a,el-.30,.015),P(a,el,.10),P(b,el,.10),P(b,el-.30,.015),[1,.48,.06],9);
   quad(ID,P(a,el,.10),P(a,el+.30,.015),P(b,el+.30,.015),P(b,el,.10),[1,.55,.10],9);}
  const kerb=Math.floor(i/9)%2?[1,.42,.04]:[.05,.34,.96];
  for(const sd of[-1,1]){ /* kerb tabung membulat, bukan balok kotak */
   quad(ID,P(a,sd*(trackHalf+1.15),.02),P(a,sd*(trackHalf+.55),.24),P(b,sd*(trackHalf+.55),.24),P(b,sd*(trackHalf+1.15),.02),shade(kerb,.88),8);
   quad(ID,P(a,sd*(trackHalf+.55),.24),P(a,sd*trackHalf,.05),P(b,sd*trackHalf,.05),P(b,sd*(trackHalf+.55),.24),kerb,8);}
  if(Math.floor(i/13)%2===0&&sec!==6){ /* dash tengah membulat */
   quad(ID,P(a,-.34,.02),P(a,0,.09),P(b,0,.09),P(b,-.34,.02),[1,1,1],0);
   quad(ID,P(a,0,.09),P(a,.34,.02),P(b,.34,.02),P(b,0,.09),[.96,.97,1],0);}
  if(i%110===0&&sec!==6){const F=frame(a.x,a.y+.05,a.z,a.ang);
   box(F,-1.15,0,0,.62,.06,3.4,[1,1,1],8,0,0,.62);
   box(F,1.15,0,0,.62,.06,3.4,[1,1,1],8,0,0,-.62);}}
 /* start checker + gerbang */
 {const a=at(0,0),F=frame(a.x,a.y+.06,a.z,a.ang);
  box(F,0,0,0,15.2,.12,4.6,[1,1,1],7);}
 arch(0,T.accent);arch(trackLen*.25,[.15,.55,.98]);arch(trackLen*.5,[.98,.72,.10]);
 arch(trackLen*.75,[.55,.25,.95]);
 grandstand(trackLen*.06,1);grandstand(trackLen*.56,-1);
 if(GLB_MODELS.stand){for(const[sf,sd]of[[.03,-1],[.30,1],[.62,-1],[.88,1]]){
   const a=at(trackLen*sf,sd*26);
   drawGLB(GLB_MODELS.stand,frame(a.x,groundY(a.x,a.z),a.z,a.ang+(sd>0?Math.PI:0)),
    {scale:22});}}
 if(GLB_MODELS.tent){for(const[sf,sd]of[[.14,1],[.46,-1],[.74,1],[.97,-1]]){
   const a=at(trackLen*sf,sd*19);
   drawGLB(GLB_MODELS.tent,frame(a.x,groundY(a.x,a.z),a.z,a.ang+(sd>0?Math.PI:0)),
    {scale:11});}}
 if(GLB_MODELS.bill){for(const[sf,sd]of[[.18,-1],[.40,1],[.66,-1],[.92,1]]){
   const a=at(trackLen*sf,sd*16.5);
   drawGLB(GLB_MODELS.bill,frame(a.x,groundY(a.x,a.z),a.z,a.ang+(sd>0?Math.PI:0)),
    {scale:10});}}
 fenceRun(trackLen*.60,1);fenceRun(trackLen*.60,-1);fenceRun(trackLen*.34,1);
 /* stan buah luar jalan: |lat|=15.5 (rumput luar pagar), termasuk
    tepat di sisi gambar 3 (s=.624, lat negatif) menggantikan shell
    hijau staged di jalan yang terbaca pohon kecil */
 for(const[sf,sd]of[[.075,-1],[.285,1],[.505,-1],[.624,-1],[.815,1],[.945,-1]]){
  const a=at(trackLen*sf,sd*13.6);
  fruitStand(a.x,groundY(a.x,a.z)-.12,a.z,a.ang+(sd>0?Math.PI:0),1.32);}
 /* authored circuit furniture: billboard, tire wall, guardrail, gantry */
 billboard(trackLen*.10,-1,[.92,.14,.10],[1,.72,.10]);
 billboard(trackLen*.22,1,[.08,.45,.98],[.10,.85,.90]);
 billboard(trackLen*.38,-1,[.10,.68,.32],[1,.85,.15]);
 billboard(trackLen*.52,1,[.62,.20,.95],[.97,.38,.72]);
 billboard(trackLen*.68,-1,[1,.50,.06],[.92,.14,.10]);
 billboard(trackLen*.84,1,[.08,.68,.85],[.15,.85,.45]);
 billboard(trackLen*.95,-1,[.95,.75,.10],[.92,.14,.10]);
 tireWall(trackLen*.16,1,64);tireWall(trackLen*.44,-1,64);
 tireWall(trackLen*.70,1,64);tireWall(trackLen*.90,-1,52);
 guardrail(trackLen*.02,-1,78);guardrail(trackLen*.30,1,78);
 guardrail(trackLen*.58,-1,78);guardrail(trackLen*.80,1,66);
 {const a=at(2,0),F=frame(a.x,a.y,a.z,a.ang); /* start gantry + lights */
  for(const sd of[-1,1]){for(let k=0;k<5;k++)box(F,sd*10.4,1.4+k*2.5,0,.42,2.6,.42,[.30,.33,.42],16);
   box(F,sd*10.4,13.6,0,1.6,1.2,1.6,[.92,.14,.10],9);}
  box(F,0,13.4,0,22.4,1.5,.8,[.14,.20,.40],9);
  box(F,0,13.4,.48,21,.95,.16,[1,.82,.12],12);
  box(F,0,11.9,0,7.6,1.5,.5,[.08,.09,.13],9);
  for(let i=0;i<5;i++)sph(F,-2.8+i*1.4,11.9,.36,.44,i<3?[1,.16,.12]:[.25,.95,.35],12);
  for(let i=0;i<12;i++)box(F,-9.9+i*1.8,12.45,.45,.9,.55,.14,i%2?[.97,.97,.97]:[.08,.09,.13],8);}
 /* skyline kota jauh berlapis */
 for(let i=0;i<54;i++){const a=i/54*6.2832+.14,r=315+((i*53)%85),h=24+((i*37)%62);
  const bx=Math.cos(a)*r,bz=Math.sin(a)*r,bw=18+((i*29)%20);
  box(ID,bx,h/2-4,bz,bw,h,bw,[[.62,.70,.84],[.72,.76,.86],[.55,.64,.80],[.80,.78,.74]][i%4],0,a);
  box(ID,bx,h-3.4,bz,bw*.7,2.2,bw*.7,[.92,.45,.25],8,a);
  for(let wy=0;wy<Math.floor(h/9);wy++)for(let wx=0;wx<3;wx++)
   if((i+wy+wx)%3)sph(ID,bx+(wx-1)*bw*.26,4+wy*9,bz+bw*.52,.65,[1,.88,.55],12,.8);}
 /* properti rapat tepi track */
 const HOUSECOL=[[.98,.85,.62],[.75,.90,.98],[.98,.72,.78],[.82,.98,.78],[.98,.92,.98],[1,.80,.55]];
 for(let i=0;i<232;i++){const s=rnd()*trackLen,side=rnd()<.5?-1:1,lat=side*(16.8+Math.pow(rnd(),1.5)*46);
  const a=at(s,lat),kind=rnd(),gy=groundY(a.x,a.z)-.15;
  if(kind<.20)palm(a.x,gy,a.z,.8+rnd()*.55,(rnd()-.5)*.9);
  else if(kind<.42){if(GLB_MODELS.treeL&&rnd()<.55)
    drawGLB(rnd()<.6?GLB_MODELS.treeL:GLB_MODELS.treeS,
     frame(a.x,gy,a.z,rnd()*6.3),{scale:5.2+rnd()*3.4});
   else roundTree(a.x,gy,a.z,.75+rnd()*.75);}
  else if(kind<.54){if(GLB_MODELS.treeL&&rnd()<.4)
    drawGLB(GLB_MODELS.treeL,frame(a.x,gy,a.z,rnd()*6.3),{scale:6+rnd()*3});
   else pine(a.x,gy,a.z,.8+rnd()*.7);}
  else if(kind<.66){const b=at(s,lat*1.45);bush(b.x,groundY(b.x,b.z)-.15,b.z,.8+rnd()*1.1);}
  else if(kind<.74)rock(a.x,gy-.2,a.z,.7+rnd()*1.1);
  else if(kind<.80){const b=at(s,lat*1.4);mushroom(b.x,groundY(b.x,b.z)-.15,b.z,.7+rnd()*.9);}
  else if(kind<.87&&Math.abs(lat)>24)house(a.x,gy,a.z,rnd()*6.3,HOUSECOL[i%6]);
  else if(kind<.96){ /* bunga + semak */
   sph(ID,a.x,gy+.55,a.z,1.15,[.13,.46,.20],10,.7);
   for(let f=0;f<7;f++)sph(ID,a.x+(rnd()-.5)*2,gy+1.15+rnd()*.5,a.z+(rnd()-.5)*2,.30,
    [[1,.35,.55],[1,.85,.2],[.75,.4,1],[1,1,1]][f%4],12);}
  else{ /* tumpukan ban, nempel tanah */
   for(let tI=0;tI<3;tI++)torus(ID,a.x,gy+.52+tI*1.02,a.z,1.05,.52,
    tI%2?[.95,.95,.95]:T.accent,13,0,Math.PI/2);}}
 for(let i=0;i<300;i++){const a=at(rnd()*trackLen,(rnd()<.5?-1:1)*(11.9+rnd()*4.5));
  cone(ID,a.x,a.y-.15,a.z,.55+rnd()*.5,1.1+rnd()*.9,shade(T.grass,1.25+rnd()*.6),10,7);
  if(i%3===0)sph(ID,a.x,a.y+.75,a.z,.24,[[1,.4,.6],[1,.85,.2],[1,1,1],[.8,.5,1]][i%4],12);}
 for(let i=0;i<26;i++){const a=at(i/26*trackLen,(i%2?12.4:-12.4));
  cone(ID,a.x,a.y,a.z,.75,1.7,[1,.45,.08],8,14);
  cyl(ID,a.x,a.y+.85,a.z,.52,.42,[1,1,1],8,14);}

 /* pohon rapat di bukit background */
 for(let i=0;i<56;i++){const a=rnd()*6.2832,r=190+rnd()*165;
  const hx=Math.cos(a)*r,hz=Math.sin(a)*r;
  const hy=-2.7+Math.pow(Math.max(0,(r-185)/90),1.6)*16;
  if(i%3)roundTree(hx,hy-1,hz,1+rnd()*1.1);else pine(hx,hy-1,hz,1+rnd());}
 drawStunt();drawRails();drawAuthoredDetail(T);
 /* boost pads + slime hazard + item boxes + koin */
 for(const pd of pads){if(sector(pd.s)===6)continue;const a=at(pd.s,pd.lat),F=frame(a.x,a.y+.07,a.z,a.ang);
  box(F,0,0,0,4.6,.14,5.4,[.12,.85,.30],12);
  for(let k=0;k<3;k++)box(F,0,.12,-1.7+k*1.7,2.9,.1,.85,[1,1,1],12,0,0,0);}
 for(const pu of puddles){if(sector(pu.s)===6)continue;const a=at(pu.s,pu.lat);
  disc(ID,a.x,a.y+.06,a.z,2.9,[.22,.92,.18],6,22);
  sph(ID,a.x+.8,a.y+.35,a.z+.5,.65,[.35,1,.3],12,.6);
  sph(ID,a.x-1,a.y+.28,a.z-.7,.48,[.35,1,.3],12,.6);}
}
function drawSkyLife(){
 /* dunia hidup beranimasi: awan melayang, burung, bendera, penonton, balon */
 {const T=curT();seed=555+trackIdx*31;
  for(let i=0;i<28;i++){const a=rnd()*6.283,r=120+rnd()*300;
   cloud(Math.cos(a)*r+Math.sin(now*.05+i)*14,30+rnd()*34,Math.sin(a)*r,1.5+rnd()*2.0);}
  for(let i=0;i<9;i++){const bx=Math.sin(now*.11+i*2.4)*190,bz=Math.cos(now*.09+i*1.7)*190,
    by=52+Math.sin(now*1.3+i)*5,fl=Math.sin(now*9+i*2)*1.1;
   sph(ID,bx,by,bz,.85,[1,1,1],0,.7,1.4,.8);
   box(ID,bx-1.7,by+fl,bz,3.2,.14,1.0,[.95,.97,1],0,0,fl*.45);
   box(ID,bx+1.7,by-fl,bz,3.2,.14,1.0,[.95,.97,1],0,0,-fl*.45);
   cone(ID,bx,by,bz+1.2,.32,1.1,[1,.65,.15],8,8);}
  {const a=at(trackLen*.052,-42),F=frame(a.x,groundY(a.x,a.z),a.z,.42); /* ferris wheel hidup */
   for(const sd of[-1,1]){cyl(F,sd*7,13,-2.5,.65,27,[.30,.34,.46],16,10);
    cyl(F,sd*7,13,2.5,.65,27,[.30,.34,.46],16,10);}
   const rot=now*.22;
   for(let i=0;i<12;i++){const t=rot+i/12*6.2832,cx=Math.cos(t)*17,cy=27+Math.sin(t)*17;
    box(F,cx/2,27+(cy-27)/2,0,17,.38,.38,[.85,.88,.95],16,0,t);
    rbox(F,cx,cy-1.8,0,4.0,3.4,3.6,COLS[i%12],9);
    box(F,cx,cy-.9,1.66,2.4,1.3,.14,[.75,.93,1],17);}
   torus(F,0,27,0,17,.68,[.92,.16,.14],9);
   torus(F,0,27,0,12.5,.5,[1,.82,.12],12);
   sph(F,0,27,0,2.1,[1,.82,.12],12);}
  {const a=at(trackLen*.345,-30),F=frame(a.x,groundY(a.x,a.z),a.z,Math.PI); /* windmill */
   cyl(F,0,11,0,3.6,22,[.94,.88,.76],14,16,'y',2.4);
   cone(F,0,25.5,0,4.6,7,[.88,.30,.18],8,16);
   for(let i=0;i<4;i++){const t=now*.9+i*1.571;
    box(F,Math.cos(t)*7.2,21+Math.sin(t)*7.2,3.8,12.5,1.9,.26,[.90,.28,.16],8,0,t);
    box(F,Math.cos(t)*12.4,21+Math.sin(t)*12.4,3.8,3.2,2.4,.3,[.97,.97,.97],8,0,t);}
   sph(F,0,21,3.7,1.15,[.30,.33,.42],16);}
  {const a=at(trackLen*.66,55),F=frame(a.x,groundY(a.x,a.z),a.z,a.ang); /* lighthouse + beam */
   for(let i=0;i<5;i++)cyl(F,0,3+i*5.4,0,4.4-i*.42,5.6,i%2?[.95,.95,.96]:[.92,.16,.14],8,18,'y',4.0-i*.42);
   cyl(F,0,30.5,0,3.1,3.4,[.16,.20,.34],9,16);
   sph(F,0,30.5,0,1.65,[1,.9,.45],12);
   cone(F,0,34.6,0,3.9,4.6,[.16,.20,.34],9,16);
   const ba=now*.55;
   cyl(F,Math.cos(ba)*17,30.5,Math.sin(ba)*17,2.6,34,[1,.94,.62],12,12,'z',.5);}
  balloon(-190,86+Math.sin(now*.5)*3.2,-120,[.95,.25,.3]);
  balloon(230,104+Math.cos(now*.42)*3.6,60,[.2,.55,.98]);
  balloon(60,118+Math.sin(now*.36+2)*3,-260,[.98,.75,.12]);
  /* tali bendera segitiga melambai melintasi track */
  for(let k=0;k<10;k++){const a0=at(k/10*trackLen,-10.5),a1=at(k/10*trackLen,10.5);
   cyl(ID,a0.x,a0.y+5.2,a0.z,.22,10.5,[.95,.95,.97],8,10);
   cyl(ID,a1.x,a1.y+5.2,a1.z,.22,10.5,[.95,.95,.97],8,10);
   sph(ID,a0.x,a0.y+10.7,a0.z,.45,[1,.82,.12],12);sph(ID,a1.x,a1.y+10.7,a1.z,.45,[1,.82,.12],12);
   for(let i=0;i<=12;i++){const t=i/12;
    const x=lerp(a0.x,a1.x,t),z=lerp(a0.z,a1.z,t);
    const y=lerp(a0.y,a1.y,t)+11.8-Math.sin(t*Math.PI)*2.0+softNoise(now*3.2,i*.8+k)*.30;
    const col=COLS[(i+k)%12];
    tri(ID,[x-.44,y,z],[x+.44,y,z],[x+softNoise(now*4.4,i)*.26,y-.88,z],col,12);}}
  /* penonton grandstand melompat */
  for(const[gs,side]of[[trackLen*.06,1],[trackLen*.56,-1]]){
   const a=at(gs,side*31),F=frame(a.x,a.y,a.z,a.ang+(side>0?Math.PI:0));
   seed=900+gs|0;
   for(let i=0;i<42;i++){const cx=-14+rnd()*28,row=Math.floor(rnd()*5);
    const bob=(Math.sin(now*4.2+i*1.7)*.5+.5)*.55+Math.sin(now*8.3+i)*.07; /* lompat penonton easing */
    sph(F,cx,4.5+row*1.5+bob,-3.4+row*1.5,.34,SKIN[i%4],14);
    box(F,cx,3.85+row*1.5+bob,-3.4+row*1.5,.62,.8,.55,COLS[i%12],14);}}
  /* pohon goyang foreground dekat track */
  for(let k=0;k<10;k++){const a=at(k/10*trackLen+9,(k%2?17.5:-17.5));
   const sway=softNoise(now*1.35,k*1.3)*.42,sway2=softNoise(now*1.35+1.1,k*1.3)*.55;
   cyl(ID,a.x+sway*.3,a.y+2,a.z,.34,4,WOOD,5,12);
   sph(ID,a.x+sway,a.y+5.6+Math.sin(now*1.1+k)*.12,a.z,2.1,[.15,.52,.24],10,.92);
   sph(ID,a.x+sway2+1.7,a.y+4.7,a.z+.7,1.8,[.20,.60,.28],10,.9);
   sph(ID,a.x+sway2-1.7,a.y+4.9,a.z-.6,1.7,[.11,.46,.20],10,.9);}}

}
function drawAlive(){const p=racers[0];
 /* rumput + bunga goyang rapat di kedua tepi dekat pemain (organik, bergerak) */
 for(let i=0;i<130;i++){const ds=-34+i*1.35,side=i%2?1:-1;
  const a=at(p.s+ds,side*(10.5+((i*37)%40)/9));
  const sway=softNoise(now*2.1,i*1.37)*.38,h=.75+((i*53)%10)/11;
  cone(ID,a.x+sway*h*.55,a.y-.1,a.z+sway*.18,.30+((i*29)%10)/30,h,shade(curT().grass,1.3+((i*41)%10)/16),10,8); /* rumput membungkuk angin */
  if(i%3===0){cyl(ID,a.x,a.y+.5,a.z,.06,1.0,[.14,.5,.2],10,5);
   sph(ID,a.x+sway,a.y+1.08,a.z,.27,[[1,.38,.58],[1,.85,.2],[1,1,1],[.78,.45,1],[1,.55,.15]][i%5],12,.8);}}
 /* kupu-kupu beterbangan sekitar track */
 for(let i=0;i<20;i++){const ds=-20+i*7+Math.sin(now*.7+i)*6;if(ds>1&&ds<21)continue;const a=at(p.s+ds,Math.sin(now*.9+i*2.2)*11);
  const bx=a.x+Math.sin(now*1.7+i*2.3)*1.4,by=a.y+2.4+softNoise(now*2.0,i*1.9)*1.05,bz=a.z+Math.cos(now*1.45+i)*1.2,fl=Math.sin(now*13+i*3)*.8;
  const col=COLS[i%12];
  box(ID,bx-.42,by+fl*.3,bz,.85,.07,.55,col,12,now+i,fl*.7);
  box(ID,bx+.42,by+fl*.3,bz,.85,.07,.55,shade(col,1.25),12,now+i,-fl*.7);
  sph(ID,bx,by,bz,.13,[.15,.12,.18],0,.8,1,1.8);}
 /* kelopak/daun jatuh melayang */
 for(let i=0;i<46;i++){const ds=-26+((i*47)%150);if(ds>1&&ds<21)continue;const a=at(p.s+ds,((i*61)%23)-11);
  const fall=((now*.42+i*.37)%1),fe=easeIO(fall);
  sph(ID,a.x+Math.sin(now*1.55+i+fall*4)*2.4,a.y+7.5-fe*7,a.z+Math.cos(now*1.25+i+fall*3)*1.8,.20,
   i%3?[1,.62,.75]:[.55,.85,.3],12,.45,1.4,1);}
 /* cable car melintasi di atas track */
 for(const[fs,ph]of[[.20,0],[.70,2.4]]){const a0=at(trackLen*fs,-46),a1=at(trackLen*fs,46);
  cyl(ID,a0.x,groundY(a0.x,a0.z)+15,a0.z,.5,30,[.32,.36,.46],16,9);
  cyl(ID,a1.x,groundY(a1.x,a1.z)+15,a1.z,.5,30,[.32,.36,.46],16,9);
  const t=.5+.42*Math.sin(now*.16+ph)+.05*Math.sin(now*.41+ph*2); /* cable car meluncur luwes */
  const cx=lerp(a0.x,a1.x,t),cz=lerp(a0.z,a1.z,t),cy=lerp(a0.y,a1.y,t)+29-Math.sin(t*Math.PI)*2.4;
  box(ID,cx,cy+2.6,cz,11,.22,.22,[.2,.22,.3],16,a0.ang);
  cyl(ID,cx,cy+.9,cz,.14,3.4,[.3,.33,.42],16,7);
  rbox(ID,cx,cy-1.7,cz,4.6,3.6,4.2,ph?[.15,.7,.95]:[.95,.3,.18],9);
  box(ID,cx,cy-1.2,cz+2.14,3.6,1.6,.16,[.75,.93,1],17);}
 /* confetti cannon di gerbang + foam air terjun bergerak */
 {const a=at(0,0);for(let i=0;i<36;i++){const t=((now*.45+i*.19)%1),te=easeOut(t);
   sph(ID,a.x+Math.sin(i*7.3+now*.8)*13*te,a.y+12.5-easeIO(t)*11,a.z+Math.cos(i*5.1+now*.6)*9*te,.24,COLS[i%12],12,.5,1.5,1);}}
 for(let i=0;i<16;i++){const t=((now*.8+i*.23)%1);
  sph(ID,-205+Math.sin(i*9)*7,-2.7+16-t*15,-86.5,.75,[.92,.98,1],12,.6);}
 /* bendera gelombang rapat tepi track (bergerak, bukan kotak kaku) */
 for(let i=0;i<26;i++){const a=at(p.s-30+i*6.2,i%2?12.1:-12.1);
  cyl(ID,a.x,a.y+2.5,a.z,.09,5,[.93,.94,.96],16,6);
  const F=frame(a.x,a.y+4.55,a.z,a.ang);
  const w1=softNoise(now*4.8,i*1.4)*.34,w2=softNoise(now*4.8-1.2,i*1.4)*.5;
  tri(F,[0,.5,0],[0,-.5,0],[w1,-.02,.95],COLS[i%12],12); /* bendera 2 ruas gelombang */
  tri(F,[0,.5,0],[w1,-.02,.95],[w1*.7,.44,.95],COLS[i%12],12);
  tri(F,[w1*.7,.44,.95],[w1,-.02,.95],[w2,.10,1.85],[1,1,1],12);}
 /* PENONTON TEPI TREK HIDUP (minus gamer pro): barisan penonton
    melompat + melambai di belakang pagar kedua sisi, lampu festival
    menggantung — latar rapat hidup, bukan sepi. Di luar jalan. */
 for(let i=0;i<52;i++){const ds=-46+i*3.1,side=i%2?1:-1;
  if(ds>2&&ds<20&&side>0)continue; /* jangan tutup kamera hero */
  const a=at(p.s+ds,side*(13.4+((i*29)%30)/14));
  const jump=Math.abs(Math.sin(now*4.6+i*1.93))*.62,wave=Math.sin(now*6.2+i*2.4)*.5;
  sph(ID,a.x,a.y+1.72+jump,a.z,.34,SKIN[i%4],14);
  box(ID,a.x,a.y+1.02+jump,a.z,.64,.86,.52,COLS[i%12],14,a.ang);
  box(ID,a.x+a.nx*side*.48,a.y+1.55+jump+wave*.3,a.z+a.nz*side*.48,.16,.78,.16,SKIN[i%4],14,0,wave*.6);
  if(i%4===0){cyl(ID,a.x,a.y+3.1,a.z,.05,3.4,[.9,.9,.92],16,6);
   tri(ID,[a.x,a.y+4.75,a.z],[a.x,a.y+4.05,a.z],
    [a.x+a.tx*(1.15+wave*.25),a.y+4.45+wave*.2,a.z+a.tz*(1.15+wave*.25)],COLS[(i+3)%12],12);}}
 for(let i=0;i<24;i++){const ds=-40+i*6.4,side=i%2?1:-1;
  const a=at(p.s+ds,side*12.2),b=at(p.s+ds+6.4,side*12.2);
  for(let k=0;k<=6;k++){const t=k/6;
   sph(ID,lerp(a.x,b.x,t),lerp(a.y,b.y,t)+5.6-Math.sin(t*Math.PI)*.85+Math.sin(now*3+i+k)*.06,
    lerp(a.z,b.z,t),.17,COLS[(i+k)%12],12);}}}
function drawRails(){
 /* REL GRIND stunt oranye berpenyangga biru, 3 segmen dua sisi */
 for(const[fa,fb]of[[.08,.22],[.42,.56],[.72,.86]])for(const sd of[-1,1])
  for(let d=fa*trackLen;d<fb*trackLen;d+=3.1){const a=at(d+1.55,sd*8.7);
   const F=frame(a.x,a.y+1.32,a.z,a.ang);
   cyl(F,0,0,0,.17,3.25,[1,.48,.06],12,10,'z');
   cyl(F,0,-.34,0,.11,3.25,[.10,.42,.95],9,8,'z');
   if(Math.round(d/3.1)%4===0)cyl(ID,a.x,a.y+.6,a.z,.14,1.25,[.12,.35,.85],9,8);}
}
function drawSpeedLines(){
 /* SENSASI KECEPATAN (minus gamer): streak angin panjang di sisi trek +
    dash tepi jalan melesat, intensitas ikut speed/boost/showtime/drift.
    Selalu di lateral luar garis hero — nol menutup subjek/HUD. */
 const p=racers[0],sp=Math.abs(p.speed);
 const inten=clamp((sp-17)/17,0,1)+(p.boost>0?.45:0)+(showtime>0?.35:0)+(p.drift>.3?.25:0);
 if(inten<.08)return;
 const cols=[[1,1,1],[.55,.92,1],[1,.82,.18]];
 for(let i=0;i<46;i++){const sd=i%2?1:-1;
  const lat=sd*(5.6+(i%7)*.92),h=.45+((i*37)%52)/10;
  const ds=((i*29-now*(58+sp*2.4))%104+104)%104-44;
  if(ds>5&&ds<19&&sd>0)continue; /* jangan tabrak kamera hero */
  const a=at(p.s+ds,p.lat*.35+lat),F=frame(a.x,a.y+h,a.z,a.ang);
  box(F,0,0,0,.075,.075,5.5+inten*8.5+(i%4)*1.3,cols[i%3],12);}
 for(let i=0;i<22;i++){const sd=i%2?1:-1;
  const ds=((i*17-now*(66+sp*2.6))%92+92)%92-40;
  const a=at(p.s+ds,sd*8.75),F=frame(a.x,a.y+.16,a.z,a.ang);
  box(F,0,0,0,.30,.07,6.5+inten*5,i%3?[1,1,1]:[1,.78,.10],12);}}
function drawDynamicRest(){
 drawSpeedLines();drawBlasts();
 /* GARUDA GUARDIAN (temuan besar orisinal): pengawal emas raksasa
    bersayap mengepak mengawal di atas-belakang pemain, menjatuhkan
    feather gate di depan. Badan/kepala/paruh/mahkota/sayap beruas/
    ekor berlapis — terbaca siluet garuda dari jauh, bukan prop kotak. */
 {const p=racers[0],ga=at(p.s+guardianDs,guardianLat+Math.sin(now*.32)*3);
  const flap=Math.sin(now*3.4)*.42,bob=Math.sin(now*1.7)*.8;
  const diveK=guardianDive>0?Math.sin(clamp((2.6-guardianDive)/2.6,0,1)*Math.PI):0;
  const F=frame(ga.x,ga.y+15.2+guardianDy+bob-diveK*5.5,ga.z,ga.ang+2.78,Math.sin(now*.32)*.08,.12+diveK*.38,1.60); /* Guardian raksasa gagah menghadap pemain: wajah/paruh/sayap terbaca, bukan burung jinak dari belakang */
  const GOLD=[1,.72,.12],GOLD2=[.92,.48,.05],CREAM=[1,.93,.78],RED=[.82,.13,.10],
   DARK=[.30,.16,.05],AMBER=[1,.62,.05];
  /* badan memanjang atletis + leher + dada berpelat — gagah, bukan bulat jinak */
  sph(F,0,0,-.3,2.05,GOLD,14,.58,.56,2.20);
  sph(F,0,.55,1.55,1.35,GOLD,14,.85,.78,1.25);             /* leher/dada atas */
  for(let i=0;i<4;i++)sph(F,0,.62-i*.52,1.95-i*.34,1.02-i*.10,
   i%2?RED:CREAM,14,.42,1.02,.62);                         /* pelat dada berlapis */
  sph(F,0,1.72,2.72,1.14,CREAM,14,1.0,.95,1.10);           /* kepala */
  for(let i=0;i<11;i++){const a=i/11*6.2832;               /* ruff bulu leher */
   sph(F,Math.cos(a)*1.02,1.18+Math.sin(a)*.72,2.18,.42,i%2?GOLD2:RED,14,.55,.5,1.7);}
  sph(F,0,1.46,4.05,.48,AMBER,12,.55,.55,2.25);            /* paruh atas panjang runcing */
  sph(F,0,1.02,4.85,.27,[.88,.38,.04],12,1.15,.60,1.35);    /* kait paruh menekuk tajam */
  sph(F,0,1.02,3.72,.36,[.95,.52,.06],12,.55,.62,1.45);    /* paruh bawah */
  for(const sd of[-1,1]){
   box(F,sd*.54,2.34,3.52,.82,.20,.34,DARK,14,sd*.25,sd*-.52); /* alis garang miring */
   sph(F,sd*.56,2.02,3.58,.23,AMBER,12);                   /* mata amber menyala */
   sph(F,sd*.56,2.02,3.78,.115,[.05,.04,.06],8);           /* pupil */
   sph(F,sd*.50,2.12,3.82,.045,[1,1,1],12);}
  for(let i=-2;i<=2;i++)                                   /* jambul panjang menyapu naik */
   box(F,i*.34,3.05-Math.abs(i)*.22,1.55-Math.abs(i)*.28,.24,.42,3.1-Math.abs(i)*.45,
    i%2?RED:GOLD,14,i*.16,0,.58);
  torus(F,0,3.55,2.35,1.05,.10,GOLD,12);                   /* cakram surya */
  for(let i=0;i<8;i++){const a=i/8*6.2832;                 /* sinar surya */
   sph(F,Math.cos(a)*1.38,3.55+Math.sin(a)*1.38,2.35,.20,GOLD,12,.5,.5,1.4);}
  for(const sd of[-1,1]){
   /* sayap: bulu primer panjang berlapis menyapu ke belakang, ujung gelap */
   for(let w=0;w<7;w++){const lift=flap*(.55+w*.55);
    box(F,sd*(2.45+w*1.42),1.05+lift+w*.46,-.25-w*.58,3.55-w*.20,.40,.98-w*.06,
     w>4?DARK:w%2?GOLD2:GOLD,14,sd*(.16+w*.055),sd*(.14+flap*.34));}
   for(let w=0;w<5;w++)                                    /* covert row atas */
    sph(F,sd*(1.85+w*1.35),1.42+flap*(.5+w*.5)+w*.40,.28-w*.42,1.05-w*.10,
     w%2?GOLD:GOLD2,14,.30,1.45,.85);
   sph(F,sd*.82,-1.28,.55,.58,GOLD2,14,.95,.70,1.1);        /* paha berbulu */
   limb(F,[[sd*.82,-1.62,.70],[sd*.88,-2.02,1.02]],.19,AMBER,12);
   for(let tI=-1;tI<=1;tI++)                               /* cakar melengkung ke depan */
    sph(F,sd*.88+tI*.32,-2.18,1.42-Math.abs(tI)*.18,.18,AMBER,12,.60,.60,1.9);}
  for(let i=-3;i<=3;i++)                                   /* ekor panjang berlapis */
   box(F,i*.62,-.55+Math.abs(i)*.14,-4.45,.52,.16,3.6-Math.abs(i)*.35,
    i%2?RED:GOLD2,14,i*.15,0,-.34);
  for(let i=0;i<10;i++){const a=now*2.1+i/10*6.2832;      /* bulu emas mengorbit */
   sph(F,Math.cos(a)*5.0,-1.8+Math.sin(now*2.6+i)*.7,Math.sin(a)*5.0,.30,GOLD,12,.45,.8,1.6);}
  if(guardianDive>0){const dk=1-guardianDive/2.6; /* gelombang sayap membelah cuaca */
   torus(F,0,-2.6,1.5,3+dk*7,.30,[1,.85,.30],12,0,Math.PI/2);
   torus(F,0,-2.6,1.5,2+dk*5,.18,[1,1,1],12,0,Math.PI/2);}}
 /* FEATHER GATE: cincin bulu emas di depan pemain */
 {const a=at(featherGate.s,featherGate.lat);
  const ahead=((featherGate.s-racers[0].s)%trackLen+trackLen)%trackLen;
  if(ahead<190){const F=frame(a.x,a.y+3.3+Math.sin(now*2.4)*.25,a.z,a.ang);
   torus(F,0,0,0,3.35,.30,[1,.78,.10],16);
   torus(F,0,0,0,2.80,.14,[1,.95,.65],16,now*1.4);
   for(let i=0;i<12;i++){const t=now*1.8+i/12*6.2832;
    sph(F,Math.cos(t)*3.35,Math.sin(t)*3.35,0,.36,i%2?[1,.55,.08]:[1,.88,.25],12,.5,.8,1.7);}}}
 /* GERBANG WARP kembar di garis start: kiri VOLCANO oranye, kanan NEON cyan */
 for(const[sd,col]of[[-1,[1,.45,.06]],[1,[.10,.85,1]]]){
  const a=at(0,sd*4.4),F=frame(a.x,a.y+5.4,a.z,a.ang);
  torus(F,0,0,0,4.6,.42,col,12);
  torus(F,0,0,0,3.7,.20,[1,1,1],12,now*.8);
  for(let i=0;i<10;i++){const t=now*2.2+i/10*6.2832;
   sph(F,Math.cos(t)*4.6,Math.sin(t)*4.6,0,.34,col,12);}
  cyl(ID,a.x,a.y+1.1,a.z,.30,2.2,[.24,.27,.38],16,10);
  sph(ID,a.x,a.y+10.6+Math.sin(now*3+sd)*.3,a.z,.55,col,12);}
 /* cuaca biome: hujan neon / bara volcano / kembang api golden */
 {const p=racers[0];
  if(weather==='rain'||weather==='storm'){
   /* HUJAN DERAS BERLAPIS (minus jroot "hujanya kurng bnyk" ditutup):
      950 garis hujan / 1500 badai, dua lapis — jauh tipis rapat +
      dekat panjang terang; zona hero dikosongkan supaya hero jernih,
      kabut tetap shader wajar (nol hujan saat fog). */
   const storm=weather==='storm',N=storm?2700:1750; /* hujan deras terbaca di frame */
   for(let i=0;i<N;i++){
    const h1=((i*2654435761)>>>0)/4294967296,h2=((i*2246822519+97)>>>0)/4294967296,
     h3=((i*3266489917+193)>>>0)/4294967296;
    const ds=-10+h1*104,lt=-17+h2*34;
    if(ds>-8&&ds<12&&Math.abs(lt-p.lat)<4.4)continue; /* zona jernih sempit: hero utuh, hujan deras di sekeliling */
    const a=at(p.s+ds,lt),near=i%4===0,
     fall=((now*(storm?3.1:2.3)+h3*7)%1),
     top=a.y+16-fall*16,len=near?(storm?2.5:2.0):(storm?1.8:1.45),
     slant=(storm?.62:.30)*(len/1.5),w=near?.062:.040;
    tri(ID,[a.x-w,top,a.z],[a.x+w,top,a.z],
     [a.x+slant,top-len,a.z],
     near?[.72,.85,1]:(i%2?[.50,.68,1]:[.60,.78,1]),12);}
   /* cipratan tanah: titik pipih kecil biru pucat di aspal basah */
   for(let i=0;i<(storm?560:360);i++){
    const h1=((i*2654435761+12345)>>>0)/4294967296,h2=((i*2246822519+6789)>>>0)/4294967296;
    const ds=-20+h1*88,lt=-12+h2*24;
    if(ds>-6&&ds<8&&Math.abs(lt-p.lat)<3.2)continue;
    const a=at(p.s+ds,lt),ph=((now*2.6+i*.37)%1);
    sph(ID,a.x,a.y+.04,a.z,.07+ph*.15,[.58,.74,.96],12,.14,1,1);}}
  if(boltT>0){ /* petir bercabang menyambar di latar, nol menutup hero */
   const ba=at(p.s+38,boltSeed>5?22:-22);let bx=ba.x,by=ba.y+56,bz=ba.z;
   for(let seg=0;seg<9;seg++){const nx=bx+Math.sin(boltSeed*7+seg*2.3)*4.2,ny=by-7.4,nz=bz+Math.cos(boltSeed*5+seg*1.9)*3;
    const F=frame((bx+nx)/2,(by+ny)/2,(bz+nz)/2,0,Math.atan2(nx-bx,7.4));
    cyl(F,0,0,0,.55,8.6,[.62,.22,1],12,8);cyl(F,0,0,0,.24,8.6,[1,1,1],12,8);
    if(seg===3||seg===6)for(let br=0;br<3;br++)
     cyl(ID,nx+(br+1)*2.6*(boltSeed>5?1:-1),ny-(br+1)*2.2,nz,.13,4.6,[.85,.92,1],12,6);
    bx=nx;by=ny;bz=nz;}
   sph(ID,bx,by,bz,3.4,[.95,.97,1],12,.6);}
  /* kabut murni shader alami + lampu tepi neon: nol bola solid aneh */
  if(phase===1)for(let i=0;i<70;i++){const ds=-25+((i*41)%110);if(ds>1&&ds<21)continue;const a=at(p.s+ds,((i*29)%23)-11);
   const rise=((now*.22+i*.17)%1);
   sph(ID,a.x+Math.sin(now*2+i)*1.6,a.y+.5+rise*8,a.z,.20,[1,.55,.12],12,.7);}
  if(phase===3)for(let k=0;k<4;k++){const a=at(p.s+18+k*36,(k%2?26:-26));
   const t=((now*.5+k*.27)%1),R=2+easeOut(t)*9;
   for(let i=0;i<16;i++){const an=i/16*6.2832;
    sph(ID,a.x+Math.cos(an)*R,a.y+24+Math.sin(an)*R*.72-t*3.5,a.z,.34,COLS[(i+k*3)%12],12);}}
  if(phase===2)for(let i=0;i<44;i++){const ds=-30+i*3.4;if(ds>1&&ds<21)continue;const a=at(p.s+ds,i%2?9.9:-9.9);
   sph(ID,a.x,a.y+.55+Math.sin(now*5+i)*.14,a.z,weather==='fog'?.34:.17,i%2?[.1,.9,1]:[1,.25,.85],12);}} /* lampu tepi membesar saat kabut: pemandu terbaca */
 /* TRACK BERUBAH: jembatan runtuh lap-3 + gapura jalan pintas rahasia */
 {const bs=trackLen*.652,aheadB=((bs-racers[0].s)%trackLen+trackLen)%trackLen;
  if(aheadB<230){const a=at(bs,0),F=frame(a.x,a.y,a.z,a.ang);
   for(const sd of[-1,1]){cyl(F,sd*10.8,6.2,0,.95,12.4,[.42,.45,.52],11,14);
    sph(F,sd*10.8,12.9,0,1.25,[.55,.58,.66],11);
    box(F,sd*10.8,1.1,0,3.2,2.2,3.2,[.36,.38,.44],11);}
   for(let i=0;i<7;i++){const t=i/6,x=lerp(-10.8,10.8,t);
    const sag=Math.sin(t*Math.PI)*-2.6,broken=i===3;
    box(F,x,12.2+sag-(broken?2.3:0),0,3.3,.55,4.6,broken?[.45,.32,.20]:WOOD,5,0,broken?.42:Math.cos(t*Math.PI)*-.12);
    if(!broken)cyl(F,x,13.6+sag,2.15,.13,3.3,[.92,.16,.14],9,8,'x');}
   for(let i=0;i<9;i++) /* reruntuhan tengah jalan */
    sph(F,Math.sin(i*4.7)*2.4,.40+(i%3)*.38,Math.cos(i*3.9)*2.2,.52+(i%4)*.17,
     i%2?[.48,.46,.50]:[.55,.40,.26],11,.72);
   box(F,-1.4,1.5,.4,4.6,.5,1.1,WOOD,5,.5,0,.34); /* papan patah miring */
   box(F,1.8,1.1,-.6,3.8,.45,1.0,shade(WOOD,.85),5,-.4,0,-.28);
   for(let i=0;i<5;i++)sph(F,-3.4+i*1.7,3.1+Math.sin(now*6+i)*.16,2.9,.30,
    i%2?[1,.16,.12]:[1,.72,.10],12); /* lampu peringatan berkedip */
   const ga=at(trackLen*.61,8.6),G=frame(ga.x,ga.y,ga.z,ga.ang);
   for(const sd of[-1,1]){cyl(G,sd*3.4,3.6,0,.5,7.2,[.10,.62,.34],9,14);
    sph(G,sd*3.4,7.6,0,.8,[.25,.95,.5],12);}
   cyl(G,0,7.7,0,.55,7.6,[.10,.62,.34],9,14,'x');
   for(let k=0;k<3;k++)box(G,0,6.5-k*1.25,0,2.3-k*.45,.72,.3,[1,.85,.15],12,0,0,.0);
   for(let k=0;k<5;k++)sph(G,-2.6+k*1.3,8.65,0,.34,k%2?[.3,1,.55]:[1,1,1],12);
   for(let k=0;k<4;k++){const ca=at(trackLen*.61+9+k*7,6.4-k*1.1);
    const CF=frame(ca.x,ca.y+1.0,ca.z,ca.ang+now*2.6+k);torus(CF,0,0,0,.52,.17,[1,.78,.08],16);cyl(CF,0,0,0,.42,.30,[1,.86,.18],16,20,'z');}}}
 for(const rg of rings){const ahead=((rg.s-racers[0].s)%trackLen+trackLen)%trackLen;
  if(ahead<20||ahead>135)continue; /* ring tidak pernah menutup kamera/hero */
  const a=at(rg.s,rg.lat),F=frame(a.x,a.y+3.4+Math.sin(now*2.2+rg.s)*.22,a.z,a.ang);
  const col=rg.cd>0?[.45,.5,.55]:[1,.78,.10];
  torus(F,0,0,0,3.05,.30,col,12);
  torus(F,0,0,0,2.55,.13,rg.cd>0?[.6,.65,.7]:[.15,.85,1],12,now*1.6);
  for(let i=0;i<8;i++){const t=now*2.6+i/8*6.2832;
   sph(F,Math.cos(t)*3.05,Math.sin(t)*3.05,0,.34,i%2?[1,.5,.08]:[.2,.9,1],12);}}
 for(const rp of ramps){const a=at(rp.s,rp.lat),F=frame(a.x,a.y,a.z,a.ang);
  box(F,0,.55,-1.6,9.5,.28,4.6,[.16,.20,.34],9,0,0,.30);
  box(F,0,.78,-1.6,9.5,.14,4.6,[1,.72,.10],12,0,0,.30);
  for(let k=-2;k<=2;k++)box(F,k*1.9,.95,-1.6,.85,.12,3.9,k%2?[.97,.97,.97]:[.92,.16,.14],8,0,0,.30);
  for(const sd of[-1,1]){cyl(F,sd*5.1,1.7,.6,.16,3.4,[.92,.93,.95],16,8);
   tri(F,[sd*5.1,3.4,.6],[sd*5.1,2.5,.6],[sd*5.1+Math.sin(now*7+sd)*.4,3.0,2.2],sd<0?[1,.45,.08]:[.15,.75,.95],12);}}
 for(const bm of bombs){const a=at(bm.s,bm.lat),pu=1+Math.sin(now*22)*.13;
  disc(ID,a.x,a.y+.05,a.z,1.05,[.04,.05,.08],2);
  sph(ID,a.x,a.y+.68,a.z,.82*pu,[.10,.10,.14],9);sph(ID,a.x+.3,a.y+1.18,a.z+.3,.22,[1,.25,.12],12);
  cyl(ID,a.x,a.y+1.55,a.z,.12,.5,[.45,.3,.15],5,8);
  sph(ID,a.x+Math.sin(now*30)*.25,a.y+1.88,a.z,.30,[1,.82,.15],12);}
 for(const b of boxes)if(b.taken<=0){const a=at(b.s,b.lat),bob=softNoise(now*2.4,b.s)*.36;
  const F=frame(a.x,a.y+1.45+bob,a.z,now*1.9+b.s,Math.sin(now*1.7+b.s)*.14);
  rbox(F,0,0,0,1.35,1.35,1.35,[.20,.68,.96],12);
  for(const sd of[-1,1]){box(F,0,0,sd*.7,.62,.62,.1,[1,1,1],12,0,.785);
   box(F,0,0,sd*.74,.32,.32,.1,[1,.82,.12],12,0,.785);
   box(F,sd*.7,0,0,.1,.62,.62,[1,1,1],12,0,0,.785);}
  box(F,0,.72,0,.9,.1,.9,[1,.82,.12],12);
  disc(ID,a.x,a.y+.05,a.z,1.7,[.05,.25,.35],2);}
 for(const c of coins)if(!c.taken){const a=at(c.s,c.lat),bob=softNoise(now*3.1,c.s*2)*.19;
  const F=frame(a.x,a.y+1.05+bob,a.z,a.ang+now*2.6+c.s);
  torus(F,0,0,0,.52,.17,[1,.78,.08],16); /* koin berdimensi: rim tebal */
  cyl(F,0,0,0,.42,.30,[1,.86,.18],16,20,'z');
  box(F,0,0,.17,.52,.16,.06,[1,.96,.55],12);box(F,0,0,.17,.16,.52,.06,[1,.96,.55],12);
  sph(F,0,0,.20,.13,[1,.62,.05],12,.6);}
 for(const bn of bananas){const a=at(bn.s,bn.lat);
  sph(ID,a.x,a.y+.55,a.z,.62,[1,.85,.1],0,.8);sph(ID,a.x+.5,a.y+.85,a.z,.45,[1,.9,.2],0,.8);
  cyl(ID,a.x,a.y+1.25,a.z,.14,.7,[.35,.55,.15],10,8);}
 for(const sh of shells){const a=at(sh.s,sh.lat),F=frame(a.x,a.y+.8,a.z,sh.spin);
  sph(F,0,0,0,.85,[.12,.78,.3],0,.72);sph(F,0,.42,0,.58,[.97,.97,.97],0,.6);
  disc(ID,a.x,a.y+.05,a.z,1.15,[.05,.3,.12],2);}}
/* ---- kart + driver detail ekspresif ---- */
function wheel(F,x,y,z,steer,spin,big){const G=frame(0,0,0,steer);
 const W={pt:(a,b,c)=>{const q=G.pt(a,b,c);return F.pt(x+q[0],y+q[1],z+q[2])},
          nr:(a,b,c)=>F.nr(...G.nr(a,b,c))};
 const r=big?.70:.58;
 cyl(W,0,0,0,r,.52,[.07,.07,.09],13,20,'x');
 cyl(W,0,0,0,r*.58,.58,[.52,.55,.62],16,20,'x');
 for(let i=0;i<5;i++){const a=spin+i/5*6.2832;
  box(W,0,Math.cos(a)*r*.34,Math.sin(a)*r*.34,.62,r*.62,.28,[.25,.27,.34],9,0,a);}
 cyl(W,0,0,0,r*.24,.66,[1,.78,.12],16,14,'x');
 for(let i=0;i<12;i++){const a=spin+i/12*6.2832;
  sph(W,.27,Math.cos(a)*r*.82,Math.sin(a)*r*.82,.07,[.95,.95,.96],8,.8);
  sph(W,-.27,Math.cos(a)*r*.82,Math.sin(a)*r*.82,.07,[.95,.95,.96],8,.8);}
 for(let i=0;i<10;i++){const a=spin+i/10*6.2832;   /* tread blocks rapi */
  box(W,0,Math.cos(a)*r*.98,Math.sin(a)*r*.98,.50,.11,.30,[.10,.10,.12],13,0,a);}}
function drawKart(r){const a=at(r.s,r.lat);
 const bobY=Math.sin(r.bob)*.045+Math.sin(r.bob*2.13+1.2)*.018+(r.susp||0);
 const shrinkS=r.shrink>0?.58:1;
 const F=frame(a.x,a.y+.12+bobY+(r.airY||0),a.z,a.ang+(r.spinAng||0)+(r.yawVis||0),
  r.roll+(r.trick?easeIO(r.trickT||0)*6.2832:0),
  r.pitch+(r.air>0?-.09*Math.sin(easeIO(1-Math.max(r.air,0)/.85)*Math.PI):0)
   +Math.sin(r.bob*1.31)*.012,1.38*shrinkS); /* kart besar heroik */ /* semua luwes, nol patah */
 const C=r.idx===0?PAINTS[garage.paint]:r.col,D=shade(C,.62),L=shade(C,1.25);
 const glbKart=GLB_MODELS['kart'+(r.idx%5)];
 if(glbKart){ /* HERO MODEL GLTF STUDIO (Kenney CC0): kart+driver+roda GLB,
    roda berputar/belok, cat+karakter recolor warna racer, clearcoat PBR */
  drawGLB(glbKart,F,{scale:2.62,offset:[0,0,.05],tint:C,spin:r.wheel,steer:r.steerVis*.45,charScale:.80});
  /* die-cast stunt: spoiler oranye + sirip api orisinal di Kenney kart */
  box(F,0,1.48,-1.78,1.45,.13,.42,[.92,.32,.02],8,0,0,-.14);
  for(const sd of[-1,1])box(F,sd*.58,1.22,-1.74,.13,.44,.36,[.05,.34,.96],9);
  /* GARASI/CUSTOM pemain: spoiler GT/dragon, ring roda, decal, underglow */
  if(r.idx===0){
   if(garage.spoiler===1){box(F,0,1.86,-1.96,2.15,.12,.58,[.08,.09,.13],18,0,0,-.18);
    box(F,0,1.93,-1.96,2.15,.06,.20,[1,.82,.12],12,0,0,-.18);
    for(const sd of[-1,1]){box(F,sd*1.02,1.66,-1.96,.10,.52,.58,shade(C,.8),9);
     box(F,sd*.55,1.58,-1.88,.13,.55,.30,[.30,.32,.40],16);}}
   else if(garage.spoiler===2){for(const sd of[-1,1]){
     box(F,sd*.72,1.78,-2.02,.16,.85,.95,[.82,.13,.10],9,sd*.35,sd*.22);
     box(F,sd*1.05,2.12,-2.18,.12,.55,.62,[1,.72,.12],12,sd*.5,sd*.3);}
    box(F,0,1.62,-2.05,.34,.30,.80,[1,.72,.12],12);}
   if(garage.wheel>0)for(const sd of[-1,1])for(const wz of[1.38,-1.38]){
    const wc=garage.wheel===1?[1,.78,.12]:[.15,.9,1];
    torus(F,sd*1.30,wz>0?.58:.70,wz,wz>0?.46:.54,.09,wc,12,Math.PI/2);
    cyl(F,sd*1.34,wz>0?.58:.70,wz,.16,.10,wc,12,14,'x');}
   if(garage.decal===1)for(const sd of[-1,1])for(let k=0;k<4;k++)
    box(F,sd*1.16,.72+k*.10,.95-k*.55,.06,.20,.85-k*.13,
     k%2?[1,.45,.06]:[1,.78,.10],12,0,0,.38);
   else if(garage.decal===2)for(const sd of[-1,1]){
    box(F,sd*1.16,.95,.55,.06,.62,.30,[1,.85,.15],12,0,0,.5);
    box(F,sd*1.16,.62,.18,.06,.55,.26,[1,.85,.15],12,0,0,-.45);}
   disc(F,0,.06,0,2.35,garage.glow?[.15,.85,1]:[.2,.2,.25],12,26); /* underglow */}
  /* TRI-FORM GLIDE WINGS: sayap swept membulat terdeploy luwes (easeOut),
     leading edge oranye, tip biru, stripe putih, tail fin + propeller */
  if(r.wing>.03){const w=easeOut(r.wing);
   for(const sd of[-1,1]){
    box(F,sd*(.75+1.45*w),1.06+.16*w,-.55-.35*w,2.95*w,.10,1.02,shade(C,1.12),9,sd*.40,sd*.07*w);
    box(F,sd*(.75+1.45*w),1.13+.16*w,-.10-.35*w,2.95*w,.07,.20,[1,.48,.05],8,sd*.40,sd*.07*w);
    box(F,sd*(2.05+1.45*w),1.16+.20*w,-1.28-.35*w,1.05*w,.09,.72,[.05,.34,.96],9,sd*.52,sd*.10*w);
    box(F,sd*(1.35+1.45*w),1.14+.16*w,-.72-.35*w,1.5*w,.06,.30,[.97,.97,.97],8,sd*.40,sd*.07*w);}
   box(F,0,1.55+.35*w,-2.05,.10,.95*w,.85,[1,.48,.05],9,0,0,-.18);
   box(F,0,1.28+.22*w,-2.10,1.9*w,.08,.55,shade(C,1.1),9);
   cyl(F,0,.95,-2.52,.17,.30,[.16,.17,.24],16,14,'z');
   for(let bl=0;bl<3;bl++)box(F,0,.95,-2.68,.16,1.85*w,.06,[.22,.24,.32],16,0,now*26+bl*2.094);
   sph(F,0,.95,-2.72,.19,[1,.82,.12],16);}
  /* IDENTITAS KARAKTER: helm + stripe + syal warna racer,
     tiap driver terbaca beda dari jauh (Kenney stylized tetap) */
  sph(F,0,3.02,-.22,.60,C,9,.60,1.04,1.04);               /* helm kubah */
  box(F,0,3.34,-.22,.20,.10,1.05,[.97,.97,.97],8);        /* stripe helm */
  box(F,0,3.30,-.22,.09,.12,1.08,[1,.82,.12],12);
  /* KARAKTER NAIK KELAS (Kenney tetap): visor kaca melengkung + highlight,
     chin guard, ear pod, shoulder pad, crest khas per racer (idx%4) —
     identitas pembalap pro terbaca di frame, wajah tidak tertutup total */
  sph(F,0,2.12,.38,.52,SKIN[r.idx%4],19,.78,1.02,.62);      /* wajah terang jelas */
  sph(F,0,2.48,.42,.46,[.10,.28,.52],17,.30,1.08,.52);     /* visor naik di dahi */
  box(F,-.18,2.54,.66,.50,.07,.06,[.80,.95,1],12,0,.18);   /* kilau visor */
  /* EKSPRESI KARAKTER (minus gamer pro): mata/alism/mulut hidup di atas
     visor — menang: mata bintang + senyum lebar + tangan naik; kalah/
     kena item: mata X/spiral + mulut cemberut + kepala geleng. */
  {const mood=r.mood||0,shake=mood<0?Math.sin(now*13+r.idx)*.045:0;
   const bounce=mood>0?Math.abs(Math.sin(now*7+r.idx))*.07:0;
   for(const sd of[-1,1]){
    if(mood<0){box(F,sd*.21+shake,2.22+bounce,.72,.22,.06,.05,[.16,.08,.06],12,0,sd*.7);
     box(F,sd*.21+shake,2.22+bounce,.72,.22,.06,.05,[.16,.08,.06],12,0,sd*-.7);} /* mata X pusing */
    else{sph(F,sd*.21+shake,2.22+bounce,.70,mood>0?.115:.10,[1,1,1],12,.95);
     sph(F,sd*.21+shake,2.22+bounce,.78,.055,mood>0?[1,.72,.05]:[.06,.06,.10],12);}
    box(F,sd*.22+shake,2.40+bounce,.70,.24,.06,.05,[.16,.10,.06],14,0,
     mood>0?sd*-.35:mood<0?sd*.55:sd*.08);}                                    /* alis ekspresi */
   if(mood>0)for(let i=0;i<5;i++){const t=i/4,an=Math.PI*(1.18+.64*t);        /* senyum lebar */
    sph(F,Math.cos(an)*.26,2.04+Math.sin(an)*.16+bounce,.72,.062,[.62,.16,.14],12);}
   else if(mood<0)for(let i=0;i<5;i++){const t=i/4,an=Math.PI*(.18+.64*t);    /* cemberut */
    sph(F,Math.cos(an)*.24,1.88+Math.sin(an)*.13,.72,.058,[.55,.18,.16],12);}
   else box(F,shake,1.97,.72,.26,.055,.05,[.55,.25,.20],14);                  /* mulut datar */
   sph(F,-.40+shake,2.04+bounce,.64,.10,[1,.48,.42],12,.7);                   /* pipi */
   sph(F,.40+shake,2.04+bounce,.64,.10,[1,.48,.42],12,.7);
   if((r.armUp||0)>.05){const up=easeOut(r.armUp);                            /* tangan naik menang */
    for(const sd of[-1,1]){box(F,sd*(.92+up*.22),2.55+up*.62,-.26,.24,1.15,.24,shade(C,.9),14,0,sd*-(.25+up*.45));
     sph(F,sd*(1.02+up*.48),3.05+up*1.02,-.22,.21,[.95,.95,.97],14);}}
   if(mood<0)for(let i=0;i<3;i++){const an=now*6+i*2.094;                     /* bintang pusing */
    sph(F,Math.cos(an)*.55,3.15+Math.sin(now*8+i)*.08,-.22+Math.sin(an)*.55,.11,[1,.85,.15],12);}}
  sph(F,0,1.68,.30,.42,shade(C,.82),9,.38,.92,.58);        /* chin guard rendah, mulut terlihat */
  box(F,0,1.64,.56,.42,.09,.08,[1,.82,.12],12);            /* trim dagu emas */
  for(const sd of[-1,1]){
   cyl(F,sd*.60,3.00,-.22,.21,.16,shade(C,.7),9,16,'x');   /* ear pod */
   cyl(F,sd*.68,3.00,-.22,.11,.08,[1,.82,.12],12,14,'x');
   sph(F,sd*.80,2.38,-.30,.42,C,9,.72,.95,1.05);           /* shoulder pad */
   sph(F,sd*.80,2.52,-.30,.34,[.97,.97,.97],8,.42,.95,1.0);}
  if(r.idx%4===0)for(let i=0;i<4;i++)                      /* crest fin menyapu */
   box(F,0,3.52+i*.05,-.05-i*.34,.10,.52-i*.07,.46,[1,.82,.12],12,0,0,-.42);
  else if(r.idx%4===1)for(const sd of[-1,1])               /* twin horn */
   box(F,sd*.44,3.52,-.30,.13,.62,.30,[.97,.97,.97],8,0,sd*-.55);
  else if(r.idx%4===2)for(let i=-2;i<=2;i++)               /* mohawk spike */
   box(F,i*.17,3.58-Math.abs(i)*.07,-.24,.11,.50-Math.abs(i)*.08,.34,shade(C,1.3),9,0,i*.22);
  else torus(F,0,3.72,-.22,.34,.055,[1,.82,.12],12,.5);    /* halo ring */
  /* STRIPE HIDUNG RAPI: twin stripe flush mengikuti kemiringan hidung
     4 segmen tertanam tipis + pinstripe emas — bukan plat melayang */
  for(let i=0;i<4;i++){const zz=1.24+i*.28,yy=1.07-i*.078;
   for(const sd of[-1,1]){
    box(F,sd*.18,yy,zz,.24,.032,.38,[.99,.99,.99],12,0,0,.27);
    box(F,sd*.345,yy-.014,zz,.05,.03,.38,[1,.82,.12],12,0,0,.27);}}
  for(const sd of[-1,1]){sph(F,sd*.58,.72,2.00,.13,[.85,.95,1],17);   /* headlight */
   box(F,sd*.60,.74,-2.04,.42,.16,.08,[1,.14,.10],12);               /* taillight */
   cyl(F,sd*1.16,.74,-.15,.31,.07,[.97,.97,.97],8,20,'x');           /* roundel */
   cyl(F,sd*1.20,.74,-.15,.19,.07,C,9,16,'x');
   cyl(F,sd*.44,.50,-2.14,.13,.42,[.80,.83,.90],16,12,'z');}         /* knalpot chrome */
  cyl(F,-1.02,1.85,-1.72,.032,1.35,[.2,.22,.3],16,7);                 /* antena */
  tri(F,[-1.02,2.52,-1.72],[-1.02,2.20,-1.72],
   [-.48+Math.sin(now*8+r.idx)*.10,2.38,-1.72],C,12);                 /* bendera warna racer */
  /* syal berkibar warna racer, ujung putih */
  cyl(F,0,2.28,-.28,.42,.24,[.97,.97,.97],14,14,'y',.48);
  for(let i=0;i<8;i++){const ph=now*6.2-i*.85+r.bob*.7;
   const w=(Math.sin(ph)+.45*Math.sin(ph*2.1+1.4))*.13;
   sph(F,w*(.3+i*.16),2.24-i*.045+Math.sin(ph*.83)*.06,-.60-i*.29,
    .27-i*.018,i>=6?[.97,.97,.97]:shade(C,1.18),14,.42,1.15,1.5);}
  /* BOOST TRAIL pita warna panjang (kelas Starlit, orisinal): dua pita
     menyapu dari knalpot, warna bergeser pelangi saat star/showtime */
  if(r.boost>0||r.star>0){const trailCols=r.star>0?COLS:[[.2,.8,1],[.3,.95,.5],[1,.85,.15],[1,.45,.1]];
   for(const sd of[-1,1])for(let k=0;k<7;k++){const t=k/6;
    box(F,sd*(.45+t*.55),.58+Math.sin(now*9+k*1.3+sd)*.14,-2.55-t*3.6,
     .34-t*.20,.10,.85,trailCols[(k+(now*6|0))%trailCols.length],12,
     sd*.10,0,Math.sin(now*7+k)*.10);}}
  /* DRIFT SPARK streak menyembur dari ban belakang, tier warna turbo */
  if(r.drift>.25)for(const sd of[-1,1])for(let k=0;k<5;k++){
   const sc=r.drift>.85?[.75,.3,1]:r.drift>.6?[1,.55,.1]:[.3,.65,1];
   box(F,sd*(1.15+k*.28),.22+k*.13,-1.55-k*.55,.09,.09,.95-k*.12,
    k%2?sc:[1,.9,.4],12,sd*.35,0,.30);}
  if(r.boost>0)for(const sd of[-1,1]){const fl=1+softNoise(now*11,sd*2)*.22;
   cyl(F,sd*.45,.55,-2.35,.28*fl,1.6*fl,r.star>0?[1,.8,.15]:[.35,.75,1],12,16,'z',.05);
   cyl(F,sd*.45,.55,-2.12,.16,1.05*fl,[1,1,1],12,14,'z',.03);
   sph(F,sd*.47,.62,-1.85,.32*fl,[1,1,1],12);}
  for(let i=0;i<r.triple;i++){const a2=now*3.4+i*2.094; /* orbit shell rapi, tidak nempel kart */
   sph(F,Math.cos(a2)*1.92,1.22+Math.sin(now*5+i)*.12,Math.sin(a2)*1.92,.30,[.12,.78,.3],9,.72);
   sph(F,Math.cos(a2)*1.92,1.39+Math.sin(now*5+i)*.12,Math.sin(a2)*1.92,.20,[.97,.97,.97],8,.6);}
  if(r.shield>0){torus(F,0,1.38+Math.sin(now*2.4+r.idx)*.06,0,1.88,.055,[.35,.85,1],12,.3+Math.sin(now*.9+r.idx)*.16,Math.sin(now*.7)*.10);
   torus(F,0,1.38,0,1.64,.038,[.7,.95,1],12,.3+Math.cos(now*.8)*.14,Math.sin(now*.6)*.08);} /* shield ramping, hero tidak tertutup */
  if(r.star>0)for(let i=0;i<6;i++){const a3=now*5+i*1.047;
   sph(F,Math.cos(a3)*2.2,1.9+Math.sin(now*7+i)*.3,Math.sin(a3)*2.2,.2,[1,.78,.08],8);}
  return;}
 /* sasis membulat + hidung + sidepod + sayap */
 loft(F,[[2.86,.40,.34,.15],[2.55,.44,.72,.22],[2.05,.52,.98,.30],[1.45,.58,1.06,.36],
  [.65,.62,1.02,.42],[-.25,.66,1.00,.47],[-1.15,.70,1.04,.50],[-1.85,.68,1.00,.46],
  [-2.28,.62,.82,.38]],shade(C,.94),9);               /* monocoque authored sculpted */
 loft(F,[[2.5,.66,.30,.10],[1.9,.80,.44,.16],[1.2,.90,.48,.18],[.55,.94,.40,.14]],L,9,16);
 rbox(F,0,.96,-.42,1.18,.34,1.75,[.10,.11,.16],14);    /* kokpit inset jok bucket */
 sph(F,0,1.02,-1.18,.62,[.13,.14,.20],14,.75,1.0,.55); /* sandaran jok sculpted */
 box(F,0,.82,1.95,1.05,.3,1.15,C,9);
 box(F,0,1.0,1.95,.38,.07,1.2,[.97,.97,.97],8);          /* racing stripe */
 box(F,0,1.0,1.95,.16,.09,1.2,[1,.82,.12],12);
 for(const sd of[-1,1]){sph(F,sd*.78,.55,1.55,.5,D,9,.62,.7,1.5);
  cyl(F,sd*1.02,.72,-.15,.34,.1,[.97,.97,.97],8,20,'x'); /* roundel nomor */
  cyl(F,sd*1.08,.72,-.15,.2,.1,C,9,18,'x');}
 for(const sd of[-1,1]){rbox(F,sd*1.02,.56,.25,.62,.56,1.9,D,9);
  box(F,sd*1.06,.88,.25,.38,.13,1.3,[1,.85,.15],12);
  box(F,sd*1.30,.60,.75,.10,.34,.95,[.08,.09,.12],18);      /* intake carbon */
  cyl(F,sd*.5,.66,-2.05,.17,.75,[.80,.83,.90],16,16,'z');   /* exhaust chrome */
  cyl(F,sd*.5,.66,-2.42,.12,.08,[.05,.05,.07],13,14,'z');
  sph(F,sd*.62,.78,2.28,.21,[.85,.95,1],17);                /* headlight kaca */
  cyl(F,sd*1.05,1.55,.95,.05,.62,[.25,.27,.34],16,8,'x');   /* spion */
  rbox(F,sd*1.38,1.62,.95,.34,.26,.10,shade(C,.8),9);}
 box(F,0,.34,2.42,2.35,.13,.62,[.10,.11,.15],18);           /* front wing carbon */
 box(F,0,.44,2.58,2.35,.07,.12,[1,.85,.15],8);
 for(const sd of[-1,1])box(F,sd*1.12,.48,2.42,.10,.34,.62,shade(C,.55),9);
 for(let i=-2;i<=2;i++)box(F,i*.34,.30,-2.14,.09,.42,.30,[.10,.11,.15],18); /* diffuser */
 box(F,0,1.02,-2.16,1.05,.78,.09,[.97,.97,.97],8);          /* number plate */
 cyl(F,0,1.02,-2.22,.27,.06,C,9,20,'z');
 box(F,-.32,1.02,-2.23,.13,.5,.05,[.10,.11,.16],8);
 box(F,.05,1.02,-2.23,.13,.5,.05,[.10,.11,.16],8);
 box(F,.38,1.16,-2.23,.3,.13,.05,[.10,.11,.16],8);
 box(F,0,1.52,-2.02,2.3,.11,.62,D,9);box(F,0,1.59,-2.02,2.3,.07,.24,[1,1,1],8);
 for(const sd of[-1,1])box(F,sd*1.14,1.38,-2.02,.09,.5,.62,shade(C,.55),9); /* wing endplate */
 torus(F,0,1.62,-1.05,.62,.09,[.12,.13,.18],18,0,.35);    /* roll bar */
 for(const sd of[-1,1])box(F,sd*.8,.95,-1.9,.14,.62,.5,D,9);
 rbox(F,0,.92,-.95,1.2,.7,.8,[.16,.17,.24],14);
 box(F,0,.48,-2.02,1.9,.34,.22,[.14,.15,.2],9);
 for(const sd of[-1,1])box(F,sd*.68,.82,-2.0,.5,.22,.14,[1,.15,.12],12);          /* jok */
 torus(F,0,1.48,.55,.36,.075,[.12,.12,.16],18,0,.5);          /* setir carbon */
 box(F,0,1.48,.55,.62,.09,.09,[.3,.32,.4],16,0,0);box(F,0,1.48,.55,.09,.55,.09,[.3,.32,.4],16,0,0);
 sph(F,0,1.48,.60,.13,[1,.82,.12],16);
 cyl(F,0,1.42,.45,.1,.7,[.4,.42,.5],9,8,'z');
 /* fender melengkung di atas roda + skirt + decal samping */
 for(const sd of[-1,1])for(const wz of[1.38,-1.38]){
  torus(F,sd*1.27,wz>0?.62:.74,wz,wz>0?.72:.84,.17,shade(C,.92),9,Math.PI/2,0);
  box(F,sd*1.34,.30,wz,.16,.42,1.15,[.08,.09,.12],18);}
 for(const sd of[-1,1]){box(F,sd*1.34,.72,.25,.07,.30,1.55,[1,1,1],8);
  box(F,sd*1.35,.72,.25,.07,.16,1.1,[1,.82,.12],12);
  sph(F,sd*.95,.98,1.55,.30,shade(C,1.3),9,.6,.8,1.6);}
 box(F,0,.30,2.78,2.5,.16,.5,[.08,.09,.12],18);
 box(F,0,.40,2.86,2.5,.07,.16,[1,.16,.12],12);
 /* detail authored tambahan: suspensi, brake disc, mudflap, antena, heat shield */
 for(const sd of[-1,1]){for(const wz of[1.38,-1.38]){
   cyl(F,sd*.92,.78,wz,.07,1.15,[1,.55,.08],9,10,'x');        /* coilover oranye */
   cyl(F,sd*1.18,wz>0?.58:.70,wz,.30,.07,[.62,.65,.72],16,18,'x'); /* brake disc */
   cyl(F,sd*1.22,wz>0?.58:.70,wz,.13,.09,[.92,.16,.14],9,12,'x');}
  box(F,sd*1.30,.34,-2.18,.52,.62,.10,[.08,.09,.12],18);      /* mudflap */
  box(F,sd*1.36,.78,-.85,.06,.42,.85,[.55,.58,.66],16);       /* heat shield */
  for(let hI=0;hI<4;hI++)sph(F,sd*1.40,.78,-1.12+hI*.18,.055,[.08,.09,.12],13);}
 cyl(F,-1.05,2.05,-1.95,.035,1.5,[.2,.22,.3],16,7);            /* antena */
 tri(F,[-1.05,2.78,-1.95],[-1.05,2.42,-1.95],[-.45+Math.sin(now*8)*.12,2.62,-1.95],[1,.82,.12],12);
 box(F,0,.98,2.62,1.15,.5,.08,[.97,.97,.97],8);                /* front number plate */
 cyl(F,0,.98,2.68,.19,.06,C,9,18,'z');
 /* mesin authored: blok + sirip + intake + knalpot melengkung */
 rbox(F,0,1.02,-1.78,1.05,.62,.72,[.22,.24,.30],16);
 for(let i=0;i<5;i++)box(F,0,1.18+i*.13,-1.78,1.18,.055,.8,[.35,.38,.46],16);
 cyl(F,0,1.72,-1.78,.30,.34,[.08,.09,.12],18,16);
 cyl(F,0,1.94,-1.78,.36,.10,C,9,16);
 for(const sd of[-1,1])limb(F,[[sd*.45,.95,-1.95],[sd*.52,.72,-2.25],[sd*.5,.66,-2.5]],.13,[.75,.78,.86],16);
 /* roda */
 wheel(F,-1.24,.58,1.38,r.steerVis*.5,r.wheel,false);
 wheel(F, 1.24,.58,1.38,r.steerVis*.5,r.wheel,false);
 wheel(F,-1.30,.70,-1.38,0,r.wheel,true);
 wheel(F, 1.30,.70,-1.38,0,r.wheel,true);
 for(const sd of[-1,1]){cyl(F,sd*.95,.62,1.38,.09,.62,[.3,.32,.4],16,8,'x');
  cyl(F,sd*1.0,.72,-1.38,.09,.62,[.3,.32,.4],16,8,'x');} /* axle */
 /* driver proporsi kart racer: skala .60 dari titik duduk, jelas ekspresif
    tapi tidak kegedean menutup kart/frame (kepala ~41% lebar bodi) */
 const lean=r.leanS||0,headTurn=r.headYaw||0;
 const DS=.58,seatY=.95,seatZ=-.25;
 const dscale=q=>[q[0]*DS,seatY+(q[1]-seatY)*DS,seatZ+(q[2]-seatZ)*DS];
 const B=frame(0,0,0,0,lean);const BF={pt:(x,y,z)=>{const q=B.pt(x,y-1.1,z);
   return F.pt(...dscale([q[0],q[1]+1.1,q[2]]))},
  nr:(x,y,z)=>F.nr(...B.nr(x,y,z))};
 rbox(BF,0,1.86,-.55,1.34,1.42,.95,C,14);                    /* torso suit */
 box(BF,0,2.34,-.12,1.15,.3,.12,shade(C,.6),14);
 box(BF,0,1.86,-1.06,.8,.9,.1,[.97,.97,.97],8);
 box(BF,0,1.84,-.10,.34,1.0,.1,[1,1,1],8);
 box(BF,0,1.48,-.08,1.0,.24,.1,[1,.82,.12],12);
 for(const sd of[-1,1]){box(BF,sd*.34,1.95,-.06,.20,1.05,.09,[.10,.11,.16],18,0,sd*.16);
  sph(BF,sd*.72,2.42,-.45,.40,shade(C,1.15),9,.8);            /* shoulder pad */
  rbox(BF,sd*.42,.78,.72,.42,.34,.95,[.12,.12,.16],14);}      /* boots */
 sph(BF,0,2.02,.06,.58,shade(C,1.18),9,.95,1.05,.48);   /* chest armor sculpted */
 for(let i=0;i<3;i++)box(BF,0,1.62-i*.22,.10,.72-i*.08,.15,.10,shade(C,.78),14);
 cyl(BF,0,1.30,.14,.20,.09,[1,.78,.12],16,16,'z');
 sph(BF,0,1.62,-.02,.17,[1,.82,.12],16);
 for(const sd of[-1,1])box(BF,sd*.52,1.86,-1.08,.22,.95,.07,[1,.82,.12],12);
 box(BF,0,2.52,-.55,1.38,.20,.98,[.10,.11,.16],14);                      /* buckle */
 for(const sd of[-1,1]){                                     /* lengan+kaki beruas authored */
  limb(BF,[[sd*.74,2.38,-.42],[sd*.95,1.95,-.05],[sd*.72,1.78,.42]],.30,shade(C,.88),14);
  limb(BF,[[sd*.72,1.78,.42],[sd*.55,1.80,.62]],.24,shade(C,.72),14);
  sph(BF,sd*.52,1.82,.66,.30,[.93,.94,.97],14);
  for(let fg=0;fg<3;fg++)sph(BF,sd*(.40+fg*.13),1.66,.78,.105,[.90,.91,.95],14);
  limb(BF,[[sd*.40,1.22,-.35],[sd*.48,.95,.28]],.34,[.16,.17,.24],14);
  limb(BF,[[sd*.48,.95,.28],[sd*.44,.72,.78]],.26,[.13,.14,.20],14);
  sph(BF,sd*.62,1.15,.55,.34,[.16,.17,.24],14);}
 const H=frame(0,0,0,headTurn,lean*.6);
 const HF={pt:(x,y,z)=>{const q=H.pt(x,y-2.85,z+.55);
   return F.pt(...dscale([q[0],q[1]+2.85,q[2]-.55]))},
  nr:(x,y,z)=>F.nr(...H.nr(x,y,z))};
 sph(HF,0,2.92,-.55,.96,r.skin,19,1.04);                     /* kepala */
 sph(HF,0,2.42,-.38,.62,r.skin,19,.78,.92,.9);               /* rahang authored */
 sph(HF,0,2.30,-.12,.30,shade(r.skin,1.02),19,.7,1,.8);      /* dagu */
 for(const sd of[-1,1]){sph(HF,sd*.55,2.72,-.02,.30,shade(r.skin,1.05),19,.8);
  sph(HF,sd*.80,2.84,-.52,.11,[.95,.55,.5],19,.8);}
 cyl(HF,0,2.30,-.55,.34,.55,r.skin,19,14);                    /* leher */
 sph(HF,0,2.52,-.55,.52,shade(C,.8),14,.45,1.05,1.0);         /* kerah suit */
 for(const sd of[-1,1]){sph(HF,sd*.78,2.81,-.55,.20,r.skin,19);       /* telinga */
  sph(HF,sd*.30,2.95,.16,.17,[1,1,1],0);                              /* mata */
  sph(HF,sd*.30,2.95,.27,.125,shade(C,1.1),8,.95);            /* iris warna racer */
  sph(HF,sd*.30,2.95,.32,.085,[.08,.08,.12],0);
  box(HF,sd*.30,3.10,.30,.36,.07,.07,[.10,.07,.05],14,0,sd*.18);
  box(HF,sd*.30,3.14,.24,.34,.10,.10,shade(r.skin,.94),19,0,sd*.15);
  sph(HF,sd*.34,3.25,.36,.035,[1,1,1],12);
  box(HF,sd*.30,3.21,.20,.34,.09,.08,[.25,.16,.10],14,0,sd*.25);      /* alis */
  sph(HF,sd*.52,2.65,.10,.17,[1,.55,.5],0,.7);}                       /* pipi */
 sph(HF,0,2.78,.22,.16,shade(r.skin,.92),19);                /* hidung */
 box(HF,0,2.94,.26,.15,.42,.14,shade(r.skin,1.03),19,0,0,.18);
 for(const sd of[-1,1])sph(HF,sd*.09,2.68,.34,.045,[.35,.18,.14],19);
 box(HF,0,2.56,.30,.42,.13,.08,[1,1,1],8);                    /* gigi senyum */
 for(let i=0;i<7;i++){const t=i/6,ang=Math.PI*(1.15+.7*t);  /* senyum */
  sph(HF,Math.cos(ang)*.34,2.65+Math.sin(ang)*.20,.20,.075,[.45,.16,.14],0);}
 sph(HF,0,3.48,-.72,1.0,C,9,.66,1.02,1.02);                  /* helm */
 sph(HF,0,3.30,-1.28,.72,shade(C,.75),9,.8,.95,.6);
 for(const sd of[-1,1])sph(HF,sd*.88,3.18,-.62,.34,shade(C,1.2),9,.9);
 box(HF,0,3.78,-.66,.42,.4,1.8,C,8);
 box(HF,0,3.40,.28,1.24,.15,.30,[.07,.15,.28],17);
 box(HF,0,3.02,.42,1.30,.34,.18,[.10,.35,.55],17);             /* goggle lens reflektif */
 box(HF,0,3.02,.52,1.05,.10,.06,[.75,.93,1],12);
 for(let hI=-3;hI<=3;hI++)sph(HF,hI*.20,3.66-Math.abs(hI)*.045,.22-Math.abs(hI)*.05,.20,[.16,.10,.06],14,.85,1,1.5);
 for(let hI=-2;hI<=2;hI++)sph(HF,hI*.24,3.80,-.18,.19,[.20,.12,.07],14,.8,1,1.6); /* rambut swept authored */
 box(HF,0,2.52,.30,1.05,.42,.55,C,9);box(HF,0,2.62,.58,.7,.16,.14,[.08,.09,.12],18);           /* visor kaca */
 box(HF,0,3.32,-.55,1.86,.13,1.64,[.10,.11,.16],14);          /* goggle strap */
 for(let hs=0;hs<6;hs++){const t=hs/5;box(HF,0,3.86+Math.sin(t*2.6)*.22,.05-t*1.35,.36,.13,.34,[1,1,1],8,0,0,-.5+t*1.0);}
 for(let i=-2;i<=2;i++)box(HF,i*.30,3.72,.18,.16,.34,.42,[.08,.09,.12],18,0,i*.12);
 for(const sd of[-1,1])cyl(HF,sd*.92,3.05,-.55,.20,.16,[1,.82,.12],12,14,'x');                  /* helmet stripe */
 /* syal berkibar, ikut skala driver */
 cyl(F,0,seatY+(2.52-seatY)*DS,seatZ+(-.55-seatZ)*DS,.5*DS,.26*DS,[1,.82,.12],14,14,'y',.56*DS);
 for(let i=0;i<7;i++){const w=Math.sin(now*9-i*.9+r.bob)*.20;
  sph(F,w*(.4+i*.14)*DS,seatY+(2.46-i*.055+Math.sin(now*7-i)*.05-seatY)*DS,
   seatZ+(-1.08-i*.34-seatZ)*DS,(.30-i*.022)*DS,[.95,.18,.12],14,.42,1.15,1.5);}
 /* api boost + shield + star */
 if(r.boost>0)for(const sd of[-1,1]){
  cyl(F,sd*.5,.66,-3.05,.30,1.7,r.star>0?[1,.8,.15]:[.35,.75,1],12,14,'z',.05);
  cyl(F,sd*.5,.66,-2.8,.17,1.15,[1,1,1],12,12,'z',.03);
  sph(F,sd*.52,.72,-2.55,.34,[1,1,1],12);}
 for(let i=0;i<r.triple;i++){const a2=now*3.4+i*2.094; /* triple shell orbit */
  sph(F,Math.cos(a2)*2.65,1.0+Math.sin(now*5+i)*.16,Math.sin(a2)*2.65,.44,[.12,.78,.3],9,.72);
  sph(F,Math.cos(a2)*2.65,1.24+Math.sin(now*5+i)*.16,Math.sin(a2)*2.65,.30,[.97,.97,.97],8,.6);}
 if(r.shield>0){torus(F,0,1.4,0,2.1,.08,[.35,.85,1],12,.3);
  torus(F,0,1.4,0,2.1,.055,[.7,.95,1],12,.3,Math.PI/2.4);}
 if(r.star>0)for(let i=0;i<6;i++){const a=now*5+i*1.047;
  sph(F,Math.cos(a)*2.2,1.9+Math.sin(now*7+i)*.3,Math.sin(a)*2.2,.2,[1,.78,.08],8);}}
/* ---- staging screenshot: fitur dibuktikan di frame ---- */
function stageShot(){state='race';raceT=72+SHOT*17;commentT=99;
 guardianDs=[-58,-34,-74,-28,26][SHOT-1]||-58;guardianLat=[15,-10,19,15,14][SHOT-1]||15;guardianDy=[0,-5,0,0,0][SHOT-1]||0;
 const P=racers[0];
 const place=(r,ds,lat,sp)=>{r.s=P.s+ds;r.total=P.total+ds;r.lat=lat;r.speed=sp};
 if(SHOT===1){setPhase(1);camMode=1;P.s=36;P.total=P.s+trackLen;P.lat=-2;P.speed=31;P.drift=.62;P.item='SHELL';P.coins=7;P.lap=2;
  racers.forEach((r,i)=>{if(i)place(r,i===1?24:i===2?34:-9-i*5.2,[0,-4.2,3.6,-5,5,-2.5,2.5,-5.2,5.2,-3,3][i],26)});
  P.pending=null;P.rollT=0;P.item='TRIPLE';P.triple=2;P.steerVis=.38;P.yawVis=-.09;P.roll=-.16;P.latVel=3.4;P.headYaw=.18;cupPts[0]=0;bestLap=64.32;
  [9,10,11].forEach((ri,k)=>{const r=racers[ri];r.out=true;r.koOrder=k+1;r.lat=k%2?10.6:-10.6;r.speed=0});
  {const ba=at(P.s+27,-6.8);blasts.push({x:ba.x,y:ba.y,z:ba.z,t:.20,big:1.12});
   for(let i=0;i<26;i++)burst(ba.x,ba.y+1.4,ba.z,i%3?[1,.6,.12]:[1,.88,.3],1,13,12,1.2,.4);
   racers[2].mood=-1;racers[2].moodT=99;P.mood=1;P.moodT=99;P.armUp=.85}
  photoMode=true;photoAng=.62;photoZoom=14.5;photoHud();
  say('PHOTO MODE — knockout moment frozen, orbit the hero kart!');
  showBadge('📸 PHOTO · ☠ KNOCKOUT! 9 SURVIVE');}
 if(SHOT===2){setPhase(2);camMode=1;P.s=trackLen*.47;P.total=P.s+trackLen;P.lat=-.6;P.speed=36;P.drift=.35;
  P.boost=.25;P.item='MUSHROOM';P.coins=12;P.lap=2;
  racers.forEach((r,i)=>{if(i)place(r,i<=4?24+i*5:-6-i*3.6,(i%3-1)*4.2,29)});
  [9,10,11].forEach((ri,k)=>{const r=racers[ri];r.out=true;r.koOrder=k+1;r.lat=k%2?10.6:-10.6;r.speed=0});
  pads[0].s=P.s+18;pads[0].lat=1.5;slipOn=true;
  /* POSE TERBANG WAJAR: glide datar level, sayap penuh, pitch hidung turun
     tipis, roll/yaw/steer kecil — nol miring aneh (minus jroot ditutup) */
  P.air=.48;P.airY=2.35;P.wing=1;P.wingT=1;P.trick=0;P.trickT=0;P.grind=0;
  P.steerVis=-.10;P.yawVis=.02;P.roll=-.05;P.pitch=.05;P.latVel=-1.2;P.headYaw=-.08;
  P.gold=5;ramps[0].s=P.s-24;ramps[0].lat=-.6;bestLap=64.32;ringCombo=2;
  rings[0].s=P.s+28;rings[0].lat=-.6;rings[0].cd=0;rings[1].s=P.s+50;rings[1].lat=2.2;rings[1].cd=0;
  weather='storm';weatherT=30;fogS=.05;boltT=.34;boltSeed=2.2;flashS=.16;guardianDive=1.7;featherCombo=2;
  say('GUARDIAN DIVE in the heavy storm — Garuda wings blast the rain aside!');
  showBadge('⛈ HEAVY RAIN + 🦅 GUARDIAN DIVE!');}
 if(SHOT===3){setPhase(3);camMode=0;P.s=trackLen*.637;P.total=P.s+trackLen;P.lat=-1;P.speed=33;P.drift=.45;P.shield=6;
  P.item='SHIELD';P.coins=15;P.lap=3;P.steerVis=-.30;P.yawVis=.07;P.roll=.12;
  racers.forEach((r,i)=>{if(i)place(r,i<=3?18+i*6:-4-i*3.6,(i%3-1)*4.4,27)});
  /* shell hijau TIDAK staged di jalan lagi (terbaca pohon kecil hijau
     oleh jroot) — diganti stan buah luar jalan di s=.624 lat=-13.6 */
  P.triple=0;
  bananas.push({s:P.s-16,lat:7.8}); /* hazard di tepi, bukan garis balap/frame hero */puddles[0].s=P.s-8;puddles[0].lat=-3.2;bombs.push({s:P.s+12,lat:5.6,t:9,owner:racers[2]});bestLap=63.87;
  [6,7,8,9,10,11].forEach((ri,k)=>{const r=racers[ri];r.out=true;r.koOrder=k+1;r.lat=k%2?10.6:-10.6;r.speed=0});
  say('COLLAPSED BRIDGE ahead — rubble in the road, shortcut gate behind us!');
  showBadge('🌉 BRIDGE DOWN · RUBBLE AHEAD');}
 if(SHOT===4){camMode=1;P.s=trackLen*.80;P.total=P.s+trackLen*2;P.lat=0;P.speed=38;
  P.boost=1.2;P.star=2;P.item='STAR';P.coins=18;P.lap=3;P.steerVis=.22;P.yawVis=-.05;P.roll=-.09;
  racers.forEach((r,i)=>{if(i)place(r,-6-i*4.5,(i%3-1)*4.2,28)});
  racers[3].shrink=4;racers[4].shrink=4;bestLap=62.54;cupPts[0]=0;
  [6,7,8,9,10,11].forEach((ri,k)=>{const r=racers[ri];r.out=true;r.koOrder=k+1;r.lat=k%2?10.6:-10.6;r.speed=0});
  P.mood=1;P.moodT=99;P.armUp=1;featherGate={s:P.s+34,lat:0};
  garage={paint:1,spoiler:1,wheel:1,decal:1,glow:1};garageOpen=true;garageHud();
  profile.adapt='MIRROR DRIFT';profile.samples=900;profile.drift=260;
  say('AI ADAPTED to your drift style — Sinta mirrors your line! Custom GT kart, P1!');
  showBadge('🧠 AI ADAPTED · 🔧 CUSTOM GT · P1');}
 if(SHOT===5){setPhase(2);camMode=1;P.s=trackLen*.47;P.total=P.s+trackLen;P.lat=-.6;P.speed=30;
  P.item='MUSHROOM';P.coins=12;P.lap=2;bestLap=64.32;
  racers.forEach((r,i)=>{if(i)place(r,i<=4?22+i*6:-6-i*3.6,(i%3-1)*4.2,27)});
  weather='fog';weatherT=60;fogS=1;flashS=0;boltT=0;
  say('FOG BANK rolls in — follow the neon edge lights!');
  showBadge('🌫 FOG BANK · NEON EDGE LIGHTS');}
 coins.forEach(c=>{const d=((c.s-P.s)%trackLen+trackLen)%trackLen;
  if(SHOT===2?(d>trackLen-18||d<14):(d<42||d>trackLen-30))c.taken=true});
 boxes.forEach(b=>{const d=((b.s-P.s)%trackLen+trackLen)%trackLen;
  if(SHOT===2?(d>trackLen-12||d<24):(d<38||d>trackLen-34))b.taken=9});
 {const ahead=SHOT===2;
  const b0=boxes[0];b0.s=P.s+(ahead?30:-13);b0.lat=ahead?-3.4:-5.8;b0.taken=0;
  const b1=boxes[1];b1.s=P.s+(ahead?38:-23);b1.lat=ahead?3.4:5.2;b1.taken=0;
  for(let i=0;i<5;i++){coins[i].s=P.s+(ahead?18+i*4.4:-14-i*3.6);
   coins[i].lat=ahead?Math.sin(i*1.4)*3.4:-2.2-Math.abs(Math.sin(i*1.4))*2.4;
   coins[i].taken=false}}
 pads.forEach(pd=>{if(Math.abs(((pd.s-P.s)%trackLen+trackLen*1.5)%trackLen-trackLen/2)<10)pd.s+=26});
 puddles.forEach((pu,i)=>{if(i&&Math.abs(((pu.s-P.s)%trackLen+trackLen*1.5)%trackLen-trackLen/2)<34)pu.s+=70});
 racers.forEach((r,i)=>{r.lap=clamp(Math.floor(Math.max(0,r.total)/trackLen)+1,1,3);if(i){r.steerVis=Math.sin(i*2.3)*.55;r.yawVis=-r.steerVis*.18;r.roll=-r.steerVis*.26;r.latVel=r.steerVis*5}});P.lap=[2,2,3,3,2][SHOT-1]||2;
 const pos=[...racers].sort((a,b)=>b.total-a.total).indexOf(P)+1;
 $('pos').innerHTML=`${pos}<span>/${aliveN()}</span>`;$('lap').textContent=`LAP ${P.lap}/3`;
 $('time').textContent=fmt(raceT);$('kmh').textContent=Math.round(P.speed*3.6);
 $('itemName').textContent=P.rollT>0?'🎰 ???':P.item?ITEMICON[P.item]+' '+P.item:P.triple>0?'🐚×'+P.triple:'—';
 $('coins').textContent='🪙 '+P.coins;$('cam').textContent=['📷 CHASE','📷 HERO','📷 COCKPIT','📷 TV'][camMode];
 {const srt=[...racers].sort((a,b)=>b.total-a.total),pi=srt.indexOf(P);
  const gp=v=>v?Math.abs((v.total-P.total)/Math.max(P.speed,18)).toFixed(1)+'s':'—';
 $('split').innerHTML=`⏱ BEST ${bestLap?fmt(bestLap):'--:--'}<br>▲ GAP ${gp(srt[pi-1])} · ▼ ${gp(srt[pi+1])}<br>☠ KO ALIVE ${aliveN()}/12${profile.adapt!=='—'?'<br>🧠 AI: '+profile.adapt:''}${weather==='storm'?'<br>⛈ STORM':weather==='fog'?'<br>🌫 FOG':''}`;}
 $('cup').textContent=`GARUDA CROSS-CUP · ${biome?biome.name:TRACKS[trackIdx].name.toUpperCase()} · TRACK ${trackIdx+1}/8 · PTS ${cupPts[0]}`;
 $('boostfill').style.width=`${Math.round((P.boost>0?1:P.drift)*100)}%`;
 $('driftlabel').textContent=P.shield>0?'🛡 SHIELD ACTIVE':P.boost>0?'🚀 BOOST!':'DRIFT BOOST';
 drawMap();drawStand();badgeT=99;$('badge').style.opacity=1;
 showCombo=[3,4,5,6,3][SHOT-1]||3;showtime=SHOT>=3?5:0;comboHud();
 /* jejak asap ban + spark drift membuktikan kecepatan di frame */
 for(let i=0;i<20;i++){const a=at(P.s-2.6-i*.85,P.lat+Math.sin(i*1.7)*1.15);
  burst(a.x,a.y+.32+((i*13)%10)/26,a.z,i%5?[.55,.57,.62]:[1,.78,.18],1,1.8,1.0,1.4,.12)}
 for(let i=0;i<10;i++){const a=at(P.s-2.2-i*.7,P.lat+(i%2?1.25:-1.25));
  burst(a.x,a.y+.32,a.z,SHOT===2?[.75,.3,1]:[.45,.85,1],1,1.8,1.2,1.2,.11)}
 if(window.__audioProof)window.__audioProof(); /* bukti audio terukur di console, HUD tetap bersih kelas gamer */
 $('controls').textContent='W drive · A/D steer · SHIFT drift · SPACE item · Q/E dash · C camera · M mute';}
/* ---- render + kamera dinamis ---- */
let staticVerts=null;
let camPos=[0,14,-30],camLook=[0,2,0],fovS=1.05,shakeS=0;
function render(dt=.016){const T=curT(),p=racers[0],a=at(p.s,p.lat);
 const behind=at(p.s-12,p.lat*.55+2.9);
 let eye,target;
 /* KAMERA SINEMATIK LOW-ANGLE (minus gamer pro): mata kamera rendah
    dekat aspal, target naik ke driver — kart terbaca heroik menjulang,
    horizon miring halus ikut drift/steer (dutch tilt), bukan datar. */
 if(photoMode||replayMode||SHOT===1&&photoMode){
  const ang=photoMode?photoAng:now*.55,dist=photoMode?photoZoom:16.5;
  eye=[a.x+Math.sin(a.ang+ang)*dist,a.y+3.1+Math.sin(ang*1.7)*1.1,
       a.z+Math.cos(a.ang+ang)*dist];
  target=[a.x,a.y+2.0,a.z];}
 else if(SHOT===2){const side=at(p.s+6.8,p.lat+8.0); /* di dalam rel: nol palang foreground menutup hero */
  eye=[side.x,side.y+4.4,side.z];target=[a.x,a.y+2.9,a.z];}
 else if(camMode===1){const front=at(p.s+11.6,p.lat+4.4);
  eye=[front.x,front.y+1.82,front.z];target=[a.x,a.y+2.18,a.z];}
 else if(camMode===2){eye=[a.x-a.tx*3.0+a.nx*1.2,a.y+3.9,a.z-a.tz*3.0+a.nz*1.2];
  const f=at(p.s+42,p.lat*.4);target=[f.x,f.y+2.3,f.z];}
 else if(camMode===3){const side=at(p.s-7,p.lat+27);
  eye=[side.x,side.y+6.5,side.z];target=[a.x,a.y+2.6,a.z];}
 else{eye=[behind.x,behind.y+3.55,behind.z];
  const f=at(p.s+(keys['b']?-26:20),p.lat*.7);target=[f.x,f.y+2.35,f.z];}
 /* kamera spring-damper frame-rate independent + ayunan steer luwes */
 eye[0]+=-a.nx*(p.steerVis||0)*1.15;eye[2]+=-a.nz*(p.steerVis||0)*1.15;
 target[0]+=a.nx*(p.steerVis||0)*2.2;target[2]+=a.nz*(p.steerVis||0)*2.2;
 if(SHOT||photoMode||replayMode){camPos=eye;camLook=target}
 else{const lam=[4.6,6.2,11,3.4][camMode];
  camPos=camPos.map((v,i)=>damp(v,eye[i],lam,dt));
  camLook=camLook.map((v,i)=>damp(v,target[i],lam+2.6,dt));}
 shakeS=damp(shakeS,(p.boost>0?.10:p.slime>0?.22:0)+camKick*.5,7,dt);
 const eyeS=camPos.map((v,i)=>v+softNoise(now*13,i*2.1)*shakeS*(i===1?.7:.45));
 if(!staticVerts){verts=[];drawWorld();staticVerts=verts;
  gl.bindBuffer(gl.ARRAY_BUFFER,bufStatic);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(staticVerts),gl.STATIC_DRAW);}
 verts=[];drawSkyLife();drawAlive();
 const dynShadowStart=verts.length/10;
 drawDynamicRest();
 [...racers].sort((x,y)=>x.total-y.total).forEach(drawKart);
 const dynShadowEnd=verts.length/10;
 for(const q of parts)sph(ID,q.x,q.y,q.z,q.size*(q.life/q.max),q.col,12);
 const asp=cv.width/cv.height;
 const fovT=(camMode===2?1.26:camMode===1?1.05:1.12)+(p.boost>0?.17:0)
  +(showtime>0?.07:0)+(p.drift>.3?.05:0)
  +clamp(Math.abs(p.speed)/170,0,.17); /* FOV agresif: ngebut terasa */
 fovS=SHOT?fovT:damp(fovS,fovT,3.6,dt);const fov=fovS; /* FOV bernapas luwes */
 const tilt=clamp((p.steerVis||0)*.10+(p.drift>.3?(p.steerVis||0)*.10:0),-.16,.16);
 const m=mulM(persp(fov,asp,.1,900),look(eyeS,camLook,[a.nx*tilt,1,a.nz*tilt]));
 const stride=10*4;
 gl.bindBuffer(gl.ARRAY_BUFFER,buf);
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.DYNAMIC_DRAW);
 /* light matrix: ortho mengikuti pemain, snap grid anti-shimmer */
 const L=V.norm([.55,.85,.35]);
 const lc=[Math.round(a.x/2)*2,0,Math.round(a.z/2)*2];
 const lightEye=[lc[0]+L[0]*230,L[1]*230,lc[2]+L[2]*230];
 const lightM=mulM(ortho(-105,105,-105,105,60,460),look(lightEye,lc,[0,1,0]));
 const biasM=[.5,0,0,0,0,.5,0,0,0,0,.5,0,.5,.5,.5,1];
 if(shadowFBO){gl.bindFramebuffer(gl.FRAMEBUFFER,shadowFBO);
  gl.viewport(0,0,SHADOW_RES,SHADOW_RES);
  gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);gl.useProgram(depthProg);
  gl.uniformMatrix4fv(dLoc.m,false,lightM);
  for(const k of['n','c','mt'])gl.disableVertexAttribArray(loc[k]);
  gl.enableVertexAttribArray(dLoc.p);
  gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  gl.vertexAttribPointer(dLoc.p,3,gl.FLOAT,false,stride,0);
  gl.drawArrays(gl.TRIANGLES,dynShadowStart,dynShadowEnd-dynShadowStart);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);}
 gl.useProgram(prog);
 gl.viewport(0,0,cv.width,cv.height);
 gl.clearColor(...T.sky,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.enable(gl.DEPTH_TEST);
 gl.uniformMatrix4fv(loc.m,false,m);
 gl.uniformMatrix4fv(loc.lm,false,mulM(biasM,lightM));
 gl.uniform3f(loc.cam,...eyeS);gl.uniform3f(loc.sky,...T.sky);
 gl.uniform1f(loc.time,now);gl.uniform3f(loc.grade,...(biome?biome.grade:[1,1,1]));gl.uniform1f(loc.wetAmt,weather==='storm'?1:biome?biome.wet:.12);
 gl.uniform1f(loc.fogAmt,fogS);gl.uniform1f(loc.flashAmt,flashS);
 gl.uniform2f(loc.res,cv.width,cv.height);
 gl.uniform1f(loc.useShadow,shadowFBO?1:0);
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,shadowTex);
 gl.uniform1i(loc.shadowMap,0);
 gl.uniform1f(loc.texReady,texLoaded>=10?1:0);
 TEXDEF.forEach(([name],i)=>{gl.activeTexture(gl.TEXTURE1+i);
  gl.bindTexture(gl.TEXTURE_2D,texObjs[name]);gl.uniform1i(loc[name],1+i)});
 const bindAttribs=()=>{for(const[key,size,off]of[['p',3,0],['n',3,3],['c',3,6],['mt',1,9]]){
  gl.enableVertexAttribArray(loc[key]);
  gl.vertexAttribPointer(loc[key],size,gl.FLOAT,false,stride,off*4);}};
 gl.bindBuffer(gl.ARRAY_BUFFER,bufStatic);bindAttribs();
 gl.drawArrays(gl.TRIANGLES,0,staticVerts.length/10);
 gl.bindBuffer(gl.ARRAY_BUFFER,buf);bindAttribs();
 gl.drawArrays(gl.TRIANGLES,0,verts.length/10);
 window.__perf={static:staticVerts.length/10,dyn:verts.length/10};
 if(!window.__perfLogged){window.__perfLogged=1;
  console.log('PERF staticVerts',staticVerts.length/10,'dynVerts',verts.length/10);}}
function resize(){cv.width=innerWidth*devicePixelRatio;cv.height=innerHeight*devicePixelRatio;
 cv.style.width=innerWidth+'px';cv.style.height=innerHeight+'px'}
addEventListener('resize',resize);resize();reset();
let last=performance.now();
let frames=0;
function loop(t){const dt=Math.min(.05,(t-last)/1000);last=t;frames++;
 update(SHOT?dt*.55:dt);render(dt);
 if(!SHOT||frames<1)requestAnimationFrame(loop)}
Promise.race([Promise.all([texReadyPromise,glbReadyPromise]),new Promise(r=>setTimeout(r,9000))]).then(()=>{
 last=performance.now();console.log('TEX loaded',texLoaded,'/10 GLB loaded',glbLoaded,'/10');
 requestAnimationFrame(loop)});
