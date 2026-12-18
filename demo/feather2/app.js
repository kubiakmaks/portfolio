const $=(s,el=document)=>el.querySelector(s)
const $$=(s,el=document)=>[...el.querySelectorAll(s)]
const icon=name=>`<svg class="ic" aria-hidden="true"><use href="#${name}"/></svg>`
const imagePath=s=>"public/images/"+s+".webp"
function photo(s,name,loading='lazy'){
  const img=`<img loading="${loading}" src="${imagePath(s)}" alt="${name}" data-shot="${s}">`
  if(['7-0','8-0','9-0','13-0'].includes(s))return `<span class="string-pack">${img}</span>`
  return img
}
const currency=n=>n.toLocaleString('pl-PL',{minimumFractionDigits:2})+' zł'
const lookup=id=>products.find(p=>p.id===Number(id))
function read(key){
  try{
    const list=JSON.parse(localStorage.getItem('feather-'+key))
    if(!Array.isArray(list))return []
    if(key==='favorites')return list.filter(id=>Number.isInteger(id)&&lookup(id))
    return list.filter(item=>{
      const product=lookup(item?.id)
      return product && Number.isInteger(item.qty) && item.qty>0 &&
        (product.sizes?product.sizes.includes(item.size):!item.size)
    })
  }catch{return []}
}
function save(key,value){
  try{localStorage.setItem('feather-'+key, JSON.stringify(value))}catch{}
}
let favorites=read('favorites'),cart=read('cart')
const favoriteButton=p=>`<button class="heart" data-heart="${p.id}" aria-label="Ulubione — ${p.name}, ${p.spec}" aria-pressed="${favorites.includes(p.id)}">${icon('heart')}</button>`
const desc=p=>p.weight?p.weight+' g · '+p.spec:p.spec
const card=p=>`<div class="card">
  <button class="card-main" data-id="${p.id}">
    <span class="card-image ${p.weight?'racket':''}">
      ${photo(p.images[0],'')}
      ${p.tag?`<span class="tag">${p.tag}</span>`:''}
      <span class="circle quick">${icon('diagonal')}</span>
    </span>
    <span class="card-info">
      <span class="card-name"><span class="sr">Feather </span>${p.name}</span>
      <span class="desc">${desc(p)}</span>
      ${p.sizes?`<span class="stock">${p.sizes.length>1?'Rozmiary':'Rozmiar'} ${p.sizes.join(', ')}</span>`:''}
      <span class="price">${currency(p.price)}</span>
    </span>
  </button>
  ${favoriteButton(p)}
</div>`
const rail=$('#featured')
rail.innerHTML=products.filter(p=>p.weight).map(card).join('')


