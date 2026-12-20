/* Sprites (feiner "32-Bit"-Look, siehe SPR_R).
   Jede Figur wird aus einfachen Formen (rect, ell, poly, line, px) in einem Raster gezeichnet.
   Jede Form bekommt ein Material (Farbrampe aus RP: dunkel → hell). Der Renderer schattiert automatisch
   (Licht von oben links), setzt eine dunkle Umrisslinie und Trennkanten zwischen Materialien.
   Neue Figur: Eintrag in SPRITES mit W, H, m (Materialien) und d (Zeichenfunktion). Material {c:'#hex'} = flach/leuchtend. */
const OUT=[7,6,10];
const RP={
 steel:['#262b33','#4a5360','#7a8796','#b8c4d0'],dsteel:['#16191e','#2a3038','#46505c','#66727e'],
 red:['#2e0a0a','#5c1614','#8a2620','#b8402f'],leather:['#24160d','#4a2e1a','#6e4628','#916240'],
 gold:['#4a3410','#8a6a22','#c49a3a','#f0d27a'],blade:['#7d8996','#b9c4cf','#dfe6ee','#ffffff'],
 fire:['#5a1006','#a82a10','#e0561c','#ff9a3a'],fcore:['#c8661a','#f2a33a','#ffd06a','#fff0b0'],
 water:['#0e2a48','#24588c','#3f86c0','#7cc0ea'],wcore:['#5fa6d6','#9ad2f0','#cdeefc','#ffffff'],
 fur:['#1a1412','#342a26','#54463e','#776558'],ash:['#3a322c','#66584e','#94867a','#bcae9e'],
 bone:['#8a8268','#c0b898','#e0d8bc','#fff8e0'],leaf:['#14300e','#2e5a1c','#4f8a30','#86c050'],
 bulb:['#0f2410','#24481c','#3f6e2c','#6c9c45'],thorn:['#3a2a14','#6a5028','#9a7a40','#c8a860'],
 root:['#1a120a','#2e2214','#46341e','#5e4a2c'],cap:['#3a1020','#6a2038','#9a3450','#c45a6e'],
 stem:['#5a5040','#8e826a','#b8ac90','#dcd2b8'],moss:['#12280c','#24481a','#3e6c2a','#64983e'],
 shell:['#2a1c08','#5a3e14','#8a6424','#c09a40'],chitin:['#140e06','#2a1e0e','#44321a','#5e4a2a'],
 slime:['#0a1e30','#1e4a70','#3474a4','#5ca0cc'],belly:['#2a6a9a','#4a8ec0','#7ab4dc','#a8d4ee'],
 robe:['#1e0606','#3e0e0c','#62181a','#8a2a26'],hood:['#160404','#300a0a','#4e1212','#702020'],
 hand:['#5a4a3a','#8a7660','#b09c84','#d4c2a8'],hide:['#0c100a','#1e261a','#34402c','#4e5c40'],
 antler:['#5a5040','#8a7c62','#b8ab88','#e0d6b8'],rock:['#1e1a14','#3a342a','#5a5242','#7e745e'],
 bark:['#140e08','#2e2214','#4a3820','#6a5030'],gemr:['#5a0e08','#b8302a','#e8604a','#ffb8a0'],
 gemg:['#0e2a08','#2e6a1c','#5ea83a','#b6ec8a'],gemb:['#0a1e3a','#1e4a80','#3f86c0','#b6dcf6'],gemy:['#4a3410','#a8801e','#e0b840','#fff0a0'],
 heart:['#4a0808','#9a1c18','#d0463a','#ff9a8a'],hearto:['#5a2004','#b0500e','#ff8a2a','#ffd08a'],
 hearts:['#262b33','#4a5360','#8a96a3','#d0d9e2'],wood:['#24160c','#4a2e1a','#6e4628','#916240'],
 ice:['#2a4a66','#5e8eb4','#a4cfe8','#eaf8ff'],violet:['#20102e','#40205a','#683a8a','#9a68b8'],sand:['#3a2c14','#6a5226','#9a7c40','#c8a868'],
 pale:['#3a3e48','#6e7684','#a8b0bc','#e4e8f0'],ember:['#3a0a06','#7a1a0c','#b8341a','#f06a2a']
};
const hex=s=>[parseInt(s.slice(1,3),16),parseInt(s.slice(3,5),16),parseInt(s.slice(5,7),16)];
const nz=(x,y)=>((Math.imul(x,374761393)+Math.imul(y,668265263))>>>13)%100;
/* Feinere Grafik ("32-Bit"): Alle Figuren werden in SPR_R-facher Auflösung berechnet.
   Die Formen bleiben in den alten Koordinaten (32×32 usw.), werden aber glatter gerechnet;
   Schatten haben 7 statt 4 Stufen und weiche Übergänge. SPR_R = 1 ergibt den alten 16-Bit-Look. */
