const MathUtils={clamp:(x,l,h)=>Math.max(l,Math.min(h,x)),smootherstep:(x,l,h)=>{const k=Math.max(0,Math.min(1,(x-l)/(h-l)));return k*k*k*(k*(k*6-15)+10)}}
const q=s=>document.querySelector(s),pi=Math.PI,cos=Math.cos,sin=Math.sin,clamp=x=>MathUtils.clamp(x,0,1),smooth=x=>MathUtils.smootherstep(x,0,1),reduce=matchMedia('(prefers-reduced-motion:reduce)')
const play=(duration,paint,done)=>{
 let id,first
 function tick(t){first??=t;const p=reduce.matches?1:clamp((t-first)/duration);paint(p);if(p<1)id=requestAnimationFrame(tick);else done?.()}
 id=requestAnimationFrame(tick);return ()=>cancelAnimationFrame(id)
}
// Irregular folds sampled across a pair of mirrored, accelerating fabric wings.
const silk=q('#silk'),ctx=silk.getContext('2d')
silk.width=1120;silk.height=730
if(!reduce.matches)play(1650,t=>{
 ctx.clearRect(0,0,1120,730)
 for(let side=0;side<2;side++){
 ctx.save();if(side){ctx.translate(1120,0);ctx.scale(-1,1)}
 const edge=(x,y)=>{const u=y/730,v=x/560,k=smooth(t*1.38-.28*u-.06*side)
 return (569-630*k)*v+Math.sin(pi*k)*v*(54*sin(7*u+2*t+v*2)+95*(u-.7))+sin(11*v+u*3+t*6)*12*v*(1-k)}
 for(let j=0;j<170;j++){
 const a=j/170,b=(j+1.7)/170
 let g=ctx.createLinearGradient(0,0,0,730)
 for(let n=0;n<=6;n++){
 let u=n/6,z=a*49+u*2.8+3*sin(a*6+u+t*2)+t*6+side
 let light=.55+.32*sin(z)+.14*sin(z*2+1)+.1*cos(u*7+a*9+t*3)
 g.addColorStop(u,'hsl(354,92%,'+(16+light*36)+'%)')
 }
 ctx.beginPath();for(let y=0;y<=750;y+=25)ctx.lineTo(edge(a*560,y),y)
 for(let y=750;y>=0;y-=25)ctx.lineTo(edge(b*560,y),y)
 ctx.fillStyle=g;ctx.fill()
 }
 ctx.restore()
 }
},()=>silk.remove());else silk.remove()
const image=new Image(),canvas=q('#shot canvas'),c=canvas.getContext('2d'),entries=[...products]
let index=0,cancel=()=>{},ready=false
const frames=entries.map(()=>{let f=document.createElement('canvas');f.width=f.height=900;return f})
image.onload=()=>{
 entries.forEach((v,k)=>{let d=v[3],w=image.width/2,h=image.height/2
 frames[k].getContext('2d').drawImage(image,d%2*w+2,Math.floor(d/2)*h+2,w-4,h-4,0,0,900,900)})
 ready=true;c.drawImage(frames[index],0,0)}
