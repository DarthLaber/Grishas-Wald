/* Waldhintergrund, prozedural gezeichnet. Szene in Grundpixeln 150×320, berechnet in BG_R-facher Auflösung
   (feinere Verläufe, glattere Formen; wird per CSS hochskaliert). Gibt es img/hintergrund.png, wird stattdessen sie gezeigt. */
const BG_R = 2;
function drawBG(){const c=$('#bg');
 if(PNG.hintergrund){const i=PNG.hintergrund;c.width=i.naturalWidth;c.height=i.naturalHeight;c.getContext('2d').drawImage(i,0,0);
  c.style.imageRendering=i.naturalWidth<400?'pixelated':'auto';return}
 const R=BG_R,W=150,H=320,WW=W*R,HH=H*R;c.width=WW;c.height=HH;c.style.imageRendering='';const x=c.getContext('2d');
 const img=x.createImageData(WW,HH),px=img.data;
 /* F: ein feiner Pixel (X,Y in Feinpixeln). P: ein Grundpixel (R×R Feinpixel). */
 const F=(X,Y,col)=>{if(X<0||Y<0||X>=WW||Y>=HH)return;const o=(Y*WW+X)*4;px[o]=col[0];px[o+1]=col[1];px[o+2]=col[2];px[o+3]=255};
 const P=(gx,gy,col)=>{for(let j=0;j<R;j++)for(let i=0;i<R;i++)F(gx*R+i,gy*R+j,col)};
 const dith=(X,Y,t)=>t*16>BAYER[Y&3][X&3];
 const blend=(X,Y,col,a)=>{if(X<0||Y<0||X>=WW||Y>=HH)return;const o=(Y*WW+X)*4;for(let k=0;k<3;k++)px[o+k]=Math.round(px[o+k]+(col[k]-px[o+k])*a)};
 /* Himmel: weicher Verlauf mit feinem Raster */
 const sky=['#060a08','#090f0b','#0c140e','#101a12','#142016','#18261a','#1c2c1e'].map(hex);
 for(let Y=0;Y<HH;Y++){const f=Y/HH*(sky.length-1),i=Math.floor(f),t=f-i;for(let X=0;X<WW;X++)F(X,Y,sky[Math.min(sky.length-1,i+(dith(X,Y,t)?1:0))])}
 /* Mond mit Lichthof */
 const mx=112*R,my=46*R,mr=13.5*R,glow=hex('#2a3a2e');
 for(let Y=my-34*R;Y<=my+34*R;Y++)for(let X=mx-34*R;X<=mx+34*R;X++){const d=Math.hypot(X-mx,Y-my)/R;if(d>14&&d<34)blend(X,Y,glow,Math.pow(1-(d-14)/20,2)*.55)}
 const moon=['#8e8c70','#a6a488','#bebc9e','#d2d0b2','#e4e2c4','#f0eed6'].map(hex),crater=hex('#8a886c');
 for(let Y=my-mr;Y<=my+mr;Y++)for(let X=mx-mr;X<=mx+mr;X++){const dx=X-mx,dy=Y-my;if(dx*dx+dy*dy>mr*mr)continue;
  const l=.5-(dx+dy)/(mr*2.6),v=Math.max(0,Math.min(5,l*6)),i=Math.floor(v);F(X,Y,moon[Math.min(5,i+((v-i)*16>BAYER[Y&3][X&3]?1:0))])}
 [[106,40,3],[116,52,2],[110,55,1.2],[118,42,2]].forEach(([cx,cy,r])=>{for(let Y=(cy-r)*R;Y<=(cy+r)*R;Y++)for(let X=(cx-r)*R;X<=(cx+r)*R;X++){const d=Math.hypot(X/R-cx,Y/R-cy);
  if(d<=r)F(Math.round(X),Math.round(Y),d>r-.6?moon[1]:crater)}});
 /* Ferne Tannen */
 const pine=(cx,base,hh,col,col2)=>{for(let Y=(base-hh)*R;Y<base*R;Y++){const k=Y/R-(base-hh),w=(k/hh)*hh*0.32+0.6;for(let X=Math.floor((cx-w)*R);X<=Math.ceil((cx+w)*R);X++){const u=X/R-cx;
  if(Math.abs(u)>w-(((k*R)|0)%(6*R)<R?.8:0))continue;F(X,Y,u<0&&(k%6)<4?col2:col)}}};
 const pc=hex('#16231b'),pc2=hex('#1b2a20');for(let i=0;i<14;i++)pine(Math.floor(i*11+rnd(8)),205+rnd(10),70+rnd(40),pc,pc2);
 /* Nebelband */
 const fogc=hex('#2c3d32');for(let Y=190*R;Y<240*R;Y++)for(let X=0;X<WW;X++)if(dith(X,Y,0.4*(1-Math.abs(Y/R-215)/25)))F(X,Y,fogc);
 /* Stämme mit Rinde und Ästen */
 const trunk=(gx,w,col,lit,dk,br)=>{for(let Y=0;Y<HH;Y++)for(let X=gx*R;X<(gx+w)*R;X++){const i=X-gx*R;let cc=i<R*.5?lit:i>=(w-1.5)*R?dk:col;if(nz(X>>1,Y>>1)<8||nz(X,Y>>2)<5)cc=dk;F(X,Y,cc)}
  for(let b=0;b<br;b++){let by=20+rnd(200);if(gx>80&&by<85)by+=70;/* keine Äste über dem Mond */const len=8+rnd(16),dir=Math.random()<.5?-1:1;for(let k=0;k<len*R;k++){const X=dir>0?(gx+w)*R+k:gx*R-k-1,Y=Math.round(by*R-k*0.6),th=Math.max(1,Math.round(R*1.5*(1-k/(len*R))));
   for(let t=0;t<th;t++)F(X,Y+t,col);F(X,Y+th,dk)}}};
 const tc=hex('#101a13'),tl=hex('#1e2c21'),td=hex('#0a110c');[[8,7],[46,6],[83,8],[127,7]].forEach(([gx,w])=>trunk(gx+rnd(6),w,tc,tl,td,4));
 /* Boden, Gras, Leuchtpilze */
 const g1=hex('#141f16'),g0=hex('#0a110c');for(let Y=270*R;Y<HH;Y++)for(let X=0;X<WW;X++)F(X,Y,Y<274*R&&dith(X,Y,.5)?g1:g0);
 const gr1=hex('#1f3322'),gr2=hex('#2a4530');for(let i=0;i<120;i++){const X=rnd(WW),Y=268*R+rnd(40*R),hgt=2+rnd(4);for(let k=0;k<hgt;k++)F(X+(k>2?1:0),Y-k,k<2?gr1:gr2)}
 const glowM=hex('#c8ff6a'),capM=hex('#4a6a2a'),stM=hex('#3a3020');
 [[22,292],[98,300],[60,286],[135,296]].forEach(([gx,gy])=>{const X=gx*R,Y=gy*R;
  for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++){const d=Math.hypot(i,j);if(d<6)blend(X+i,Y+j,glowM,(1-d/6)*.25)}
  for(let i=-2;i<=2;i++)F(X+i,Y,capM);for(let i=-1;i<=1;i++)F(X+i,Y-1,glowM);F(X,Y,glowM);for(let k=1;k<=4;k++)F(X,Y+k,stM)});
 /* Vordere dunkle Stämme am Rand */
 const n1=hex('#18241b'),n2=hex('#0a100b'),n3=hex('#05080a');
 const near=(gx,w)=>{for(let Y=0;Y<HH;Y++)for(let X=gx*R;X<(gx+w)*R;X++){const edge=gx===0?X>=(gx+w)*R-1:X===gx*R;F(X,Y,edge?n1:(nz(X>>1,Y>>1)<10?n2:n3))}};near(0,10);near(W-10,10);
 /* Glühwürmchen mit Leuchten */
 const ff=hex('#e4ff8a'),ffg=hex('#9ac85a');for(let i=0;i<12;i++){const X=(12+rnd(W-24))*R,Y=(90+rnd(190))*R;
  for(let j=-5;j<=5;j++)for(let k=-5;k<=5;k++){const d=Math.hypot(j,k);if(d<5)blend(X+k,Y+j,ffg,(1-d/5)*.35)}F(X,Y,ff);F(X+1,Y,ff);F(X,Y+1,ff);F(X+1,Y+1,ff)}
 x.putImageData(img,0,0)}
