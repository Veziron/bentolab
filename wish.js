;(()=>{
 const hero=$('.hero'),wick=$('#wicks'),canvas=$('#light'),c=canvas.getContext('2d'),wish=$('#wish'),motion=matchMedia('(prefers-reduced-motion: reduce)')
 const poster=$('#dessert'),spin=$('#turntable'),ctx=spin.getContext('2d'),stage=$('.stage')
 let lit=true,last=-1e5,wind=0,visible=false,raf=0,prev=0,frame=0,current=0,busy=false
 let ready=null
 const titles=['Красный бархат','Ваниль и вишня','Фисташка и малина']
 const path=(i,f)=>'turn/'+i+'-'+f+'.webp'
 function read(i,f){
   const im=new Image();im.decoding='async';im.src=path(i,f)
   return im.decode().then(()=>im)
 }
 function prepare(){
   if(ready)return ready
   const source=current,target=(source+1)%3
   const task=(async()=>{
     const end=await read(target,0),images=[],pair={}
     if(!motion.matches){
       for(let i=1;i<=28;i+=4){
         const batch=[i,i+1,i+2,i+3].map(k=>k<=14?read(source,k):read(target,k-29))
         images.push(...await Promise.all(batch))
       }
     }
     if(images.length){
       await Promise.all([10,11,12,13,14,15,16,17].map(async k=>{
         pair[k]=await read(k<14?target:source,k<14?k+1:k-28)
       }))
     }
     return {target,images,end,pair}
   })()
   ready=task.catch(()=>{ready=null;return null})
   return ready
 }
 function preload(){
   if(!motion.matches&&!navigator.connection?.saveData&&visible&&!busy)prepare()
 }
 function position(){
   const k=Math.min(devicePixelRatio,2.5)*stage.clientWidth
   canvas.width=Math.round(k);canvas.height=Math.round(k*.61)
   c.setTransform(k/1000,0,0,k/1000,0,k*.13)
   draw(performance.now())
 }
 function halo(x,y,r,col){
   const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(255,118,10,0)')
   c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
 }
 function flame(w,h,b,g){
   c.fillStyle=g;c.beginPath();c.moveTo(0,1)
   c.bezierCurveTo(-w,-h*.06,-w*.42+b*.22,-h*.49,b,-h)
   c.bezierCurveTo(b*.9+w*.16,-h*.63,w,-h*.12,0,1)
   c.fill()
 }
 function draw(now){
   c.clearRect(-2,-132,1005,616)
   const t=motion.matches?0:now*.006
   const sticks=window.wickCoords[frame]
   sticks.forEach(([x,y],i)=>{
     const age=motion.matches?5:(now-last-i*75)/1000
     const power=lit?Math.min(1,Math.max(0,age*4)):Math.min(1,Math.max(0,1-age*6))
     c.save();c.translate(x*1000,y*1000+3)
     const a=t+i*2.9,b=Math.sin(a*1.7)*2+Math.sin(3*a)*1.1+wind*14
     if(power>0){
       c.save();c.globalAlpha=power
       c.globalCompositeOperation='lighter'
       halo(0,4,40,'rgba(255,117,12,.56)')
       halo(0,-17,83+Math.sin(a)*6,'rgba(255,114,6,.37)')
       halo(0,-14,25,'rgba(255,149,21,.94)')
       c.globalCompositeOperation='source-over'
       c.scale(.6+.4*power,power)
       const h=42+Math.sin(a*2)*2.1+Math.cos(a*3)*1.1
       const glow=c.createLinearGradient(0,0,0,-h)
       for(const [p,color] of [[0,'#a2b7ff99'],[.14,'#fffadd'],[.45,'#fffadb'],[.82,'#ffcb58'],[1,'#ff933300']])glow.addColorStop(p,color)
       flame(11,h,b,glow);c.translate(0,-4);flame(7,h*.73,b*.77,'#fffef1');c.restore()
     }
     if(!lit&&age>0&&age<1.5){
       const p=age/1.5
       for(let j=0;j<30;j++){
         const u=j/30,v=p*(1-.55*u)
         c.fillStyle='rgba(243,225,213,'+(.115*(1-p)*(1-u))+')'
         c.beginPath();c.arc(32*v+Math.sin(v*15+i)*v*20,-v*162,2+10*v+u*4,0,2*Math.PI);c.fill()
       }
     }
     c.restore()
   })
 }
 function loop(now){
   raf=0
   if(!visible||motion.matches||document.hidden)return
   if(now-prev>23){wind*=.87;draw(now);prev=now}
   if(lit||now-last<1800)raf=requestAnimationFrame(loop)
 }
 function start(){if(!raf&&visible&&!motion.matches)raf=requestAnimationFrame(loop)}
 function label(){
   wish.querySelector('span').innerHTML=lit?'Загадайте<br>желание':'Пусть<br>сбудется!'
   wish.querySelector('em').textContent=lit?'Задуть свечи':'Зажечь снова'
 }
 // Both cakes are rendered at the same angle. The seam crosses the front
 // of the cylinder in the direction of rotation, with a slight diagonal.
 function composite(oldCake,newCake,progress){
   const r=832,x=r*(.5+.6*Math.sin((progress-.5)*Math.PI))
   const seam=y=>x+(y-.5)*r*.10
   for(const left of [true,false]){
     ctx.save();ctx.beginPath()
     const edge=left?0:r
     ctx.moveTo(edge,0);ctx.lineTo(seam(0),0)
     ctx.bezierCurveTo(seam(.3)+32,.3*r,seam(.6)-32,.6*r,seam(1),r)
     ctx.lineTo(edge,r);ctx.closePath();ctx.clip()
     ctx.drawImage(left?newCake:oldCake,0,0)
     ctx.restore()
   }
 }
 function rotate({target,images,end,pair}){
   const began=performance.now()
   let shown=-1
   function finish(){
     current=target;frame=0;poster.src=end.src
     const details=$('#flavours').children[current]
     if(details)details.open=true
     poster.alt=titles[current]+' на подставке, три свечи'
     poster.hidden=false;spin.hidden=true
     $('#featured span').textContent=titles[current];$('#featured small').textContent='0'+(current+1)+' / 03'
     draw(performance.now());busy=false;ready=null;wish.removeAttribute('aria-disabled')
     hero.dataset.cake=String(current)
     window.dispatchEvent(new CustomEvent('bento-flavour',{detail:current}))
     setTimeout(preload,450)
   }
   function step(now){
     const tick=Math.max(0,Math.floor((now-began)/40)),k=tick>13?tick+1:tick
     if(k>=images.length||motion.matches){finish();return}
     if(k!==shown){
       shown=k;frame=k<14?k+1:k-28
       ctx.clearRect(0,0,832,832)
       if(pair[k])composite(k<14?images[k]:pair[k],k<14?pair[k]:images[k],(tick-9)/8)
       else ctx.drawImage(images[k],0,0)
       spin.hidden=false;poster.hidden=true;draw(now)
     }
     requestAnimationFrame(step)
   }
   requestAnimationFrame(step)
 }
 async function toggle(){
   if(busy)return
   busy=true;lit=!lit;last=performance.now()
   label();draw(last);start()
   wish.setAttribute('aria-disabled','true')
   const timer=setTimeout(()=>{hero.dataset.loading='';wish.querySelector('em').textContent='Готовим торт…'},580)
   const [data]=await Promise.all([prepare(),new Promise(r=>setTimeout(r,motion.matches?0:470))])
   clearTimeout(timer);delete hero.dataset.loading;label()
   if(data)rotate(data)
   else{
     busy=false;wish.removeAttribute('aria-disabled')
     $('#featured span').textContent='Не удалось загрузить торт. Попробуйте ещё раз'
   }
 }
 wish.onclick=wick.onclick=toggle
 hero.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!motion.matches)wind=Math.max(-1,Math.min(1,wind+e.movementX*.014))})
 new ResizeObserver(position).observe(stage)
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;start();if(visible)setTimeout(preload,1200)}).observe(hero)
 document.addEventListener('visibilitychange',()=>{draw(performance.now());start()})
 motion.addEventListener('change',()=>{wind=0;draw(performance.now());start()})
 position()
 const post=$('#post'),phrase=$('#phrase')
 function showLetter(){
   $('#letter').textContent=phrase.value.trim()||'Люблю тебя'
   $('#limit').textContent=phrase.value.length+' / 28'
   phrase.setCustomValidity(phrase.value&&!phrase.value.trim()?'Напишите несколько слов':'')
 }
 $('#writeCard').onclick=()=>{phrase.value=note.value;showLetter();post.showModal();post.scrollTop=0}
 $('#dismiss').onclick=()=>post.close()
 post.onclick=e=>{if(e.target===post){const r=post.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)post.close()}}
 phrase.oninput=showLetter
 document.querySelectorAll('.ideas button').forEach(btn=>btn.onclick=()=>{phrase.value=btn.textContent;showLetter()})
 $('#message').onsubmit=e=>{e.preventDefault();note.value=phrase.value.trim();post.close();openOrder(0)}
 document.querySelectorAll('#choices button').forEach((b,i)=>b.dataset.price='от '+products[i][2]+' сом')
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
   if(e.isIntersecting){e.target.classList.add('entering');observer.unobserve(e.target)}
 }),{threshold:.08})
 document.querySelectorAll('.sectiontitle,#show,#about figure,#about>div,#faq h2,#faq details').forEach(el=>observer.observe(el))
})()