// Campaign and featured products
let slide=0
const frames=$$('.frame')
const header=$('header')
function headerStyle(){
  header.classList.toggle('solid',window.scrollY>20)
}
headerStyle()
window.addEventListener('scroll',headerStyle,{passive:true})
;[2,14].forEach((id,i)=>{
  const p=lookup(id)
  frames[i].insertAdjacentHTML('beforeend', `<button class="hotspot" data-id="${id}" aria-label="Zobacz ${p.name}, ${currency(p.price)}">
    <span class="pin"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 100 55V100" vector-effect="non-scaling-stroke"/></svg></span><span class="feature"><span><strong>${p.name}</strong>${currency(p.price)}</span>
    <span class="shop-icon">${icon('plus')}</span></span></button>`)
})
function showSlide(index){
  const focused=frames[slide].contains(document.activeElement)
  slide=(index+frames.length)%frames.length
  frames.forEach((frame,i)=>{
    const active=slide===i
    frame.classList.toggle('current',active)
    frame.inert=!active
    frame.setAttribute('aria-hidden',!active)
    const segment=$('[data-slide="'+i+'"]')
    segment.classList.toggle('active',active)
    segment.setAttribute('aria-current',active)
  })
  if(focused)$('.cta',frames[slide]).focus({preventScroll:true})
  $('#announcement').textContent = $('[data-slide=\"'+slide+'\"]').getAttribute('aria-label')
  $('#current').textContent='0'+(slide+1)
}
function swipe(el,move){
  let x=null,y
  el.addEventListener('touchstart',e=>{
    if(e.touches.length!==1){x=null;return}
    x=e.touches[0].clientX
    y=e.touches[0].clientY
  },{passive:true})
  el.addEventListener('touchcancel',()=>{x=null})
  el.addEventListener('touchend',e=>{
    if(x===null)return
    const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y
    if(Math.abs(dx)>46 && Math.abs(dx)>Math.abs(dy)*1.6)move(dx>0?-1:1)
    x=null
  })
}
swipe($('.hero'),d=>showSlide(slide+d))
const motion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'
function moveRail(dir){
  const gap=parseFloat(getComputedStyle(rail).columnGap)
  const step=$('.card',rail).getBoundingClientRect().width+gap
  const end=rail.scrollWidth-rail.clientWidth
  const target=dir===1 && rail.scrollLeft>=end-2?0:dir===-1 && rail.scrollLeft<2?end:rail.scrollLeft+step*dir
  rail.scrollTo({left:target,behavior:motion()})
}
function railPosition(){
  const indicator=$('.scroll-line div')
  indicator.style.width=(100*rail.clientWidth/rail.scrollWidth)+'%'
  indicator.style.transform='translateX('+(100*rail.scrollLeft/rail.clientWidth)+'%)'
}
rail.addEventListener('scroll',railPosition,{passive:true})
window.addEventListener('resize',railPosition)
railPosition()
const mega=$('#racketMenu')
function toggleMenu(visible){
  mega.hidden=!visible
  $('#shade').hidden=!visible
  $('[data-go=rakiety]').setAttribute('aria-expanded',visible)
}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!mega.hidden){
    toggleMenu(false)
    $('[data-go=rakiety]').focus()
  }
  if(dialog.open){
    if(route.id&&e.key==='ArrowRight')changePhoto(1)
    if(route.id&&e.key==='ArrowLeft')changePhoto(-1)
    return
  }
  if(e.target.closest('.rail') && ['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault()
    const card=e.target.closest('.card')
    const next=e.key==='ArrowLeft'?card.previousElementSibling:card.nextElementSibling
    if(next)$('.card-main',next).focus()
    return
  }
  if(e.target.closest('.hero')) {
    if(e.key==='ArrowRight')showSlide(slide+1)
    if(e.key==='ArrowLeft')showSlide(slide-1)
  }
})
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))toggleMenu(false)})
window.addEventListener('resize',()=>{if(innerWidth<=950)toggleMenu(false)})
window.addEventListener('scroll',()=>{if(!mega.hidden)toggleMenu(false)},{passive:true})

// Shared shopping panel
const dialog=$('#drawer'), panel=$('#panel')
let route,noticeTimer
function notify(msg){
  $('#notice').textContent=msg
  $('#notice').classList.add('visible')
  clearTimeout(noticeTimer)
  noticeTimer=setTimeout(()=>$('#notice').classList.remove('visible'),1900)
}
function updateButtons(){
  $$('[data-heart]').forEach(el=>el.setAttribute('aria-pressed',favorites.includes(+el.dataset.heart)))
  $('[data-go=favorites]').setAttribute('aria-label','Ulubione ('+favorites.length+')')
  $('[data-go=favorites]').classList.toggle('has-items',favorites.length>0)
  const count=cart.reduce((sum,c)=>sum+c.qty,0)
  $('.counter').textContent=count
  $('[data-go=cart]').setAttribute('aria-label','Koszyk ('+count+')')
}
updateButtons()