const SPR_R=2;
const mixC=(a,b,t)=>[0,1,2].map(i=>Math.round(a[i]+(b[i]-a[i])*t));
const BAYER=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
function buildSprite(S,R=SPR_R){const{W,H,m}=S,keys=Object.keys(m),ix={};keys.forEach((k,i)=>ix[k]=i);const w=W*R,hh0=H*R,g=new Int16Array(w*hh0).fill(-1);
 const put=(X,Y,k)=>{if(X>=0&&Y>=0&&X<w&&Y<hh0)g[Y*w+X]=k==null?-1:ix[k]};
 /* Jeder feine Pixel X entspricht der Stelle u=(X+.5)/R-.5 im alten Raster. */
 const area=(x0,y0,x1,y1,k,test)=>{for(let Y=Math.floor((y0-1)*R);Y<=Math.ceil((y1+1)*R);Y++)for(let X=Math.floor((x0-1)*R);X<=Math.ceil((x1+1)*R);X++){if(test((X+.5)/R-.5,(Y+.5)/R-.5))put(X,Y,k)}};
 const rect=(x,y,ww,hh,k)=>{x=Math.round(x);y=Math.round(y);for(let Y=y*R;Y<(y+hh)*R;Y++)for(let X=x*R;X<(x+ww)*R;X++)put(X,Y,k)};
 const D={px:(x,y,k)=>rect(x,y,1,1,k),rect,
  ell:(cx,cy,rx,ry,k)=>area(cx-rx,cy-ry,cx+rx,cy+ry,k,(u,v)=>{const a=(u-cx)/(rx+.5),b=(v-cy)/(ry+.5);return a*a+b*b<=1}),
  poly:(p,k)=>{const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]);area(Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys),k,(u,v)=>{
   let ins=false;const X=u+.01,Y=v+.01;for(let i=0,j=p.length-1;i<p.length;j=i++){const[xi,yi]=p[i],[xj,yj]=p[j];if((yi>Y)!==(yj>Y)&&X<(xj-xi)*(Y-yi)/(yj-yi)+xi)ins=!ins}return ins})},
  line:(x0,y0,x1,y1,k,t=1)=>{if(R===1){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))||1;for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;rect(Math.round(x-(t-1)/2),Math.round(y-(t-1)/2),t,t,k)}return}
   const o=t%2?0:.5,dx=x1-x0,dy=y1-y0,L2=dx*dx+dy*dy||1,r=t/2+.15;
   area(Math.min(x0,x1)-t,Math.min(y0,y1)-t,Math.max(x0,x1)+t,Math.max(y0,y1)+t,k,(u,v)=>{u-=o;v-=o;const q=Math.max(0,Math.min(1,((u-x0)*dx+(v-y0)*dy)/L2)),ex=u-x0-q*dx,ey=v-y0-q*dy;
    return Math.abs(ex)<=r&&Math.abs(ey)<=r&&ex*ex+ey*ey<=r*r*1.6})}};
 S.d(D);
 const c=document.createElement('canvas');c.width=w;c.height=hh0;const ctx=c.getContext('2d'),img=ctx.createImageData(w,hh0),at=(x,y)=>x<0||y<0||x>=w||y>=hh0?-1:g[y*w+x];
 /* Farbrampe: 4 Grundfarben → 7 Stufen (Zwischentöne gemischt) */
 const cols=keys.map(k=>{if(m[k].c)return[hex(m[k].c)];const r=(RP[m[k].r]||m[k].r).map(hex);if(R===1)return r;return[r[0],mixC(r[0],r[1],.5),r[1],mixC(r[1],r[2],.5),r[2],mixC(r[2],r[3],.5),r[3]]});
 const span=(x,y,dx,dy,k,max)=>{let n=1;while(n<max&&at(x+dx*n,y+dy*n)===k)n++;return n};
 for(let y=0;y<hh0;y++)for(let x=0;x<w;x++){const k=at(x,y);let col;
  if(k<0){if(at(x-1,y)>=0||at(x+1,y)>=0||at(x,y-1)>=0||at(x,y+1)>=0)col=OUT;else continue}
  else{const M=m[keys[k]],C=cols[k];if(M.c)col=C[0];
   else if(R===1){const dk=at(x,y+1)!==k||at(x+1,y)!==k,lu=(at(x,y-1)!==k)+(at(x-1,y)!==k);let L;
    if(dk)L=0;else if(lu===2)L=3;else if(lu===1)L=2;else{L=1;const ck=(x+y)&1;if(ck&&(at(x+2,y+2)!==k||at(x+2,y)!==k&&at(x,y+2)!==k))L=0;else if(ck&&at(x-2,y-2)!==k)L=2}
    if(M.tex&&L>0&&nz(x,y)<M.tex)L--;col=C[L]}
   else{/* Licht von oben links: Abstand zur Kante in alle vier Richtungen */
    const mx=4*R,up=span(x,y,0,-1,k,mx),lf=span(x,y,-1,0,k,mx),dn=span(x,y,0,1,k,mx),rt=span(x,y,1,0,k,mx),dr=Math.min(dn,rt),ul=Math.min(up,lf);let L;
    if(dr===1)L=0;else if(dr<=R)L=1;
    else if(up===1&&lf===1)L=6;else if(ul===1)L=5;else if(ul<=R)L=4;
    else{const v=2+(dr/(ul+dr))*1.7,f=Math.floor(v);L=Math.min(4,f+((v-f)*16>BAYER[y&3][x&3]+.5?1:0))}
    if(M.tex&&L>0&&nz(x>>1,y>>1)<M.tex)L-=L>3?2:1;col=C[L]}}
  const o=(y*w+x)*4;img.data[o]=col[0];img.data[o+1]=col[1];img.data[o+2]=col[2];img.data[o+3]=255}
 ctx.putImageData(img,0,0);return c}
