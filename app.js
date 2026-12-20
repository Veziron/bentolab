const $=s=>document.querySelector(s), dialog=$('dialog'),form=$('form'),size=$('#size'),flavor=$('#flavor'),decor=$('#decor'),note=$('#note'),date=$('#date'),way=$('#way'),model=$('#model'),area=$('textarea'),statusBox=$('[role=status]')
const products=[['Бенто-торт','450 г · 1–2 порции',950,3],['Торт на праздник','1 кг · 6–8 порций',2100,0],['Капкейки','6 штук',1200,2]]
const tastes=[['Красный бархат','Красный бисквит с какао, крем-чиз и клубничная начинка.',0],['Ваниль и вишня','Ванильный бисквит, вишнёвое конфи с кислинкой и сливочный крем.',0],['Фисташка и малина','Фисташковый бисквит, малиновая прослойка и крем с фисташковой пастой.',200]]
products.forEach(([name,desc,c,i],k)=>{
size.add(new Option(name+" · "+desc,c))})
tastes.forEach(([name,d,c],i)=>{
flavor.add(new Option(name+(c?' · +'+c+' сом':''),c))
$('#flavours').innerHTML+='<details name="taste" '+(i?'':'open')+'><summary>'+name+'</summary><p>'+d+'</p></details>'})
$('#burger').onclick=()=>$('#burger').setAttribute('aria-expanded',$('nav').classList.toggle('open'))
$('nav').onclick=()=>{$('nav').classList.remove('open');$('#burger').setAttribute('aria-expanded','false')}
function update(){
let cups=size.selectedIndex===2
$('#words').hidden=cups
model.className=['','pink','cherry'][decor.selectedIndex]+(cups?' cups':'')
model.style.transform=size.selectedIndex===1?'scale(1.15)':''
$('strong').textContent=cups?'':note.value||['♡','♥ ♥ ♥','🎀'][decor.selectedIndex]
$('strong').style.fontSize=note.value.length>14?'12px':'16px'
$('#price').textContent=(+size.value + +flavor.value + +decor.value)+' сом'
statusBox.textContent='';area.hidden=true
}
function openOrder(k){
if(k!==undefined)size.selectedIndex=k
const active=$('#flavours details[open]')
if(active)flavor.selectedIndex=[...$('#flavours').children].indexOf(active)
update();dialog.showModal();dialog.scrollTop=0}
document.querySelectorAll('.order').forEach(b=>b.onclick=()=>openOrder())
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog&&e.clientX<dialog.getBoundingClientRect().left||e.clientX>dialog.getBoundingClientRect().right)dialog.close()}
date.min=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Bishkek'}).format(new Date(Date.now()+172800000))
form.oninput=update
form.onsubmit=async e=>{
e.preventDefault()
area.value=['Здравствуйте, Алина! Хочу заказать:',size.selectedOptions[0].text,flavor.selectedOptions[0].text,decor.selectedOptions[0].text,size.selectedIndex!==2&&note.value?'Надпись: '+note.value:'',date.value?'Дата: '+date.value.split('-').reverse().join('.'):'Дату уточню',way.value,'Расчёт без доставки: '+$('#price').textContent].filter(Boolean).join('\n')
area.hidden=false
try{await navigator.clipboard.writeText(area.value);statusBox.textContent='Заявка скопирована. Сообщение не отправлено.'}catch{area.select();statusBox.textContent='Скопируйте текст заявки вручную.'}
area.scrollIntoView({block:'nearest'})}