// Keep category, scroll and selection when returning from a product.
const visit=Date.now()
const screens=[]
let depth=0
function remember(){
  if(!dialog.open)return
  route.added=false
  route.scroll=panel.scrollTop
  const active=document.activeElement
  route.focus=active.dataset.id||active.dataset.cat||active.dataset.answer
}
function view(type,params={},replace=false){
  if(dialog.open)remember()
  else depth=0
  if(!replace || !depth){
    depth++
    history.pushState({visit,depth},'')
    screens.length=depth
  }
  screens[depth]={type,...params}
  present(screens[depth])
}
function present(next,restore=false){
  route=next
  render()
  if(!dialog.open){
    $('#notice').classList.remove('visible')
    dialog.showModal()
    document.documentElement.classList.add('locked')
  }
  panel.scrollTop=route.scroll||0
  const last=restore&&route.focus!==undefined&&$$('[data-id],[data-cat],[data-answer]',panel)
    .find(el=>(el.dataset.id||el.dataset.cat||el.dataset.answer)===route.focus)
  const target=last||(route.type==='search'?$('#search'):$('#dialogTitle'))
  target.focus({preventScroll:true})
}
function dismiss(){
  if(!dialog.open)return
  dialog.close()
  document.documentElement.classList.remove('locked')
}
function closeShop(){
  dismiss()
  if(depth&&history.state?.visit===visit)history.go(-depth)
  depth=0
}
function back(){
  if(depth>1)history.back()
  else closeShop()
}
window.addEventListener('popstate',event=>{
  const next=event.state?.visit===visit?event.state.depth:0
  if(!next&&!depth)return
  remember()
  depth=next
  if(depth&&screens[depth])present(screens[depth],true)
  else dismiss()
})
dialog.addEventListener('cancel',e=>{e.preventDefault();closeShop()})
dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return
  const r=dialog.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeShop()
})
const categoryLabels=['Rakiety','Odzież','Torby','Akcesoria']
const categoryLinks=()=>categoryLabels.map((c,i)=>{
  const shot=['tempo-m','club','bag','string'][i]
  return `<button data-cat="${c}">${photo(shot,'','eager')}${c}${icon('arrow')}</button>`
}).join('')
const recommend=()=>`<button class="fit-link" data-go="quiz"><span class="display">Dobierz<br>rakietę</span><span class="circle">${icon('arrow')}</span></button>`
const empty=(iconName,title,text)=>`<div class="empty">${icon(iconName)}<h3>${title}</h3><p>${text}</p><button class="cta black" data-cat="Rakiety">Zobacz rakiety ${icon('arrow')}</button></div>`
const grid=items=>`<div class="grid ${items.length===1?'single':''}">${items.map(card).join('')}</div>`
const bySort={
  price:(a,b)=>a.price-b.price,high:(a,b)=>b.price-a.price,
  light:(a,b)=>a.weight-b.weight,heavy:(a,b)=>b.weight-a.weight
}
function catalogView(cat){
  const items=products.filter(p=>p.cat===cat||p.name.startsWith(cat))
  if(bySort[route.sort])items.sort(bySort[route.sort])
  const rackets=items[0].weight
  const tabs=categoryLabels.map(c=>`<button data-cat="${c}" ${cat===c?'aria-current="true"':''}>${c}</button>`).join('')
  $('#catalogNav').innerHTML=tabs
  $('#dialogTitle').innerHTML=`${cat} <span>(${items.length})</span>`
  if(items.length===1){
    route.id=items[0].id
    dialog.classList.add('solo')
    productView(items[0])
    return
  }
  panel.innerHTML=`
    <div class="list-tools">
      ${rackets?`<button data-go="quiz" class="text-link">${icon('racket')}Dobierz rakietę</button>`:''}
      <label class="sorting">${icon('sort-icon')}<select id="sort" aria-label="Sortowanie produktów">
        <option value="def">Polecane</option>
        ${rackets?'<option value="light">Najlżejsze</option><option value="heavy">Najcięższe</option>':''}
        <option value="price">Cena rosnąco</option><option value="high">Cena malejąco</option>
      </select>${icon('down')}</label>
    </div>
    ${grid(items)}`
  $('#sort').value=route.sort||'def'
}
function render(){
  const {type,cat,id}=route
  const titles={menu:'Menu',list:cat,favorites:'Ulubione',cart:'Koszyk',search:'Szukaj',product:lookup(id)?.cat,quiz:'Dobór rakiety',contact:'Kontakt'}
  $('#dialogTitle').textContent=titles[type]
  $('#catalogNav').textContent=''
  $('.back').hidden=depth<=1
  dialog.dataset.type=type
  dialog.classList.remove('solo')
  if(type==='menu'){
    panel.innerHTML=`<div class="mobile-links">${categoryLinks()}<a href="#feather" data-go="anchor">O marce ${icon('arrow')}</a><button data-go="contact">Kontakt ${icon('arrow')}</button></div>${recommend()}`
  }
  if(type==='list')catalogView(cat)
  if(type==='search'){
    panel.innerHTML=`<div class="searchbox">${icon('lupa')}<input type="search" enterkeyhint="search" id="search" placeholder="Szukaj produktu lub kategorii" autocomplete="off" aria-label="Szukaj produktów"></div>
      <div id="results"></div>`
    $('#search').value=route.query||''
    showResults()
  }
  if(type==='favorites'){
    panel.innerHTML=favorites.length?grid(favorites.map(lookup)):empty('heart','Tu trafią Twoje ulubione','Wybierz serce przy produkcie, żeby zapisać go na tym urządzeniu.')
  }
  if(type==='product')productView(lookup(id))
  if(type==='cart')cartView()
  if(type==='quiz')route.answer===undefined?quiz():result(route.answer)
  if(type==='contact'){
    panel.innerHTML=`<img class="contact-shot" src="${imagePath('court')}" alt="Kort do squasha">
    <h3>Feather Sports Poland</h3><p class="copytext">Porozmawiajmy o sprzęcie. Jesteśmy dostępni od poniedziałku do piątku w godzinach 9–18.</p>
    <div class="contact"><a href="mailto:feather.sports.poland@gmail.com">feather.sports.poland@gmail.com ${icon('diagonal')}</a>
    <a href="tel:+48455404224">+48 455 404 224 ${icon('diagonal')}</a></div>`
  }
}
function normalize(str){
  return str.toLowerCase().replaceAll('ł','l').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()
}
function showResults(){
  const q=normalize(route.query||'')
  const matches=products.filter(p=>{
    const terms=normalize(['Feather',p.name,p.cat,p.spec,p.material||'',p.weight?p.weight+' g '+p.weight+'g rakieta do squasha':p.cat==='Akcesoria'?'naciąg':p.cat==='Torby'?'torba':'koszulka'].join(' '))
    return q.split(/\s+/).every(word=>terms.includes(word))
  })
  $('#results').innerHTML=!q?`<h3>Popularne wyszukiwania</h3><div class="more">${['Ti Drop','Barracuda','Odzież'].map(c=>`<button data-cat="${c}">${c}${icon('diagonal')}</button>`).join('')}</div>${grid(products.slice(0,2))}`:
    matches.length?`<div role="status">Wyniki (${matches.length})</div>`+grid(matches):
    empty('lupa','Brak wyników','Spróbuj innej nazwy modelu lub kategorii.')
}
panel.addEventListener('input',e=>{
  if(e.target.id==='search'){route.query=e.target.value;showResults();panel.scrollTop=0}
})
panel.addEventListener('change',e=>{
  if(e.target.id==='sort'){route.sort=e.target.value;render();$('#sort').focus({preventScroll:true})}
})