const flameS=(o,c2,e)=>({W:32,H:32,m:{f:{r:o},core:{r:c2},eye:{c:e}},d:D=>{
 D.ell(16,21,10,8,'f');D.poly([[6,21],[9,6],[14,16]],'f');D.poly([[11,17],[16,1],[21,16]],'f');D.poly([[18,16],[24,7],[26,21]],'f');
 D.ell(16,23,6,5,'core');D.poly([[13,20],[16,10],[19,20]],'core');D.rect(12,20,2,3,'eye');D.rect(18,20,2,3,'eye');D.rect(14,25,4,1,'eye');
 D.px(4,9,'core');D.px(27,11,'core');D.px(23,3,'f')}});
const gemS=r=>({W:16,H:16,m:{g:{r},f:{r:[{gemr:'#b8302a',gemg:'#5ea83a',gemb:'#3f86c0',gemy:'#e0b840'}[r],{gemr:'#ff8a70',gemg:'#9ad86a',gemb:'#8ac4ec',gemy:'#f8d870'}[r],'#ffffff','#ffffff']}},d:D=>{D.poly([[8,1],[15,6],[8,15],[1,6]],'g');D.poly([[8,2],[11,6],[8,9],[5,6]],'f')}});
const heartS=r=>({W:16,H:16,m:{h:{r}},d:D=>{D.ell(5,6,4,4,'h');D.ell(11,6,4,4,'h');D.poly([[1,7],[16,7],[8,15]],'h')}});
const SPRITES={
 hero:{W:32,H:32,m:{cape:{r:'red'},legs:{r:'dsteel'},boot:{r:'leather'},torso:{r:'steel',tex:4},belt:{r:'leather'},buck:{r:'gold'},pl:{r:'steel'},pr:{r:'steel'},arm:{r:'dsteel'},glove:{r:'leather'},
  helm:{r:'steel'},plume:{r:'red'},slit:{c:'#0a0a0e'},eye:{c:'#ff7a3a'},rim:{r:'dsteel'},her:{r:'red'},cross:{r:'gold'},blade:{r:'blade'},guard:{r:'gold'},grip:{r:'leather'}},d:D=>{
  D.poly([[10,11],[21,11],[25,30],[6,30]],'cape');D.rect(11,23,4,6,'legs');D.rect(17,23,4,6,'legs');D.rect(10,28,5,3,'boot');D.rect(17,28,5,3,'boot');
  D.rect(10,12,12,10,'torso');D.rect(10,21,12,2,'belt');D.rect(15,21,2,2,'buck');D.rect(23,13,3,6,'arm');D.rect(23,18,3,2,'glove');
  D.ell(10,13,3,2,'pl');D.ell(22,13,3,2,'pr');D.ell(16,7,6,6,'helm');D.rect(14,0,4,2,'plume');D.rect(15,2,2,1,'plume');D.rect(11,7,11,2,'slit');D.px(14,7,'eye');D.px(19,7,'eye');
  D.ell(7,19,5,6,'rim');D.ell(7,19,3,4,'her');D.rect(6,15,2,9,'cross');D.rect(4,18,6,2,'cross');
  D.line(25,16,29,2,'blade',2);D.rect(22,17,7,2,'guard');D.rect(24,19,2,3,'grip');D.px(24,22,'guard')}},
 flameFire:flameS('fire','fcore','#2a0804'),flameWater:flameS('water','wcore','#06121e'),
 wolf:{W:32,H:32,m:{body:{r:'fur',tex:22},head:{r:'fur',tex:18},earin:{c:'#5a2a22'},snout:{r:'ash'},nose:{c:'#0c0808'},eye:{c:'#ff6a1a'},eyec:{c:'#ffe07a'},mouth:{c:'#1a0606'},fang:{r:'bone'},ember:{c:'#ff8a2a'}},d:D=>{
  D.ell(16,27,13,5,'body');D.poly([[4,25],[7,19],[10,23],[13,19],[16,23],[19,19],[22,23],[25,19],[28,25]],'body');
  D.ell(16,14,10,8,'head');D.poly([[6,11],[8,1],[13,7]],'head');D.poly([[26,11],[24,1],[19,7]],'head');D.poly([[8,8],[9,4],[11,7]],'earin');D.poly([[24,8],[23,4],[21,7]],'earin');
  D.ell(16,19,5,4,'snout');D.rect(15,16,3,2,'nose');D.rect(10,12,3,2,'eye');D.px(11,12,'eyec');D.rect(19,12,3,2,'eye');D.px(20,12,'eyec');
  D.rect(13,21,7,2,'mouth');D.rect(13,21,1,2,'fang');D.rect(19,21,1,2,'fang');D.px(3,6,'ember');D.px(28,4,'ember');D.px(29,15,'ember');D.px(2,17,'ember')}},
 plant:{W:32,H:32,m:{root:{r:'root'},leaf:{r:'leaf'},thorn:{r:'thorn'},bulb:{r:'bulb',tex:14},mouth:{c:'#1a0808'},tooth:{r:'bone'},eye:{c:'#f0dc4a'},pupil:{c:'#2a1a00'}},d:D=>{
  D.line(12,25,8,31,'root',2);D.line(16,25,16,31,'root',2);D.line(20,25,24,31,'root',2);D.poly([[13,10],[8,0],[17,6]],'leaf');D.poly([[19,10],[24,0],[15,6]],'leaf');
  D.poly([[6,14],[0,11],[7,17]],'thorn');D.poly([[26,14],[31,11],[25,17]],'thorn');D.poly([[6,22],[0,25],[8,24]],'thorn');D.poly([[26,22],[31,25],[24,24]],'thorn');
  D.ell(16,17,11,9,'bulb');D.ell(16,21,8,3,'mouth');for(let x=10;x<=21;x+=3){D.poly([[x,19],[x+2,19],[x+1,21]],'tooth');D.poly([[x+1,24],[x+3,24],[x+2,22]],'tooth')}
  D.ell(11,13,2,2,'eye');D.px(11,13,'pupil');D.ell(21,13,2,2,'eye');D.px(21,13,'pupil')}},
 shroom:{W:32,H:32,m:{moss:{r:'moss'},stem:{r:'stem',tex:8},cap:{r:'cap',tex:6},spot:{r:'bone'},gill:{c:'#2a1018'},eye:{c:'#1a0c0c'},glow:{c:'#c8ff6a'}},d:D=>{
  D.ell(16,10,15,8,'cap');D.rect(0,15,32,4,null);D.rect(5,14,22,1,'gill');D.poly([[10,15],[22,15],[23,28],[9,28]],'stem');D.ell(16,29,13,2,'moss');
  D.ell(9,7,2,1,'spot');D.ell(19,5,3,2,'spot');D.ell(25,10,2,1,'spot');D.ell(13,11,1,1,'spot');
  D.rect(12,18,2,3,'eye');D.rect(18,18,2,3,'eye');D.px(12,18,'glow');D.px(18,18,'glow');D.rect(14,23,4,1,'eye')}},
 beetle:{W:32,H:32,m:{leg:{r:'chitin'},shell:{r:'shell',tex:6},spot:{r:'gemy'},seam:{c:'#120c04'},head:{r:'chitin'},horn:{r:'thorn'},eye:{c:'#ffe066'}},d:D=>{
  [[6,16,1,12],[5,21,0,22],[6,26,1,30]].forEach(([a,b,c,d])=>{D.line(a,b,c,d,'leg',2);D.line(31-a,b,31-c,d,'leg',2)});
  D.ell(16,20,11,10,'shell');D.rect(16,11,1,19,'seam');D.ell(11,18,2,3,'spot');D.ell(21,18,2,3,'spot');D.ell(10,25,1,1,'spot');D.ell(22,25,1,1,'spot');
  D.ell(16,9,6,4,'head');D.poly([[14,7],[16,0],[18,7]],'horn');D.poly([[10,10],[7,14],[12,12]],'horn');D.poly([[22,10],[25,14],[20,12]],'horn');D.rect(12,8,2,2,'eye');D.rect(19,8,2,2,'eye')}},
 blob:{W:32,H:32,m:{weed:{r:'leaf'},body:{r:'slime'},belly:{r:'belly'},eye:{c:'#e0f8ff'},pupil:{c:'#05101a'}},d:D=>{
  D.ell(16,22,14,8,'body');D.ell(16,13,9,8,'body');D.rect(1,30,30,2,null);D.ell(4,29,2,1,'body');D.ell(27,29,3,1,'body');
  D.ell(16,24,7,4,'belly');D.ell(11,14,3,3,'eye');D.ell(21,14,3,3,'eye');D.rect(11,15,2,2,'pupil');D.rect(21,15,2,2,'pupil');D.poly([[12,20],[20,20],[16,23]],'pupil');
  D.line(9,6,11,10,'weed');D.line(20,5,19,8,'weed')}},
 witch:{W:40,H:40,m:{staff:{r:'wood'},fl:{r:'fire'},flc:{r:'fcore'},robe:{r:'robe',tex:6},sl:{r:'robe'},sr:{r:'robe'},hand:{r:'hand'},hood:{r:'hood'},face:{c:'#050303'},eye:{c:'#ff8a2a'},am:{r:'gold'}},d:D=>{
  D.line(31,39,31,8,'staff',2);D.ell(31,8,3,3,'fl');D.poly([[28,8],[31,0],[34,8]],'fl');D.ell(31,9,1,2,'flc');
  D.poly([[13,15],[27,15],[34,39],[6,39]],'robe');for(let x=6;x<34;x+=5)D.poly([[x,39],[x+3,39],[x+1,36]],null);
  D.poly([[13,17],[5,27],[9,29],[16,21]],'sl');D.poly([[27,17],[32,23],[29,26],[24,21]],'sr');D.ell(7,28,2,2,'hand');D.ell(30,24,2,2,'hand');
  D.ell(20,12,8,7,'hood');D.poly([[20,0],[28,10],[12,10]],'hood');D.ell(20,13,5,4,'face');D.px(18,13,'eye');D.px(22,13,'eye');D.px(18,14,'eye');D.px(22,14,'eye');D.rect(19,21,2,2,'am')}},
 stag:{W:40,H:40,m:{sh:{r:'hide',tex:18},neck:{r:'hide',tex:14},head:{r:'hide',tex:10},ant:{r:'antler'},eye:{c:'#9cff5a'},nose:{c:'#050505'},moss:{r:'moss'}},d:D=>{
  D.ell(20,36,15,6,'sh');D.poly([[14,22],[26,22],[29,34],[11,34]],'neck');
  [[15,12,9,2,2],[12,7,5,6,1],[11,5,13,0,1],[9,3,6,1,1]].forEach(([a,b,c,d,t])=>{D.line(a,b,c,d,'ant',t);D.line(40-a,b,40-c,d,'ant',t)});
  D.poly([[13,12],[7,9],[12,16]],'head');D.poly([[27,12],[33,9],[28,16]],'head');D.poly([[13,11],[27,11],[25,23],[23,30],[17,30],[15,23]],'head');
  D.rect(15,16,2,2,'eye');D.rect(23,16,2,2,'eye');D.ell(20,29,2,1,'nose');D.ell(13,35,3,2,'moss');D.ell(27,33,2,2,'moss');D.ell(20,12,2,1,'moss')}},
 golem:{W:40,H:40,m:{leg:{r:'rock',tex:20},body:{r:'rock',tex:24},arm:{r:'rock',tex:20},fist:{r:'rock',tex:16},head:{r:'rock',tex:18},eye:{c:'#ffe066'},crack:{c:'#ffb020'},moss:{r:'moss'}},d:D=>{
  D.rect(12,30,6,9,'leg');D.rect(22,30,6,9,'leg');D.poly([[9,14],[31,14],[29,32],[11,32]],'body');D.ell(6,21,5,8,'arm');D.ell(34,21,5,8,'arm');D.ell(6,31,4,3,'fist');D.ell(34,31,4,3,'fist');
  D.rect(14,3,12,10,'head');D.rect(16,7,3,2,'eye');D.rect(22,7,3,2,'eye');D.rect(17,11,6,1,'crack');
  D.line(18,18,21,22,'crack');D.line(21,22,19,27,'crack');D.line(26,16,24,20,'crack');D.ell(12,14,3,1,'moss');D.ell(29,14,2,1,'moss')}},
 boss:{W:48,H:48,m:{root:{r:'root'},arm:{r:'bark',tex:20},thorn:{r:'thorn'},trunk:{r:'bark',tex:24},crown:{r:'gold'},gem:{c:'#d03a2a'},eye:{c:'#c6ff3a'},eyeg:{c:'#f4ffc0'},brow:{r:'bark'},maw:{c:'#060403'},tooth:{r:'bone'},moss:{r:'moss'}},d:D=>{
  D.line(14,40,5,47,'root',3);D.line(20,42,18,47,'root',2);D.line(28,42,30,47,'root',2);D.line(34,40,43,47,'root',3);
  D.line(11,23,2,10,'arm',3);D.line(5,15,1,6,'arm',2);D.line(37,23,46,10,'arm',3);D.line(43,15,47,6,'arm',2);D.poly([[6,18],[3,21],[7,20]],'thorn');D.poly([[42,18],[45,21],[41,20]],'thorn');
  D.poly([[12,12],[36,12],[40,42],[8,42]],'trunk');D.poly([[13,3],[16,8],[19,1],[24,8],[29,1],[32,8],[35,3],[35,12],[13,12]],'crown');D.px(19,9,'gem');D.px(24,10,'gem');D.px(29,9,'gem');
  D.line(14,15,21,17,'brow',2);D.line(34,15,27,17,'brow',2);D.ell(18,20,3,2,'eye');D.ell(30,20,3,2,'eye');D.px(18,20,'eyeg');D.px(30,20,'eyeg');
  D.ell(24,30,7,5,'maw');[19,22,25,28].forEach(x=>{D.poly([[x,25],[x+2,25],[x+1,28]],'tooth');D.poly([[x,35],[x+2,35],[x+1,32]],'tooth')});
  D.ell(12,40,4,2,'moss');D.ell(36,38,3,2,'moss');D.ell(24,13,5,1,'moss');D.ell(10,27,2,3,'moss')}},
 sword:{W:16,H:16,m:{blade:{r:'blade'},guard:{r:'gold'},grip:{r:'leather'}},d:D=>{D.line(6,9,14,1,'blade',2);D.line(2,8,7,13,'guard',2);D.line(3,12,1,14,'grip',2)}},
 swordRed:{W:16,H:16,m:{blade:{r:'gemr'},guard:{r:'dsteel'},grip:{r:'leather'}},d:D=>{D.line(6,9,14,1,'blade',2);D.line(2,8,7,13,'guard',2);D.line(3,12,1,14,'grip',2)}},
 shield:{W:16,H:16,m:{rim:{r:'dsteel'},face:{r:'steel'},cross:{r:'gold'}},d:D=>{D.poly([[1,1],[15,1],[15,8],[8,16],[1,8]],'rim');D.poly([[3,3],[13,3],[13,8],[8,13],[3,8]],'face');D.rect(7,3,2,9,'cross')}},
 shieldWood:{W:16,H:16,m:{rim:{r:'dsteel'},face:{r:'wood',tex:20},cross:{r:'moss'}},d:D=>{D.poly([[1,1],[15,1],[15,8],[8,16],[1,8]],'rim');D.poly([[3,3],[13,3],[13,8],[8,13],[3,8]],'face');D.rect(7,3,2,9,'cross')}},
 skull:{W:16,H:16,m:{b:{r:'bone'},d:{c:'#1a0808'}},d:D=>{D.ell(8,6,6,5,'b');D.rect(5,10,7,4,'b');D.rect(4,6,3,3,'d');D.rect(10,6,3,3,'d');D.rect(8,10,1,1,'d');D.px(6,13,'d');D.px(8,13,'d');D.px(10,13,'d')}},
 fire:{W:16,H:16,m:{w:{r:'wood'},f:{r:'fire'},c:{r:'fcore'}},d:D=>{D.line(1,14,14,12,'w',2);D.line(1,12,14,14,'w',2);D.poly([[3,12],[5,4],[7,7],[9,0],[13,12]],'f');D.poly([[6,12],[8,5],[10,12]],'c')}},
 anvil:{W:16,H:16,m:{s:{r:'steel'},b:{r:'dsteel'}},d:D=>{D.poly([[0,3],[15,3],[15,7],[11,7],[10,10],[12,13],[3,13],[5,10],[4,7],[0,5]],'s');D.rect(2,13,12,2,'b')}},
 crown:{W:16,H:16,m:{g:{r:'gold'},j:{c:'#d03a2a'}},d:D=>{D.poly([[1,14],[1,4],[4,8],[8,1],[12,8],[15,4],[15,14]],'g');D.px(4,11,'j');D.px(8,10,'j');D.px(12,11,'j')}},
 crownGreen:{W:16,H:16,m:{g:{r:'leaf'},j:{c:'#c8ff6a'}},d:D=>{D.poly([[1,14],[1,4],[4,8],[8,1],[12,8],[15,4],[15,14]],'g');D.px(4,11,'j');D.px(8,10,'j');D.px(12,11,'j')}},
 ring:{W:16,H:16,m:{b:{r:'gold'},h:{c:'#07060a'},g:{r:'gemr'}},d:D=>{D.ell(8,10,6,5,'b');D.ell(8,10,3,2,'h');D.poly([[8,0],[11,3],[8,6],[5,3]],'g')}},
 spark:{W:16,H:16,m:{g:{r:'gemy'}},d:D=>{D.poly([[8,0],[10,6],[16,8],[10,10],[8,16],[6,10],[0,8],[6,6]],'g')}},
 gem:gemS('gemr'),gemR:gemS('gemr'),gemG:gemS('gemg'),gemB:gemS('gemb'),gemGold:gemS('gemy'),
 heart:heartS('heart'),heartOrange:heartS('hearto'),heartSteel:heartS('hearts')
};
/* Ersatzfiguren für Gegner ohne eigenes Bild: vorhandene Figur mit anderen Materialien (Farben). */
const recol=(b,map)=>{const B=SPRITES[b];return{...B,m:Object.fromEntries(Object.entries(B.m).map(([k,v])=>[k,map[k]==null?v:map[k][0]==='#'?{c:map[k]}:{...v,r:map[k]}]))}};
Object.assign(SPRITES,{
 paladin:recol('hero',{cape:'water',plume:'gold',her:'water',eye:'#7cc0ea',cross:'gold',torso:'steel'}),
 shroomViolet:recol('shroom',{cap:'violet',glow:'#ff7ae0'}),
 plantDark:recol('plant',{bulb:'moss',leaf:'root',eye:'#ff5a3a'}),
 plantAether:recol('plant',{bulb:'violet',leaf:'ice',eye:'#e0f8ff'}),
 blobFire:recol('blob',{body:'ember',belly:'fire',weed:'ash',eye:'#ffe07a'}),
 flameHeart:recol('flameFire',{f:'gemr',core:'heart'}),
 beetleFire:recol('beetle',{shell:'ember',spot:'bone',horn:'bone',eye:'#ff3a1a'}),
 blobVoid:recol('blob',{body:'violet',belly:'pale',weed:'violet',eye:'#f0d0ff'}),
 beetleIce:recol('beetle',{shell:'ice',chitin:'water',spot:'wcore',horn:'ice',eye:'#e0f8ff'}),
 wolfWater:recol('wolf',{body:'water',head:'water',snout:'ice',eye:'#e0f8ff',ember:'#9ad2f0'}),
 wolfEarth:recol('wolf',{body:'sand',head:'sand',snout:'rock',eye:'#ffe066',ember:'#c8a868'}),
 wolfGnoll:recol('wolf',{body:'shell',head:'shell',snout:'sand',eye:'#ff3a1a',ember:'#e0b840'}),
 beetleRock:recol('beetle',{shell:'rock',chitin:'moss',spot:'moss',horn:'stem'}),
 blobEarth:recol('blob',{body:'thorn',belly:'sand',weed:'root',eye:'#ffe066'}),
 golemFire:recol('golem',{leg:'ember',body:'ember',arm:'ember',fist:'ember',head:'ember',crack:'#ffd06a',moss:'fire'}),
 stagFire:recol('stag',{sh:'ember',neck:'ember',head:'ember',ant:'fire',eye:'#ffe07a',moss:'fcore'}),
 witchGreen:recol('witch',{robe:'leaf',sl:'leaf',sr:'leaf',hood:'moss',fl:'leaf',flc:'gemg',eye:'#c8ff6a'}),
 witchDruid:recol('witch',{robe:'bark',sl:'bark',sr:'bark',hood:'hide',fl:'gemg',flc:'leaf',eye:'#9cff5a'}),
 stagIce:recol('stag',{sh:'ice',neck:'ice',head:'ice',ant:'wcore',eye:'#3f86c0',moss:'water'}),
 witchBanshee:recol('witch',{robe:'pale',sl:'pale',sr:'pale',hood:'dsteel',fl:'water',flc:'wcore',eye:'#bfe8ff'}),
 witchIce:recol('witch',{robe:'ice',sl:'ice',sr:'ice',hood:'water',fl:'water',flc:'wcore',eye:'#e0f8ff'}),
 golemMaw:recol('golem',{body:'chitin',head:'chitin',arm:'rock',crack:'#ff5a3a',eye:'#ff3a1a'}),
 golemSteel:recol('golem',{leg:'dsteel',body:'steel',arm:'steel',fist:'dsteel',head:'steel',crack:'#e0b840',moss:'gold'})
});
const GEMR='gemR',GEMG='gemG',FIRE='flameFire',WATER='flameWater';
/* ANZEIGE. Gibt es für einen Namen eine eigene PNG (siehe img/LIESMICH.md und js/data/images.js), wird sie benutzt,
   sonst die gezeichnete Figur. Die Anzeigegröße richtet sich immer nach der Grundgröße der Figur (W×H), damit
   eigene Bilder jeder Auflösung gleich groß erscheinen. */