image.src='cakes.webp'
function select(k,dir=1){
 const prev=index;index=(k+3)%3;cancel()
 const [title,desc,cost]=entries[index]
 q('#counter').textContent='0'+(index+1)+' / 03'
 q('#servings').textContent=desc+' · от '+cost+' сом'
 q('#buy').textContent='Выбрать '+['бенто','торт','капкейки'][index]+' ↗'
 canvas.setAttribute('aria-label',title)
 q('#choices').querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',j===index))
 if(!ready)return
 if(prev===index||reduce.matches){c.drawImage(frames[index],0,0);return}
 // A travelling displacement front bends each strip according to its distance from the front.
 cancel=play(940,t=>{
 c.save();if(dir<0){c.translate(900,0);c.scale(-1,1)}
 for(let y=0;y<900;y+=5){
 const p=smooth(t*1.5-y/1800),w=900*(1-p),bend=sin(pi*p),wave=bend*(55*sin(8*t+y/150)+29*cos(y/55+t*11))
 const sy=MathUtils.clamp(y+wave,0,895)
 let x=w+wave*.6
 for(let i=0;i<2;i++){
 c.save();if(dir<0){c.translate(900,0);c.scale(-1,1)}
 let a=i?x:0,b=i?900-x:x
 if(b>0){c.beginPath();c.rect(a,y,b+1,5);c.clip()
 let dx=(i?x:x-900)*.44-29*bend
 c.drawImage(frames[i?index:prev],0,sy,900,5,dx,y,900+60*bend,5)}
 c.restore()
 }
 }
 c.restore()
 },()=>c.drawImage(frames[index],0,0))
}
entries.forEach(([n],j)=>{const b=document.createElement('button');b.innerHTML='<img src="'+['cake','berry','cup'][j]+'.png" alt="">'+n;b.onclick=()=>select(j,j>index?1:-1);q('#choices').append(b)})
q('#buy').onclick=()=>openOrder(index)
q('.pager').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>select(index+(i?1:-1),i?1:-1))
let start
canvas.onpointerdown=e=>{start=e.clientX;canvas.setPointerCapture(e.pointerId)}
canvas.onpointerup=e=>{const d=start-e.clientX;if(Math.abs(d)>38)select(index+Math.sign(d),Math.sign(d))}
select(0)
// One render sequence per flavour. Only the active flavour needs decoded frames.
function laboratory(){
 const screen=q('#object'),ctx=screen.getContext('2d',{alpha:false}),box=q('#viewer'),slider=q('#amount'),info=q('#info'),replay=q('#replay')
 screen.width=960;screen.height=1280
 const menu=['Летний сад','Вишнёвый театр','Фисташковая роза']
 const layers=[
 ['Ягоды, мята и кремовые розетки','Вишни, шоколадные ленты и ванильный крем','Венок из малины, фисташки и белый шоколад'],
 ['Красный бисквит с какао','Ванильный бисквит','Фисташковый бисквит'],
 ['Клубничное конфи с кусочками ягод','Вишнёвое конфи с кислинкой','Малиновое конфи'],
 ['Воздушный крем-чиз','Сливочный крем','Крем с фисташковой пастой'],
 ['Основа из красного бархата','Ванильная основа','Фисташковая основа']
 ]
 const ends=73,ys=[.144,.329,.51,.669,.829]
 const assets=[],pending=new Map()
 let chosen=0,at=0,focus=-1,run=0,playing=false,acted=false,inView=false,drag=null,auto=false,wanted=0
 const title=q('.labhead small')
 function label(){
   replay.textContent=focus!==-1?'← Все слои':playing?'Ⅱ Пауза':at>0&&at<ends?'▶ Продолжить':'↻ Повторить'
   info.textContent=focus!==-1?layers[focus][chosen]:menu[chosen]+' · '+tastes[chosen][1]
   screen.setAttribute('aria-label',menu[chosen]+(at===ends?' по слоям':at?' в разборке':' целиком'))
 }
 const marks=ys.map((y,i)=>{
   const b=document.createElement('button')
   b.type='button';b.textContent=String(i+1);b.style.top=y*100+'%'
   b.style.left=(i%2?67:34)+'%'
   b.onclick=()=>{halt();focus=i;render(ends);label();replay.focus({preventScroll:true})}
   q('#marks').append(b);return b
 })
 function render(frame){
   const a=assets[chosen],step=frame>=at?1:-1
   const im=frame===0?a.first:frame===ends?a.last:null
   at=frame;slider.value=String(frame)
   if(im)paint(im)
   else if(a.urls)decode(a,frame).then(img=>{
     if(a===assets[chosen]&&at===frame)paint(img)
   }).catch(()=>{if(a===assets[chosen]&&at===frame)title.textContent='Не удалось открыть кадр'})
   if(a.urls){
     for(const k of a.cache.keys())if(Math.abs(k-frame)>9)a.cache.delete(k)
     for(let j=1;j<=6;j++){
       const k=frame+j*step
       if(k>0&&k<ends)decode(a,k).catch(()=>{})
     }
   }
   marks.forEach((b,i)=>{b.hidden=frame!==ends||focus!==-1;b.setAttribute('aria-label',layers[i][chosen])})
   const y=focus<0?.5:ys[focus]
   screen.style.transform=focus<0?'none':'translateY('+((.5-y)*100)+'%) scale(1.76)'
   screen.style.transformOrigin='50% '+y*100+'%'
 }
 function paint(im){
   if(!im.naturalWidth)return
   if(screen.width!==im.naturalWidth){
     screen.width=im.naturalWidth;screen.height=im.naturalHeight
   }
   ctx.drawImage(im,0,0)
 }
 function decode(a,k){
   if(!a.cache.has(k)){
     const task=read('data:image/webp;base64,'+a.urls[k]).catch(err=>{
       if(a.cache.get(k)===task)a.cache.delete(k)
       throw err
     })
     a.cache.set(k,task)
   }
   return a.cache.get(k)
 }
 function read(src){
   const im=new Image()
   im.src=src
   return im.decode().then(()=>im)
 }
 function load(i){
   if(assets[i]?.urls)return Promise.resolve(assets[i])
   if(pending.has(i))return pending.get(i)
   const task=Promise.all([0,1].map(part=>new Promise((resolve,reject)=>{
     const tag=document.createElement('script')
     const key=i+'-'+part
     tag.src='film-'+key+'.js'
     tag.onerror=()=>{tag.remove();reject(Error('frames'))}
     tag.onload=()=>{
       const urls=window.bentoFilm?.[key]
       tag.remove()
       if(!urls||urls.length!==37){reject(Error('frames'));return}
       delete window.bentoFilm[key]
       resolve(urls)
     }
     document.head.append(tag)
   }))).then(parts=>{
     const a=assets[i]
     a.urls=parts.flat()
     return a
   }).finally(()=>pending.delete(i))
   pending.set(i,task);return task
 }
 function halt(){
   acted=true;run++;playing=false;focus=-1;wanted=at;title.textContent='Bento Lab · 0'+(chosen+1)+' / 03'
 }
 function ensure(i,fn){
   if(assets[i]?.urls){fn();return}
   const ticket=run
   title.textContent='Загружаю кадры…'
   load(i).then(a=>{
     if(i!==chosen||ticket!==run)return
     if(!a){ensure(i,fn);return}
     title.textContent='Bento Lab · 0'+(i+1)+' / 03'
     fn()
   }).catch(()=>{
     if(i!==chosen||ticket!==run)return
     playing=false;label();title.textContent='Нажми «Повторить» для загрузки'
   })
 }
 function go(to,again=false){
   halt()
   if(reduce.matches){render(to);label();return}
   const ticket=run
   playing=true;label()
   ensure(chosen,()=>{
     const from=again?0:at
     render(from)
     const start=performance.now()+(from===0?380:0)
     function tick(now){
       if(ticket!==run)return
       const elapsed=Math.max(0,now-start)
       const frame=from+Math.sign(to-from)*Math.min(Math.abs(to-from),Math.floor(elapsed/(to===ends?50:34)))
       if(at!==frame)render(frame)
       if(frame===to){playing=false;label();return}
       requestAnimationFrame(tick)
     }
     requestAnimationFrame(tick)
   })
 }
 function seek(j){
   halt();wanted=Math.max(0,Math.min(ends,Math.round(j)))
   if(wanted===0||wanted===ends||assets[chosen]?.urls){render(wanted);label();return}
   ensure(chosen,()=>{render(wanted);label()})
 }
 const buttons=tastes.map(([name],i)=>{
   const b=document.createElement('button'),thumb=document.createElement('img')
   thumb.alt='';thumb.src=['garden','cherry','pistachio'][i]+'.webp';b.append(thumb,document.createTextNode(name));q('#variants').append(b)
   b.onclick=()=>{choose(i);if(!reduce.matches)go(ends,true)}
   return b
 })
 function choose(i){
   halt()
   if(chosen!==i&&assets[chosen])assets[chosen].cache.clear()
   chosen=i;title.textContent='Bento Lab · 0'+(i+1)+' / 03'
   buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
   Array.from(q('#flavours').children).forEach((d,j)=>d.open=j===i)
   ctx.clearRect(0,0,screen.width,screen.height)
   render(0);label()
 }
 replay.onclick=()=>{
   if(focus>=0){seek(ends);return}
   if(playing){halt();label();return}
   if(reduce.matches){seek(at===ends?0:ends);return}
   go(ends,at===ends)
 }
 q('#whole').onclick=()=>go(0);q('#apart').onclick=()=>go(ends)
 slider.max=String(ends);slider.oninput=()=>seek(+slider.value)
 screen.onpointerdown=e=>{
   if(focus>=0){seek(ends);return}
   halt();label();screen.setPointerCapture(e.pointerId);drag=[e.clientX,at]
 }
 screen.onpointermove=e=>{
   if(!drag||!screen.hasPointerCapture(e.pointerId))return
   seek(drag[1]+(e.clientX-drag[0])*ends/(screen.clientWidth*.7))
 }
 screen.onlostpointercapture=screen.onpointerup=()=>{drag=null}
 for(let i=0;i<3;i++){
   assets[i]={cache:new Map()}
   for(const [key,j] of [['first',0],['last',ends]]){
     read('cake-'+i+'-'+key+'.webp').then(im=>{
       assets[i][key]=im
       if(chosen===i&&at===j)render(j)
     }).catch(()=>{if(chosen===i)ensure(i,()=>render(at))})
   }
 }
 choose(Number(q(".hero").dataset.cake||0));acted=false
 window.addEventListener("bento-flavour",e=>{choose(e.detail);acted=false;auto=false})
 new IntersectionObserver(([e])=>{
   inView=e.isIntersecting
   if(inView&&!acted&&!auto&&!reduce.matches){auto=true;go(ends,true)}
   if(!inView&&playing){halt();label()}
 },{threshold:.42}).observe(box)
}
new IntersectionObserver(([e],observer)=>{
 if(e.isIntersecting){observer.disconnect();laboratory()}
},{rootMargin:'700px'}).observe(q('#taste'))