function productView(p){
  const index=route.index||0
  panel.innerHTML=`
  <div class="gallery">
    <div class="pack ${!index&&p.weight?'racket':''}">${photo(p.images[index],p.name,'eager')}</div>
    ${favoriteButton(p)}
    ${p.images.length>1?`<div class="gallery-nav">
      <button data-go="earlier" class="circle prev" aria-label="Poprzednie zdjęcie">${icon('arrow')}</button>
      <span class="sr" aria-live="polite">${index+1} / ${p.images.length}</span>
      ${p.images.map((image,i)=>`<button class="thumb ${!i&&p.weight?'racket':''}" data-photo="${i}" aria-label="Zdjęcie ${i+1}" aria-current="${index===i}">${photo(image,'','eager')}</button>`).join('')}
      <button data-go="later" class="circle" aria-label="Następne zdjęcie">${icon('arrow')}</button>
    </div>`:''}
  </div>
  <div class="purchase">
    <div class="detail">
      <h3>Feather ${p.name}</h3>
      <p class="attributes">${p.weight?'Rakieta do squasha · ':''}${p.spec}</p>
      <div class="amount">${currency(p.price)}</div>
      ${p.sizes?`<fieldset><legend>Wybierz rozmiar</legend>${p.sizes.map(s=>`<button data-size="${s}" aria-pressed="${route.size===s}">${s}</button>`).join('')}<span role="alert"></span></fieldset>`:''}
      <p class="copytext">${p.info}</p>
      ${p.weight?`<dl><div><dt>Waga</dt><dd>${p.weight} g</dd></div><div><dt>Materiał</dt><dd>${p.material}</dd></div></dl>`:''}
    </div>
    <div class="buy"><button class="cta full primary" data-go="add">Dodaj do koszyka ${icon('bag')}</button></div>
  </div>`
  swipe($('.gallery'),d=>changePhoto(d))
}
function changePhoto(dir){
  const p=lookup(route.id)
  if(p.images.length===1)return
  const i=((route.index||0)+dir+p.images.length)%p.images.length
  route.index=i
  $('.gallery .pack').classList.toggle('racket',!!p.weight&&i===0)
  $('.gallery .pack').innerHTML=photo(p.images[i],p.name,'eager')
  $('.gallery-nav span').textContent=(i+1)+' / '+p.images.length
  $$('.thumb').forEach((el,n)=>el.setAttribute('aria-current',i===n))
}
function add(){
  const p=lookup(route.id)
  if(p.sizes&&!route.size){
    $('fieldset span').textContent='Wybierz rozmiar, aby dodać produkt do koszyka.'
    $('[data-size]').focus()
    return
  }
  const pos=cart.find(c=>c.id===p.id&&c.size===route.size)
  if(pos)pos.qty++
  else cart.push({id:p.id,size:route.size,qty:1})
  save('cart',cart)
  updateButtons()
  if(route.type==='product'&&screens[depth-1]?.type==='cart'){
    Object.assign(screens[depth-1],{added:true,focus:undefined,scroll:0})
    back()
  }else view('cart',{added:true},route.type==='product')
}
function cartView(){
  const count=cart.reduce((n,c)=>n+c.qty,0)
  $('#dialogTitle').innerHTML=`Koszyk <span>(${count})</span>`
  if(!cart.length){
    panel.innerHTML=empty('bag','Koszyk jest pusty','Wybierz sprzęt, z którym wejdziesz na kort.')
    return
  }
  const sum=cart.reduce((value,c)=>value+lookup(c.id).price*c.qty,0)
  panel.innerHTML=(route.added?`<div class="success" role="status">${icon('tick')} Dodano do koszyka</div>`:'')+cart.map(({id,size,qty},i)=>{
    const p=lookup(id)
    return `<div class="line">
      <button class="pack ${p.weight?'racket':''}" data-id="${id}" data-selected="${size||''}">${photo(p.images[0],p.name)}</button>
      <div><h4><button data-id="${id}" data-selected="${size||''}">Feather ${p.name}</button></h4>
        <p>${p.weight?p.weight+' g':p.spec}${size?' · '+size:''}</p>
        <div class="qty"><button data-change="-1" data-pos="${i}" aria-label="Zmniejsz ilość — ${p.name}">${icon('minus')}</button>${qty}<button data-change="1" data-pos="${i}" aria-label="Zwiększ ilość — ${p.name}">${icon('plus')}</button></div>
      </div>
      <div><strong>${currency(qty*p.price)}</strong><button class="remove" data-remove="${i}" aria-label="Usuń — ${p.name}">Usuń</button></div>
    </div>`
  }).join('')+`
  <div class="summary">
    <div class="total" aria-live="polite"><b>Razem</b><b>${currency(sum)}</b></div>
    <p class="hint">To koszyk demonstracyjny. W sklepie Feather wybierz produkty ponownie, aby złożyć zamówienie.</p>
    <a class="cta black full" href="https://feather-sports.pl/pl" target="_blank" rel="noopener">Otwórz sklep Feather ${icon('diagonal')}</a>
    <button class="keep" data-go="continue">Kontynuuj zakupy</button>
  </div>`
}
function quiz(){
  const questions=[
    ['Co liczy się w Twojej grze?', 'Szybkie reakcje', 'Siła uderzenia', 'Precyzja i czucie'],
    ['Jak grasz najczęściej?', 'Krótkim zamachem, blisko piłki', 'Pełnym zamachem z głębi kortu', 'Zmieniam tempo w trakcie wymiany']
  ]
  const step=route.choice===undefined?0:1
  const [text,...answers]=questions[step]
  panel.innerHTML=`
    <img class="quiz-img step-${step}" src="${imagePath(step?'pulse':'tempo')}" alt="">
    <div class="question">
      <div class="steps">Pytanie 0${step+1} / 02<span></span><span class="${step?'':'pending'}"></span></div>
      <h3>${text}</h3>
      <div class="answers">${answers.map((answer,i)=>`<button data-answer="${i}">${answer}${icon('arrow')}</button>`).join('')}</div>
    </div>`
}
function result(idx){
  const id=[[15,5,6],[2,1,20],[4,19,4]][route.choice][idx]
  const p=lookup(id)
  $('#dialogTitle').textContent='Twoja rakieta'
  panel.innerHTML=`<div class="pack racket">${photo(id,p.name,'eager')}</div>
    <div class="match">
      <h3>Feather ${p.name}</h3>
      <p class="attributes">${desc(p)}</p>
      <p class="copytext">${p.info}</p>
      <button class="cta black full" data-id="${p.id}">Zobacz model · ${currency(p.price)} ${icon('arrow')}</button>
      <button class="keep" data-go="restart">Zacznij od nowa</button>
    </div>`
}