const SCACHE={},PNG={};
/* Lädt alle eigenen PNGs vor dem Spielstart. Fehlt eine Datei, bleibt die gezeichnete Figur. */
function loadImages(){const L=typeof IMAGES==='undefined'?{}:IMAGES,jobs=[];
 const load=(key,src)=>jobs.push(new Promise(ok=>{const i=new Image();i.onload=()=>{PNG[key]=i;ok()};i.onerror=()=>ok();i.src=src}));
 Object.entries(L.figuren||{}).forEach(([n,f])=>load(n,f));Object.entries(L.karten||{}).forEach(([n,f])=>load('karte:'+n,f));if(L.hintergrund)load('hintergrund',L.hintergrund);
 return Promise.all(jobs)}
/* Pixel-Art bleibt beim Vergrößern scharf; große Bilder werden beim Verkleinern weich gerechnet. */
const pngMode=(i,dispW)=>i.naturalWidth<=dispW*2?'pixelated':'auto';
function sprData(n,b){if(!SCACHE[n]){const S=SPRITES[n]||SPRITES[b]||{W:32,H:32},P=PNG[n];
 if(P){/* in den Rahmen W×H einpassen: breite Bilder füllen die Breite, hohe die Höhe */
  const r=P.naturalHeight/P.naturalWidth,w=r>S.H/S.W?Math.round(S.H/r):S.W;SCACHE[n]={u:P.src,w,h:Math.round(w*r),png:P}}
 else{const c=buildSprite(S);SCACHE[n]={u:c.toDataURL(),w:S.W,h:S.H}}}return SCACHE[n]}
const scl=s=>Math.max(1,Math.round(s/2));
function imgHTML(n,s,v){const d=sprData(typeof v==='string'?v:n),k=scl(s),W=d.w*k,mode=d.png?pngMode(d.png,W):'pixelated';
 return `<img class="px" alt="" src="${d.u}" style="width:${W}px;height:${d.h*k}px;image-rendering:${mode}">`}
function sprImg(n,s,v){const t=h('div',null,imgHTML(n,s,v));return t.firstChild}
/* Gegnerbild: eigene PNG unter dem Gegnernamen (img/figuren/<Name>.png), sonst die Ersatzfigur D.spr. */
function enemyImg(D,s){if(!PNG[D.n])return sprImg(D.spr,s);const d=sprData(D.n,D.spr),k=scl(s),W=d.w*k;
 return h('div',null,`<img class="px" alt="" src="${d.u}" style="width:${W}px;height:${d.h*k}px;image-rendering:${pngMode(d.png,W)}">`).firstChild}
/* Kartenbild: eigene PNG für die Karte (img/karten/<id>.png) oder null. */
function cardPicHTML(id){const P=PNG['karte:'+id];return P?`<img class="cpic" alt="" src="${P.src}" style="image-rendering:${pngMode(P,72)}">`:null}
