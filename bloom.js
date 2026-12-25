(() => {
"use strict";
const S=window.SCENE, screen=document.querySelector("canvas"), c=screen.getContext("2d");
const {min,max,sin,cos,PI}=Math, N=3072;
let seed=7231;
const random=()=> (seed=seed*16807%2147483647)/2147483647;
const smooth=x=>{x=min(1,max(0,x));return x*x*(3-2*x)};
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
const layer=n=>{const el=document.createElement("canvas");el.width=el.height=n;return el.getContext("2d")};
function load(path){
  return new Promise((resolve,reject)=>{
    const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error("Cannot load "+path));img.src=path;
  });
}
const art=layer(N);
function photo(img){
  const d=min(img.width,img.height);
  art.drawImage(img,(img.width-d)/2,(img.height-d)/2,d,d,0,0,N,N);
}
// Feather the source itself, so no corner of the image can appear in the zoom.
function feather(){
  const mask=art.createRadialGradient(N/2,N/2,N*.28,N/2,N/2,N*.498);
  mask.addColorStop(0,"white");mask.addColorStop(.55,"#ffffffb0");mask.addColorStop(1,"#ffffff00");
  art.globalCompositeOperation="destination-in";
  art.fillStyle=mask;art.fillRect(0,0,N,N);art.globalCompositeOperation="source-over";
}
const levels=[art];
function cache(){
  feather();
  for(const size of [N/2,N/4]){
    const next=layer(size);next.drawImage(levels[levels.length-1].canvas,0,0,size,size);levels.push(next);
  }
}
let introTime=0,w,h,ratio,side,pointer=null,view,hit,started,zoom=1,anchor={x:0,y:0},queued=false;
const dust=Array.from({length:145},()=>[random(),random(),random()]);
const background="#090507", pitch=16, rows=[];
const font="Georgia, 'Nirmala UI', serif";
const title=[S.titleLanguage,S.title], ink=["#fec798","#ffaebe","#f2a7dd","#f6deb9"];
let titleWidth;
async function prepare(){
  const image=await load(S.photo);
  art.font="bold 15px "+font;art.textBaseline="middle";art.fillStyle="#fff";
  titleWidth=art.measureText(S.title).width;
  const mid=Math.round(S.focus[1]*N/pitch);
  S.focus[1]=mid*pitch/N;
  for(let j=0;j<=N/pitch;j++){
    const row=[],dy=j-mid;
    const entry=()=>S.lines[Math.floor(random()*S.lines.length)];
    const pair=!dy?title:dy===-1?S.lines[1]||entry():dy===1?S.lines[4]||entry():entry();
    const center=S.focus[0]*N+(dy?(random()-.5)*37:0);
    const width=art.measureText(pair[1]).width;
    row.push({x:center-width/2,width,pair});
    for(const sign of [-1,1]){
      let edge=center+sign*width/2;
      while(edge>0&&edge<N){
        const pair=entry(),width=art.measureText(pair[1]).width;
        const x=sign===1?edge+5:edge-width-5;
        row.push({x,width,pair});edge=sign===1?x+width:x;
      }
    }
    row.sort((a,b)=>a.x-b.x);
    for(const item of row){
      item.color=ink[Math.floor(random()*ink.length)];
      art.fillText(item.pair[1],item.x,j*pitch);
    }
    rows.push(row);
  }
  art.globalCompositeOperation="source-in";
  art.filter="sepia(.65) contrast(1.12) brightness(1.35)";photo(image);
  art.filter="none";art.globalCompositeOperation="destination-over";art.globalAlpha=.27;photo(image);
  art.globalAlpha=1;
}
function startZoom(){return max(1.1,min(w*.61/titleWidth,h*.009)*N/side)}
function intro(alpha){
  const {scale,left,top}=view;
  c.textBaseline="middle";c.font="bold "+15*scale+"px "+font;
  for(let j=0;j<rows.length;j++){
    const y=top+j*pitch*scale;
    if(Math.abs(y)>h/2+pitch*scale)continue;
    for(const item of rows[j]){
      const x=left+item.x*scale,width=item.width*scale;
      if(x+width<-w/2 || x>w/2)continue;
      const lead=item.pair===title;
      const fade=smooth((.49-Math.hypot((item.x+item.width/2)/N-.5,j*pitch/N-.5))/.19);
      c.globalAlpha=alpha*fade*(lead?1:.57);
      c.fillStyle=lead?"#fff1cf":item.color;
      c.shadowColor="#ff764f";c.shadowBlur=lead?22*ratio:0;
      c.fillText(item.pair[1],x,y,width);
    }
  }
}
function decorate(t){
  if(t<.81){
    c.save();c.globalAlpha=1-smooth((t-.52)/.29);
    const g=c.createRadialGradient(0,0,min(w,h)*.1,0,0,max(w,h)*.62);
    g.addColorStop(0,"#09050700");g.addColorStop(1,background);
    c.fillStyle=g;c.fillRect(-w/2,-h/2,w,h);c.restore();
  }
  return false;
}
function tap(){}
function interact(){illuminate();if(hit)label()}
  function glow(x,y,r,tint,alpha) {
    const grad = c.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,tint);grad.addColorStop(1,"transparent");
    c.globalAlpha = alpha;c.fillStyle = grad;c.fillRect(x-r,y-r,2*r,2*r);
  }
  // Convert the pointer to print coordinates using this frame's camera.
  function illuminate() {
    const {x,y}=pointer;
    if(!hit && view) {
      const {left,top,scale}=view;
      const px=(x-left)/scale, py=(y-top)/scale;
      if(px<0 || py<0 || px>N || py>N)return;
      const index=Math.round(py/pitch);
      const word=rows[index]?.find(item=>px<=item.x+item.width+2.5);
      if(!word)return;
      hit={pair:word.pair,x:left+word.x*scale,y:top+index*pitch*scale,
           size:15*scale,width:word.width*scale};
    }
    if(!hit)return;
    const r=min(138,max(73,min(w,h)*.17));
    c.save();
    c.globalCompositeOperation="lighter";
    glow(x,y,r,"#ff397c",.44);
    glow(x,y,r*.48,"#ffbf7d",.31);
    // Relight the nearby lettering without changing any letter positions.
    if(view && hit.size===15*view.scale){
      const {left,top,scale}=view;
      const local=(y-top)/scale;
      const count=Math.ceil(r/(pitch*scale));
      const center=Math.round(local/pitch);
      c.font="bold "+hit.size+"px Georgia, 'Nirmala UI', serif";
      c.textBaseline="middle";
      const ink=c.createRadialGradient(x,y,0,x,y,r);
      ink.addColorStop(0,"#ffebce");ink.addColorStop(.45,"#ff79ab99");ink.addColorStop(1,"#ff679000");
      c.fillStyle=ink;c.globalAlpha=.86;
      for(let j=max(0,center-count);j<=min(rows.length-1,center+count);j++){
        for(const item of rows[j]){
          const start=left+item.x*scale;
          if(start>x+r)break;
          if(start+item.width*scale<x-r)continue;
          c.fillText(item.pair[1],start,top+j*pitch*scale,item.width*scale);
        }
      }
    }
    c.globalAlpha=1;
    c.font="bold "+hit.size+"px Georgia, 'Nirmala UI', serif";
    c.textBaseline="middle";c.fillStyle="#fff2d7";
    c.shadowColor="#ff618c";c.shadowBlur=12*ratio;
    c.fillText(hit.pair[1],hit.x,hit.y,hit.width);
    c.restore();
  }

  function label(){
    const {x,y,touch}=pointer;
    const text=hit.pair[0].toUpperCase()+"  ·  "+hit.pair[1];
    c.save();
    c.font="600 14px system-ui, 'Nirmala UI', sans-serif";
    const width=min(w-16,c.measureText(text).width+26);
    const left=max(8-w/2,min(w/2-8-width,x+(touch?-width/2:15)));
    let top=y+(touch?-94:18);
    if(top<8-h/2)top=y+44;
    if(top>h/2-43)top=y-53;
    c.fillStyle="rgba(21,9,20,.95)";
    c.strokeStyle="#ffb6c766";
    c.beginPath();c.roundRect(left,top,width,35,8);c.fill();c.stroke();
    c.fillStyle="#fff0e5";c.textBaseline="middle";c.textAlign="center";
    c.fillText(text,left+width/2,top+17,width-18);
    c.restore();
  }