const actions={
  prev:()=>showSlide(slide-1),next:()=>showSlide(slide+1),
  left:()=>moveRail(-1),right:()=>moveRail(1),
  earlier:()=>changePhoto(-1),later:()=>changePhoto(1),
  close:closeShop,back,add,
  anchor:()=>{
    window.addEventListener('popstate',()=>requestAnimationFrame(()=>$('#feather').scrollIntoView()),{once:true})
    closeShop()
  },
  continue:()=>['list','search','favorites'].includes(screens[depth-1]?.type)?back():closeShop(),
  rakiety:()=>toggleMenu(mega.hidden),
  restart:()=>history.go(-2)
}
document.addEventListener('click',e=>{
  const button=e.target.closest('button,a')
  if(button?.closest('#racketMenu'))$('[data-go=rakiety]').focus({preventScroll:true})
  if(button?.dataset.go!=='rakiety')toggleMenu(false)
  if(!button)return
  const {go,cat,slide,id,heart,answer,change,pos,remove,size}=button.dataset
  if(go){
    if(go==='anchor')e.preventDefault()
    if(go in actions)actions[go]()
    else view(go)
    if(go==='rakiety'&&!mega.hidden&&e.detail===0)$('button',mega).focus()
  }else if(slide!==undefined)showSlide(Number(slide))
  else if(button.dataset.photo!==undefined)changePhoto(+button.dataset.photo-(route.index||0))
  else if(id)view('product',{id,size:button.dataset.selected||undefined})
  else if(cat)view('list',{cat},dialog.open&&route.type==='list')
  else if(heart){
    const was=favorites.includes(+heart)
    favorites=was?favorites.filter(n=>n!==+heart):[+heart,...favorites]
    save('favorites',favorites)
    updateButtons()
    if(dialog.open&&route.type==='favorites'){
      const index=$$('[data-heart]',panel).indexOf(button)
      render()
      const hearts=$$('[data-heart]',panel)
      ;(hearts[index]||hearts.at(-1)||$('#dialogTitle')).focus({preventScroll:true})
    }
    else if(!dialog.open)notify(was?'Usunięto z ulubionych':'Dodano do ulubionych')
  }else if(size){
    route.size=size
    $$('[data-size]').forEach(b=>b.setAttribute('aria-pressed',b===button))
    $('fieldset span').textContent=''
  }else if(change||remove!==undefined){
    if(change)cart[pos].qty+=Number(change)
    if(remove!==undefined)cart.splice(+remove,1)
    cart=cart.filter(c=>c.qty>0)
    save('cart',cart)
    route.added=false
    updateButtons()
    cartView()
    const next=change?$('[data-pos="'+pos+'"][data-change="'+change+'"]'):$('[data-remove="'+remove+'"]')
    ;(next||$$('.remove').at(-1)||$('#dialogTitle')).focus({preventScroll:true})
  }else if(answer!==undefined){
    if(route.choice===undefined)view('quiz',{choice:+answer})
    else view('quiz',{choice:route.choice,answer:+answer})
  }
})