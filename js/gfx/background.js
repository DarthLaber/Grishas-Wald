/* 16-Bit-Waldhintergrund, prozedural in ein kleines Canvas gezeichnet (wird per CSS pixelig hochskaliert). */
function drawBG(){const c=$('#bg'),W=150,H=320;c.width=W;c.height=H;const x=c.getContext('2d');
 const B=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];const P=(px,py,col)=>{x.fillStyle=col;x.fillRect(px,py,1,1)};
 const dith=(px,py,t)=>t*16>B[py&3][px&3];
 const sky=['#070b09','#0a100c','#0d150f','#111b13','#152117','#1a281b'];
 for(let y=0;y<H;y++){const f=y/H*(sky.length-1),i=Math.floor(f),t=f-i;for(let xx=0;xx<W;xx++)P(xx,y,sky[Math.min(sky.length-1,i+(dith(xx,y,t)?1:0))])}
 const mx=112,my=46;for(let r=30;r>15;r--)for(let a=0;a<360;a+=2){const px=Math.round(mx+Math.cos(a*Math.PI/180)*r),py=Math.round(my+Math.sin(a*Math.PI/180)*r);if(dith(px,py,(30-r)/40))P(px,py,'#1d2a22')}
 for(let yy=-13;yy<=13;yy++)for(let xx=-13;xx<=13;xx++){const d=xx*xx+yy*yy;if(d>169)continue;const lit=(xx+yy)<-6?'#e4e2c4':(xx+yy)<6?'#c6c4a4':'#9e9c80';P(mx+xx,my+yy,lit)}
 [[106,40,3],[116,52,2],[110,55,1],[118,42,2]].forEach(([cx,cy,r])=>{for(let yy=-r;yy<=r;yy++)for(let xx=-r;xx<=r;xx++)if(xx*xx+yy*yy<=r*r)P(cx+xx,cy+yy,'#8e8c70')});
 const pine=(px,base,hh,col,col2)=>{for(let k=0;k<hh;k++){const w=Math.floor((k/hh)*hh*0.32)+1,y=base-hh+k;for(let i=-w;i<=w;i++)P(px+i,y,(i<0&&k%6<4)?col2:col)}};
 for(let i=0;i<14;i++)pine(Math.floor(i*11+rnd(8)),205+rnd(10),70+rnd(40),'#16231b','#1b2a20');
 for(let y=190;y<240;y++)for(let xx=0;xx<W;xx++)if(dith(xx,y,0.35*(1-Math.abs(y-215)/25)))P(xx,y,'#2c3d32');
 const trunk=(px,w,col,lit,dk,br)=>{for(let y=0;y<H;y++)for(let i=0;i<w;i++){let cc=i===0?lit:i>=w-2?dk:col;if(nz(px+i,y)<8)cc=dk;P(px+i,y,cc)}
  for(let b=0;b<br;b++){const by=20+rnd(200),len=8+rnd(16),dir=Math.random()<.5?-1:1;for(let k=0;k<len;k++){const bx=dir>0?px+w+k:px-k-1,y=by-Math.floor(k*0.6);P(bx,y,col);P(bx,y+1,dk)}}};
 [[8,7],[46,6],[83,8],[127,7]].forEach(([px,w])=>trunk(px+rnd(6),w,'#101a13','#1e2c21','#0a110c',4));
 for(let y=270;y<H;y++)for(let xx=0;xx<W;xx++)P(xx,y,y<274&&dith(xx,y,.5)?'#141f16':'#0a110c');
 for(let i=0;i<60;i++){const gx=rnd(W),gy=268+rnd(40);P(gx,gy,'#1f3322');P(gx,gy-1,'#2a4530')}
 [[22,292],[98,300],[60,286],[135,296]].forEach(([mx2,my2])=>{P(mx2,my2,'#c8ff6a');P(mx2-1,my2,'#4a6a2a');P(mx2+1,my2,'#4a6a2a');P(mx2,my2+1,'#3a3020');P(mx2,my2+2,'#3a3020')});
 const near=(px,w)=>{for(let y=0;y<H;y++)for(let i=0;i<w;i++)P(px+i,y,(px===0?i===w-1:i===0)?'#18241b':(nz(px+i,y)<10?'#0a100b':'#05080a'))};near(0,10);near(W-10,10);
 for(let i=0;i<12;i++){const fx2=12+rnd(W-24),fy=90+rnd(190);P(fx2,fy,'#e4ff8a');P(fx2-1,fy,'#3e5a26');P(fx2+1,fy,'#3e5a26');P(fx2,fy-1,'#3e5a26');P(fx2,fy+1,'#3e5a26')}}