function resize(){
  w=innerWidth;h=innerHeight;side=min(w*1.32,h*1.05);
  ratio=min(devicePixelRatio||1,2.6,2560/max(w,h));
  screen.width=Math.round(w*ratio);screen.height=Math.round(h*ratio);
  pointer=null;zoom=1;request();
}
function request(){
  if(!queued && started!==undefined){queued=true;requestAnimationFrame(frame)}
}
function frame(now){
  queued=false;
  const t=reduced?1:min(1,(now-started)/max(1,S.seconds*1000));
  introTime=t;
  const ease=smooth((t-.13)/.87);
  const aim=pointer && t===1 ? S.hoverZoom:1;
  zoom+=reduced?aim-zoom:(aim-zoom)*.19;
  if(Math.abs(aim-zoom)<.0005)zoom=aim;
  if(pointer)anchor=pointer;
  const dim=side*zoom*startZoom()**(1-ease);
  view={scale:dim/N,left:-dim*S.focus[0]+anchor.x*(1-zoom),top:-dim*S.focus[1]+anchor.y*(1-zoom)};
  c.setTransform(ratio,0,0,ratio,screen.width/2,screen.height/2);
  c.fillStyle=background;c.fillRect(-w/2,-h/2,w,h);
  for(const [u,v,b] of dust){
    c.globalAlpha=b*b*.65;c.fillStyle="#ffdebc";c.beginPath();c.arc((u-.5)*w,(v-.5)*h,.3+b*.75,0,2*PI);c.fill();
  }
  c.globalAlpha=1;
  const fade=smooth((ease-.45)/.44);
  if(fade>0){
    c.save();c.globalAlpha=fade;
    const level=dim*ratio<975?2:dim*ratio<1960?1:0;
    c.drawImage(levels[level].canvas,view.left,view.top,dim,dim);c.restore();
  }
  if(fade<1){c.save();c.globalAlpha=1-fade;intro(1-fade);c.restore()}
  hit=null;
  const moving=decorate(t,now);
  if(t>.78){
    c.save();c.globalAlpha=smooth((t-.78)/.22);
    c.fillStyle="#ffebd3";c.shadowColor="#000";c.shadowBlur=9*ratio;
    c.textAlign="center";c.textBaseline="middle";
    c.font="italic "+min(w*.065,h*.041)+"px Georgia,serif";
    c.fillText(S.caption,0,min(h*.407,side*.52),w*.9);c.restore();
  }
  if(pointer)interact(t);
  if(t<1 || zoom!==aim || moving)request();
}
screen.style.touchAction="none";
function follow(e){
  if(!e.isPrimary)return;
  const x=e.clientX-w/2,y=e.clientY-h/2;
  pointer=Math.hypot(x+side*(S.focus[0]-.5),y+side*(S.focus[1]-.5))<side*.497 ?
    {x,y,touch:e.pointerType==="touch"}:null;
  request();
}
function clear(){pointer=null;request()}
screen.addEventListener("pointermove",follow);
screen.addEventListener("pointerdown",e=>{
  if(!e.isPrimary)return;
  if(e.pointerType==="touch" && screen.hasPointerCapture(e.pointerId)===false && e.isTrusted)screen.setPointerCapture(e.pointerId);
  follow(e);
  if(pointer)tap();
});
screen.addEventListener("pointerup",e=>{if(e.isPrimary&&e.pointerType!=="mouse")clear()});
for(const name of ["pointercancel","pointerleave"])screen.addEventListener(name,clear);
addEventListener("blur",clear);addEventListener("resize",resize);
resize();
prepare().then(()=>{cache();started=performance.now();request()}).catch(err=>{
  document.querySelector("#notice").textContent=err.message;
});
})();
