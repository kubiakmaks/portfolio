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
const rackets=products.filter(p=>p.weight)
const tones={2:'#ee5c1a',15:'#1b69d6',6:'#77a334',20:'#bc282f',1:'#107bb8',4:'#aa7440',19:'#bb8b21',5:'#167a8d'}
const suggestions={2:15,15:2,6:5,5:6,20:1,1:20,4:19,19:4}
// Supplemental details from Feather's product descriptions. Omit unspecified fields.
const racketDetails={
  2:{'Główka':'Kroplowa · 478 cm²','Balans':'Na główkę','Naciąg':'Fabryczny','Pokrowiec':'Pełny'},
  15:{'Główka':'Kroplowa · 478 cm²','Balans':'Na główkę','Naciąg':'Fabryczny'},
  6:{'Trzonek':'High FLEX Response','Rama':'Vibration-ZERO','Naciąg':'X-Flex'},
  5:{'Trzonek':'High FLEX Response','Rama':'Vibration-ZERO','Naciąg':'X-Flex'},
  1:{'Główka':'Klasyczna · 480 cm²','Balans':'Na główkę','Naciąg':'Fabryczny','Pokrowiec':'Pełny'},
  4:{'Główka':'476 cm²','Technologia':'Electro-Chrome','Naciąg':'Feather’s Trampoline'},
  19:{'Główka':'476 cm²','Balans':'Lekko na główkę','Naciąg':'Fabryczny','Pokrowiec':'Pełny'},
  20:{'Główka':'Standardowa','Balans':'Na rączkę','Naciąg':'Fabryczny','Pokrowiec':'Pełny'}
}
const swatches={7:'#1b1b1c',8:'#006440',9:'#ffd02a',11:'#141414',12:'#fff'}
const compareLink=(id='',text='Porównaj rakiety')=>`<button class="text-link compare-link" data-go="compare" data-first="${id}">${icon('compare')}${text}</button>`
function read(key){
  try{
    const list=JSON.parse(localStorage.getItem('feather-v2-'+key))
    if(!Array.isArray(list))return []
    if(key==='favorites'||key==='recent')return list.filter(id=>Number.isInteger(id)&&lookup(id))
    return list.filter(item=>{
      const product=lookup(item?.id)
      return product && Number.isInteger(item.qty) && item.qty>0 &&
        (product.sizes?product.sizes.includes(item.size):!item.size)
    })
  }catch{return []}
}
function save(key,value){
  try{localStorage.setItem('feather-v2-'+key, JSON.stringify(value))}catch{}
}
let favorites=read('favorites'),cart=read('cart'),recent=read('recent').slice(0,4)
const favoriteButton=p=>`<button class="heart" data-heart="${p.id}" aria-label="Ulubione — ${p.name}, ${p.spec}" aria-pressed="${favorites.includes(p.id)}">${icon('heart')}</button>`
const desc=p=>p.weight?p.weight+' g · '+p.spec:p.spec
const card=p=>`<div class="card" ${p.weight?`style="--tone:${tones[p.id]}"`:''}>
  <button class="card-main" data-id="${p.id}">
    <span class="card-image ${p.weight?'racket':''}">
      ${p.weight?`<span class="display weight-art" aria-hidden="true">${p.weight}</span>`:''}
      ${photo(p.images[0],'')}
      ${p.tag?`<span class="tag">${p.tag}</span>`:''}
    </span>
    <span class="card-info">
      <span class="card-name"><span class="sr">Feather </span>${p.name}</span>
      <span class="desc">${desc(p)}</span>
      ${p.sizes?`<span class="stock">${p.sizes.length>1?'Rozmiary':'Rozmiar'} ${p.sizes.join(', ')}</span>`:''}
      <span class="price">${currency(p.price)}</span>
    </span>
  </button>
  ${favoriteButton(p)}
  <button class="circle quick" ${p.sizes?`data-id="${p.id}"`:`data-quick="${p.id}"`} aria-label="${p.sizes?'Wybierz rozmiar':'Dodaj do koszyka'} — ${p.name}, ${p.spec}">${icon('plus')}</button>
</div>`
const rail=$('#featured')
rail.innerHTML=rackets.map(card).join('')


// Campaign and featured products
let slide=0
const hero=$('.hero')
const frames=$$('.frame',hero)
const segments=$$('[data-slide]',hero)
const header=$('header')
function headerStyle(){
  header.classList.toggle('solid',window.scrollY>20)
}
headerStyle()
window.addEventListener('scroll',headerStyle,{passive:true})
;[2,14,6].forEach((id,i)=>{
  const p=lookup(id)
  frames[i].insertAdjacentHTML('beforeend', `<button class="hotspot" data-id="${id}" aria-label="Zobacz ${p.name}, ${currency(p.price)}">
    ${!i?'<span class="locator" aria-hidden="true"></span>':''}
    <span class="feature"><span class="portrait ${p.weight?'racket':''}">${photo(p.images[0],'')}</span><span><strong>${p.name}</strong>${currency(p.price)}</span>
    <span class="shop-icon">${icon('diagonal')}</span></span></button>`)
})
function showSlide(index,automatic=false){
  if(index===slide)return
  const focused=frames[slide].contains(document.activeElement)
  hero.style.setProperty('--dir',index>slide?1:-1)
  slide=(index+frames.length)%frames.length
  frames.forEach((frame,i)=>{
    const active=slide===i
    frame.classList.toggle('current',active)
    frame.inert=!active
    frame.setAttribute('aria-hidden',!active)
    const segment=segments[i]
    segment.classList.toggle('active',active)
    segment.setAttribute('aria-current',active)
  })
  if(focused)$('.cta',frames[slide]).focus({preventScroll:true})
  if(!automatic)$('#announcement').textContent=segments[slide].getAttribute('aria-label')
  $('#current').textContent='0'+(slide+1)
  restartPlayback(!automatic)
}

function setupPlayback(){
  const interval=9000,manualPause=15000
  const toggle=$('.autoplay',hero)
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let paused=reduced.matches,visible=false,keyboard=false
  let progress,hold
  const pointers=new Set()

  function sync(){
    // A visible mobile page can lack focus until the first tap.
    const blocked=paused||hold||!visible||document.hidden||dialog.open||!mega.hidden||
      keyboard||pointers.size
    if(blocked)progress.pause()
    else if(progress.playState==='finished')showSlide(slide+1,true)
    else progress.play()
  }
  // The fill is also the clock, so resuming never loses the elapsed time.
  function restart(manual){
    progress?.cancel()
    clearTimeout(hold)
    hold=manual?setTimeout(()=>{hold=null;sync()},manualPause):null
    progress=$('span',segments[slide]).animate(
      [{transform:'scaleX(0)'},{transform:'scaleX(1)'}],
      {duration:interval,fill:'both'}
    )
    progress.onfinish=sync
    sync()
  }
  function setPaused(value){
    paused=value
    toggle.classList.toggle('paused',paused)
    toggle.title=paused?'Uruchom automatyczną zmianę slajdów':'Wstrzymaj automatyczną zmianę slajdów'
    toggle.setAttribute('aria-label',toggle.title)
    sync()
  }
  toggle.addEventListener('click',()=>{
    if(paused){
      clearTimeout(hold)
      hold=null
      keyboard=false
    }
    setPaused(!paused)
  })
  reduced.addEventListener('change',()=>{if(reduced.matches)setPaused(true)})
  hero.addEventListener('pointerdown',e=>{pointers.add(e.pointerId);sync()})
  function release(e){
    if(pointers.delete(e.pointerId))sync()
  }
  window.addEventListener('pointerup',release,true)
  window.addEventListener('pointercancel',release,true)
  hero.addEventListener('focusin',e=>{keyboard=e.target.matches(':focus-visible');sync()})
  hero.addEventListener('keydown',()=>{keyboard=true;sync()})
  hero.addEventListener('focusout',()=>{keyboard=false;sync()})
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)pointers.clear()
    sync()
  })
  window.addEventListener('blur',()=>{pointers.clear();sync()})
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting&&entry.intersectionRatio>=.1
    sync()
  },{threshold:.1}).observe(hero)
  const overlay=new MutationObserver(sync)
  overlay.observe(dialog,{attributeFilter:['open']})
  overlay.observe(mega,{attributeFilter:['hidden']})
  restart(false)
  setPaused(paused)
  return restart
}
function swipe(el,move,enabled=()=>true){
  let x=null,y
  el.addEventListener('touchstart',e=>{
    if(!enabled()||e.touches.length!==1){x=null;return}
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
swipe(hero,d=>showSlide(slide+d))
const motion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'
function mouseDrag(element,track,finish){
  let start,dragging=false,blockClick=false
  element.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='mouse'||e.button!==0)return
    blockClick=false
    start={x:e.clientX,offset:element.scrollLeft}
  })
  element.addEventListener('pointermove',e=>{
    if(!start||e.buttons!==1)return
    const dx=start.x-e.clientX
    if(!dragging&&Math.abs(dx)<7)return
    if(!dragging){
      element.setPointerCapture(e.pointerId)
      element.classList.add('dragging')
      dragging=true
    }
    track(dx,start.offset)
  })
  function release(e){
    if(!start)return
    if(dragging){
      element.classList.remove('dragging')
      blockClick=true
      if(e.type==='pointerup')finish(start.x-e.clientX,start.offset)
      dragging=false
    }
    start=null
  }
  element.addEventListener('pointerleave',e=>{if(!dragging)start=null})
  element.addEventListener('pointerup',release)
  element.addEventListener('pointercancel',release)
  element.addEventListener('click',e=>{
    if(blockClick&&e.detail){e.preventDefault();e.stopPropagation();blockClick=false}
  },true)
}
mouseDrag(hero,()=>{},dx=>{if(Math.abs(dx)>50)showSlide(slide+Math.sign(dx))})
const railStep=()=>$('.card',rail).getBoundingClientRect().width+parseFloat(getComputedStyle(rail).columnGap)
mouseDrag(rail,(dx,offset)=>{rail.scrollLeft=offset+dx},(dx,offset)=>{
  const step=railStep()
  const n=Math.abs(dx)<38?0:Math.sign(dx)*Math.max(1,Math.round(Math.abs(dx)/step))
  rail.scrollTo({left:offset+n*step,behavior:motion()})
})
function moveRail(dir){
  const step=railStep()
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
    if(e.target.matches('input,select'))return
    if($('.is-zoomed')){
      if(e.key==='Escape'){e.preventDefault();toggleZoom()}
      if(e.key.startsWith('Arrow')){e.preventDefault();panKey(e.key)}
      return
    }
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
const restartPlayback=setupPlayback()
let route,noticeTimer
function notify(msg){
  const notice=$(dialog.open?'#feedback':'#notice')
  notice.textContent=msg
  notice.classList.add('visible')
  clearTimeout(noticeTimer)
  noticeTimer=setTimeout(()=>notice.classList.remove('visible'),1900)
}
function updateButtons(){
  $$('[data-heart]').forEach(el=>el.setAttribute('aria-pressed',favorites.includes(+el.dataset.heart)))
  $$('[data-go=favorites]').forEach(button=>{
    button.setAttribute('aria-label','Ulubione ('+favorites.length+')')
    button.classList.toggle('has-items',favorites.length>0)
  })
  const count=cart.reduce((sum,c)=>sum+c.qty,0)
  $$('[data-go=cart]').forEach(button=>{
    $('.counter',button).textContent=count
    button.setAttribute('aria-label','Koszyk ('+count+')')
  })
}
updateButtons()

// Keep category, scroll and selection when returning from a product.
const visit=Date.now()
const screens=[]
let depth=0
const slug=text=>normalize(text).replace(/[^a-z0-9]+/g,'-')
function routeHash(r){
  if(r.type==='product')return '#produkt/'+r.id+'-'+slug(lookup(r.id).name)
  if(r.type==='compare')return '#porownaj/'+r.pair.join('/')
  if(r.type==='list')return '#sklep/'+slug(r.cat)
  return '#'+({menu:'menu',favorites:'ulubione',cart:'koszyk',search:'szukaj',quiz:'dobierz',contact:'kontakt'})[r.type]
}
function remember(){
  if(!dialog.open)return
  route.added=null
  route.removed=null
  route.scroll=panel.scrollTop
  const active=document.activeElement
  route.focus=['id','cat','answer','go','quick'].map(key=>active.hasAttribute('data-'+key)?`[data-${key}="${active.dataset[key]}"]`:null).find(Boolean)
}
function view(type,params={},replace=false){
  if(dialog.open)remember()
  else depth=0
  const next={type,...params}
  if(!replace || !depth){
    depth++
    history.pushState({visit,depth},'',routeHash(next))
    screens.length=depth
  }else history.replaceState({visit,depth},'',routeHash(next))
  screens[depth]=next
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
  const last=restore&&route.focus&&$(route.focus,panel)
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
  if(route.inline)view('quiz',{},true)
  else if(depth>1)history.back()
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
  const shot=['drive-m','club','bag','string'][i]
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
  const tabs=categoryLabels.map(c=>`<button data-cat="${c}" ${items[0].cat===c?'aria-current="true"':''}>${c}</button>`).join('')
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
      ${rackets?`<button data-go="quiz" class="text-link">${icon('racket')}Dobierz<span> rakietę</span></button>${compareLink(items[0].id,'Porównaj<span> rakiety</span>')}`:''}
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
  const titles={menu:'Menu',list:cat,favorites:'Ulubione',cart:'Koszyk',search:'Szukaj',product:lookup(id)?.cat,quiz:'Dobór rakiety',compare:'Porównaj rakiety',contact:'Kontakt'}
  $('#feedback').classList.remove('visible')
  $('#dialogTitle').textContent=titles[type]
  $('#catalogNav').textContent=''
  $('.back').hidden=depth<=1&&!route.inline
  dialog.dataset.type=type
  dialog.classList.remove('solo')
  if(type==='menu'){
    panel.innerHTML=`<div class="mobile-links">${categoryLinks()}<button data-go="compare">Porównaj rakiety ${icon('compare')}</button><a href="#feather" data-go="anchor">O marce ${icon('arrow')}</a><button data-go="contact">Kontakt ${icon('arrow')}</button></div>${recommend()}`
  }
  if(type==='list')catalogView(cat)
  if(type==='compare')comparisonView()
  if(type==='search'){
    panel.innerHTML=`<div class="searchbox">${icon('lupa')}<input type="search" enterkeyhint="search" id="search" placeholder="Szukaj produktu lub kategorii" autocomplete="off" aria-label="Szukaj produktów"></div>
      <div id="results"></div>`
    $('#search').value=route.query||''
    showResults()
  }
  if(type==='favorites'){
    const first=favorites.find(id=>lookup(id).weight)
    panel.innerHTML=favorites.length?(first?compareLink(first):'')+grid(favorites.map(lookup)):empty('heart','Tu trafią Twoje ulubione','Wybierz serce przy produkcie, żeby zapisać go na tym urządzeniu.')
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
  const q=normalize(route.query||'').replace(/(\d),(\d)/g,'$1.$2')
  const aliases={2:'pomarańczowa',15:'niebieska granatowa',6:'zielona',20:'czerwona morska',1:'niebieska żółta',4:'biała',19:'zielona srebrna',5:'biała',14:'biała pomarańczowa damska',11:'męskie czarny',12:'męskie biały',13:'czerwony biały'}
  const matches=products.filter(p=>{
    const terms=normalize(['Feather',p.name,p.cat,p.spec,aliases[p.id],p.material,p.name.replaceAll(' ',''),p.weight?p.weight+' g '+p.weight+'g rakieta do squasha':p.cat==='Akcesoria'?'naciąg naciągi struny':p.cat==='Torby'?'torba plecak':'koszulka koszulki rozmiar'].join(' ')).replaceAll(',','.')
    return q.split(/\s+/).every(word=>/^(s|m|l|xl|xxl)$/.test(word)&&!q.match(/\d\s*m\b/)?p.sizes?.includes(word.toUpperCase()):terms.includes(word))
  })
  $('#results').innerHTML=!q?`<h3>Szybki wybór</h3><div class="more">${['Ti Drop','Barracuda','Odzież'].map(c=>`<button data-cat="${c}">${c}${icon('diagonal')}</button>`).join('')}</div>${recent.length?`<div class="seen"><h3>Ostatnio oglądane</h3><button data-go="clearRecent">Wyczyść</button></div>${grid(recent.map(lookup))}`:grid(products.slice(0,2))}`:
    matches.length?`<div role="status">Wyniki (${matches.length})</div>`+grid(matches):
    empty('lupa','Brak wyników','Spróbuj innej nazwy modelu lub kategorii.')
}
panel.addEventListener('input',e=>{
  if(e.target.id==='search'){route.query=e.target.value;showResults();panel.scrollTop=0}
})
panel.addEventListener('change',e=>{
  if(e.target.id==='sort'){route.sort=e.target.value;render();$('#sort').focus({preventScroll:true})}
  if(e.target.matches('[data-resize]')){
    const index=+e.target.dataset.resize
    const item=cart[index]
    item.size=e.target.value
    const same=cart.find(c=>c!==item&&c.id===item.id&&c.size===item.size)
    if(same){same.qty+=item.qty;cart.splice(index,1)}
    refreshCart()
    $('[data-resize="'+cart.indexOf(same||item)+'"]').focus({preventScroll:true})
    notify(same?'Połączono produkty w tym samym rozmiarze':'Rozmiar zmieniony')
  }
})

function variants(p){
  if(!swatches[p.id])return ''
  return `<div class="swatches" role="group" aria-label="Warianty produktu">${products.filter(other=>other.name===p.name).map(other=>
    `<button style="--swatch:${swatches[other.id]}" data-variant="${other.id}" aria-pressed="${p.id===other.id}" title="${other.spec}" aria-label="${other.spec}, ${currency(other.price)}"></button>`
  ).join('')}</div>`
}
function specification(p){
  return `<dl><div><dt>Waga</dt><dd>${p.weight} g</dd></div><div><dt>Materiał</dt><dd>${p.material}</dd></div></dl>
    <div class="detail-tools">
      <button class="text-link" aria-expanded="${!!route.technical}" data-go="details" aria-controls="specification">Specyfikacja ${icon('down')}</button>
      ${compareLink(p.id,'Porównaj')}
    </div>
    <dl id="specification" ${route.technical?'':'hidden'}>${Object.entries(racketDetails[p.id]).map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>`
}
function productView(p){
  if(recent[0]!==p.id){
    recent=[p.id,...recent.filter(id=>id!==p.id)].slice(0,4)
    save('recent',recent)
  }
  const index=route.index||0
  panel.innerHTML=`
  <div class="gallery">
    <button class="pack ${!index&&p.weight?'racket':''}" aria-label="Powiększ zdjęcie" aria-pressed="false"><span class="zoom-plane">${photo(p.images[index],p.name,'eager')}</span></button>
    <button data-go="zoom" aria-label="Powiększ zdjęcie" class="magnify circle">${icon('zoom')}</button>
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
      <small class="product-label">Feather <span>/</span> ${p.weight?'Rakieta do squasha':p.cat}</small>
      <h3 class="display">${p.name}</h3>
      <p class="attributes">${p.spec}</p>
      <div class="price-row"><div class="amount">${currency(p.price)}</div>${variants(p)}</div>
      ${p.sizes?`<fieldset><legend>Wybierz rozmiar</legend>${p.sizes.map(s=>`<button data-size="${s}" aria-pressed="${route.size===s}">${s}</button>`).join('')}<span role="alert"></span></fieldset>`:''}
      <p class="copytext">${p.info}</p>
      ${p.weight?specification(p):''}
    </div>
    <div class="buy"><button class="cta full primary" data-go="add">Dodaj do koszyka ${icon('bag')}</button></div>
  </div>`
  const gallery=$('.gallery')
  gallery.style.setProperty('--tone',tones[p.id]||'#b7b7b7')
  swipe(gallery,d=>changePhoto(d),()=>!gallery.classList.contains('is-zoomed'))
  setupZoom(gallery)
}
function changePhoto(dir){
  const p=lookup(route.id)
  if(p.images.length===1)return
  if($('.is-zoomed'))toggleZoom()
  const i=((route.index||0)+dir+p.images.length)%p.images.length
  route.index=i
  $('.gallery .pack').classList.toggle('racket',!!p.weight&&i===0)
  $('.zoom-plane').innerHTML=photo(p.images[i],p.name,'eager')
  if(motion()==='smooth'&&dir)$('.gallery .pack img').animate([{opacity:0,translate:(dir>0?14:-14)+'px 0'},{}],{duration:270,easing:'ease-out'})
  $('.gallery-nav span').textContent=(i+1)+' / '+p.images.length
  $$('.thumb').forEach((el,n)=>el.setAttribute('aria-current',i===n))
}
function add(quick){
  const p=lookup(quick||route.id)
  const size=quick?undefined:route.size
  if(p.sizes&&!size){
    $('fieldset span').textContent='Wybierz rozmiar, aby dodać produkt do koszyka.'
    $('[data-size]').focus()
    return
  }
  const pos=cart.find(c=>c.id===p.id&&c.size===size)
  if(pos)pos.qty++
  else cart.push({id:p.id,size,qty:1})
  save('cart',cart)
  updateButtons()
  if(!quick&&route.type==='product'&&screens[depth-1]?.type==='cart'){
    Object.assign(screens[depth-1],{added:p.id,focus:undefined,scroll:0})
    back()
  }else view('cart',{added:p.id},dialog.open&&(route.type==='cart'||(!quick&&route.type==='product')))
}
function cartView(){
  const count=cart.reduce((n,c)=>n+c.qty,0)
  $('#dialogTitle').innerHTML=`Koszyk <span>(${count})</span>`
  const undo=route.removed?`<div class="undo" role="status">Usunięto ${lookup(route.removed.item.id).name}<button data-go="undo">Cofnij</button></div>`:''
  if(!cart.length){
    panel.innerHTML=undo+empty('bag','Koszyk jest pusty','Wybierz sprzęt, z którym wejdziesz na kort.')
    return
  }
  const sum=cart.reduce((value,c)=>value+lookup(c.id).price*c.qty,0)
  const suggestion=(cart.some(c=>lookup(c.id).weight)?[16,13]:[2,16]).find(id=>!cart.some(item=>item.id===id))
  const extra=lookup(suggestion)
  const added=lookup(route.added)
  panel.innerHTML=undo+(added?`<div class="success" role="status">${icon('tick')} Dodano do koszyka · ${added.name}</div>`:'')+cart.map(({id,size,qty},i)=>{
    const p=lookup(id)
    return `<div class="line">
      <button class="pack ${p.weight?'racket':''}" data-id="${id}" data-selected="${size||''}">${photo(p.images[0],p.name)}</button>
      <div><h4><button data-id="${id}" data-selected="${size||''}">Feather ${p.name}</button></h4>
        <p>${p.weight?p.weight+' g':p.spec}
        ${size?`<br>Rozmiar ${p.sizes.length>1?`<label class="resize">${size} ${icon('down')}<select data-resize="${i}" aria-label="Zmień rozmiar — ${p.name}">${p.sizes.map(s=>`<option ${s===size?'selected':''}>${s}</option>`).join('')}</select></label>`:size}`:''}</p>
        <div class="qty"><button data-change="-1" data-pos="${i}" aria-label="Zmniejsz ilość — ${p.name}">${icon('minus')}</button>${qty}<button data-change="1" data-pos="${i}" aria-label="Zwiększ ilość — ${p.name}">${icon('plus')}</button></div>
      </div>
      <div><strong>${currency(qty*p.price)}</strong><button class="remove" data-remove="${i}" aria-label="Usuń — ${p.name}">Usuń</button></div>
    </div>`
  }).join('')+`
  ${extra&&cart.length<3?`<div class="addon">
    <h3>Do kompletu</h3>
    <div><button data-id="${extra.id}"><span class="pack ${extra.weight?'racket':''}">${photo(extra.images[0],'')}</span><span>${extra.name}<br>${currency(extra.price)}</span></button>
    <button class="circle" data-quick="${extra.id}" aria-label="Dodaj do koszyka — ${extra.name}">${icon('plus')}</button></div></div>`:''}
  <div class="summary">
    <div class="total" aria-live="polite"><b>Razem</b><b>${currency(sum)}</b></div>
    <p class="hint">To wersja demo. W sklepie Feather wybierz produkty ponownie, aby złożyć zamówienie.</p>
    <textarea class="cart-text" readonly hidden aria-label="Lista do skopiowania"></textarea>
    <a class="cta black full" href="https://feather-sports.pl/pl" target="_blank" rel="noopener">Otwórz sklep Feather ${icon('diagonal')}</a>
    <div class="cart-options"><button class="keep" data-go="continue">Kontynuuj zakupy</button>
    <button data-go="copy" class="text-link">${icon('copy')}Kopiuj listę</button></div>
  </div>`
}
function refreshCart(){
  save('cart',cart)
  route.added=false
  route.removed=null
  updateButtons()
  cartView()
}
async function copyList(){
  const list=cart.map(({id,size,qty})=>{
    const p=lookup(id)
    return `${qty} × Feather ${p.name} (${desc(p)}${size?', rozmiar '+size:''}) — ${currency(p.price*qty)}`
  }).join('\n')+'\nRazem: '+$('.total b:last-child').textContent
  const field=$('.cart-text')
  try{await navigator.clipboard.writeText(list);notify('Skopiowano listę zakupów')}
  catch{
    if(!field.isConnected)return
    field.value=list
    field.hidden=false
    field.select()
    if(document.execCommand('copy')){field.hidden=true;notify('Skopiowano listę zakupów')}
  }
}
const questions=[
    ['Co liczy się w Twojej grze?', 'Szybkie reakcje', 'Siła uderzenia', 'Precyzja i czucie'],
    ['Jak grasz najczęściej?', 'Krótkim zamachem, blisko piłki', 'Pełnym zamachem z głębi kortu', 'Zmieniam tempo w trakcie wymiany']
  ]
const answerIcons=['fast','power','aim']
const answersHTML=(step,inline=false)=>questions[step].slice(1).map((text,i)=>
  `<button data-${inline?'pick':'answer'}="${i}">${step?'':icon(answerIcons[i])}<span>${text}</span>${icon('arrow')}</button>`).join('')
$('#startFit').innerHTML=`<p>${questions[0][0]}</p><div class="answers">${answersHTML(0,true)}</div>`
function quiz(){
  const step=route.choice===undefined?0:1
  const [text]=questions[step]
  panel.innerHTML=`
    <img class="quiz-img step-${step}" src="${imagePath(step?'pulse':'drive')}" alt="">
    <div class="question">
      <div class="steps">Pytanie 0${step+1} / 02<span></span><span class="${step?'':'pending'}"></span></div>
      <h3>${text}</h3>
      <div class="answers">${answersHTML(step)}</div>
    </div>`
}
function result(idx){
  const id=[[15,5,6],[2,1,20],[4,19,4]][route.choice][idx]
  const p=lookup(id)
  $('#dialogTitle').textContent='Twoja rakieta'
  const reasons=[
    ['Lekka rama ułatwi Ci szybkie przejście do woleja po krótkim zamachu.','Elastyczny trzonek oddaje energię długiego zamachu. Przy kontrze wykorzystasz sprężystość naciągu X-Flex.','Przy zmianach tempa elastyczny trzonek pomaga przyspieszyć piłkę w półkorcie.'],
    ['Przy krótkim zamachu kroplowa główka i tytanowe wzmocnienie pomagają nadać piłce prędkość.','To najcięższy model w kolekcji. Solidna rama i główka 480 cm² pozwolą wykorzystać siłę pełnego zamachu.','Stabilna rama pomaga utrzymać kierunek mocnego drive’u i zachować kontrolę przy przejściu do skrótu.'],
    ['Smukły trzonek ułatwi prowadzenie rakiety blisko ściany, gdy masz mało miejsca na zamach.','Sztywna konstrukcja i kompaktowa główka pomogą utrzymać kontrolę nad piłką przy długim zamachu.','Sprężysty naciąg i smukły trzonek pomagają wyczuć piłkę przy zmianach rytmu i precyzyjnie zagrać wzdłuż ściany.']
  ]
  panel.innerHTML=`<div class="pack racket matched" style="--tone:${tones[id]}"><span class="display" aria-hidden="true">${p.weight}</span>${photo(id,p.name,'eager')}${favoriteButton(p)}</div>
    <div class="match">
      <small class="product-label">Feather <span>/</span> ${questions[0][route.choice+1]}</small>
      <h3 class="display">${p.name}</h3>
      <p class="attributes">${desc(p)}</p>
      <p class="copytext">${reasons[route.choice][idx]}</p>
      <button class="cta black full" data-id="${p.id}">Zobacz model · ${currency(p.price)} ${icon('arrow')}</button>
      <div class="match-actions">${compareLink(id,'Porównaj')}<button class="keep" data-go="restart">Zacznij od nowa</button></div>
    </div>`
}

const actions={
  details:()=>{
    route.technical=!route.technical
    $('[data-go=details]').setAttribute('aria-expanded',route.technical)
    const table=$('#specification')
    table.hidden=!route.technical
    if(route.technical)requestAnimationFrame(()=>{
      if(table.getBoundingClientRect().bottom>$('.buy').getBoundingClientRect().top||table.getBoundingClientRect().bottom>panel.getBoundingClientRect().bottom-86)
        panel.scrollTo({top:panel.scrollHeight,behavior:motion()})
    })
  },
  clearRecent:()=>{recent=[];save('recent',recent);showResults();$('#search').focus()},
  copy:copyList,
  undo:()=>{
    const {item,index}=route.removed
    cart.splice(index,0,item)
    refreshCart()
    $('[data-remove="'+index+'"]').focus({preventScroll:true})
  },
  zoom:()=>toggleZoom(),
  prev:()=>showSlide(slide-1),next:()=>showSlide(slide+1),
  left:()=>moveRail(-1),right:()=>moveRail(1),
  earlier:()=>changePhoto(-1),later:()=>changePhoto(1),
  close:closeShop,back,add,
  anchor:()=>{
    window.addEventListener('popstate',()=>requestAnimationFrame(()=>$('#feather').scrollIntoView()),{once:true})
    closeShop()
  },
  continue:()=>['list','search','favorites','compare','quiz'].includes(screens[depth-1]?.type)?back():closeShop(),
  rakiety:()=>toggleMenu(mega.hidden),
  restart:()=>{
    const inline=screens[depth-1].inline
    if(inline)screens[depth-1]={type:'quiz'}
    history.go(inline?-1:-2)
  }
}
document.addEventListener('click',e=>{
  const button=e.target.closest('button,a')
  if(button?.closest('#racketMenu'))$('[data-go=rakiety]').focus({preventScroll:true})
  if(button?.dataset.go!=='rakiety')toggleMenu(false)
  if(!button)return
  const {go,cat,slide,id,heart,answer,change,pos,remove,size}=button.dataset
  if(go){
    if(go==='anchor')e.preventDefault()
    if(go==='compare')openPair(+button.dataset.first)
    else if(go in actions)actions[go]()
    else view(go)
    if(go==='rakiety'&&!mega.hidden&&e.detail===0)$('button',mega).focus()
  }else if(button.dataset.pick!==undefined)view('quiz',{choice:+button.dataset.pick,inline:true})
  else if(slide!==undefined)showSlide(Number(slide))
  else if(button.dataset.photo!==undefined)changePhoto(+button.dataset.photo-(route.index||0))
  else if(button.dataset.variant){
    if(+button.dataset.variant===+route.id)return
    view('product',{id:+button.dataset.variant},true)
    $('[data-variant="'+route.id+'"]').focus({preventScroll:true})
  }
  else if(button.dataset.quick)add(button.dataset.quick)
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
    else notify(was?'Usunięto z ulubionych':'Dodano do ulubionych')
  }else if(size){
    route.size=size
    $$('[data-size]').forEach(b=>b.setAttribute('aria-pressed',b===button))
    $('fieldset span').textContent=''
  }else if(change||remove!==undefined){
    const index=+(pos??remove)
    const item=cart[index]
    if(remove!==undefined||(+change===-1&&item.qty===1)){
      route.removed={item,index}
      cart.splice(index,1)
    }else{
      route.removed=null
      item.qty+=Number(change)
    }
    save('cart',cart)
    route.added=false
    updateButtons()
    cartView()
    const next=route.removed?$('[data-go=undo]'):$('[data-pos="'+pos+'"][data-change="'+change+'"]')
    ;(next||$$('.remove').at(-1)||$('#dialogTitle')).focus({preventScroll:true})
  }else if(answer!==undefined){
    if(route.choice===undefined)view('quiz',{choice:+answer})
    else view('quiz',{choice:route.choice,answer:+answer})
  }
})

// Two independent selectors keep the comparison readable on narrow screens.
let lastPair
const courtNotes={
  2:'Atakujesz z głębi kortu. Tytanowe wzmocnienie pomaga nadać piłce prędkość.',
  15:'Grasz wolejem. Lekką ramę szybko ustawisz do krótkiego zamachu przy ścianie.',
  6:'Kontrujesz w półkorcie. Elastyczny trzonek ułatwia przyspieszenie piłki.',
  5:'Atakujesz z pełnego zamachu. Elastyczny trzonek i naciąg X-Flex oddają energię uderzenia.',
  20:'Zmieniasz rytm. Stabilna rama pomaga przejść od mocnego drive’u do skrótu.',
  1:'Grasz długim zamachem. Główka 480 cm² i solidna rama sprzyjają mocnym uderzeniom.',
  4:'Prowadzisz piłkę przy ścianie. Smukły trzonek i sprężysty naciąg ułatwiają kontrolę.',
  19:'Szybko wymieniasz piłki. Sztywna rama i kompaktowa główka pomagają utrzymać kierunek.'
}
function openPair(id){
  const first=id||lastPair?.[0]||2
  const saved=favorites.filter(n=>lookup(n).weight&&n!==first)
  const other=lastPair?.find(n=>n!==first)
  const second=dialog.open&&route.type==='favorites'?saved[0]:other
  view('compare',{pair:[first,second||suggestions[first]]})
}
function comparisonView(){
  lastPair=route.pair.slice()
  const pair=lastPair.map(lookup)
  const [a,b]=pair
  const light=a.weight<b.weight?a:b
  const delta=Math.abs(a.weight-b.weight)
  const prices=Math.abs(a.price-b.price)
  const weightText=delta?`<b>${light.name}</b> jest lżejsza o <b>${delta} g</b>.`:`Obie rakiety ważą <b>${a.weight} g</b>.`
  const cheaper=a.price<b.price?a:b
  const priceText=prices?`<b>${cheaper.name}</b> kosztuje o <b>${prices} zł</b> mniej.`:'Obie kosztują tyle samo.'
  const difference=delta&&prices&&light===cheaper?`<b>${light.name}</b> jest lżejsza o <b>${delta} g</b> i tańsza o <b>${prices} zł</b>.`:weightText+' '+priceText
  panel.innerHTML=`
    <div class="duel">${pair.map((p,i)=>`<section class="choice" style="--tone:${tones[p.id]}">
      <div class="model-art">
        <button data-id="${p.id}" aria-label="Zobacz ${p.name}">
          <span class="display" aria-hidden="true">${p.weight}</span>
          ${photo(p.id,'','eager')}
        </button>
        ${favoriteButton(p)}
      </div>
      <label class="picker">${p.name}${icon('down')}
        <select data-choose="${i}" aria-label="Zmień ${i?'drugą':'pierwszą'} rakietę">
          ${rackets.map(m=>`<option value="${m.id}" ${p.id===m.id?'selected':''} ${pair[1-i].id===m.id?'disabled':''}>${m.name} · ${m.weight} g</option>`).join('')}
        </select>
      </label>
      <div class="duel-price">${currency(p.price)}</div>
      <div><small>Styl gry</small>${p.spec}</div>
      <div><small>Waga</small>${p.weight} g</div>
      <div><small>Materiał</small>${p.material}</div>
      <p>${courtNotes[p.id]}</p>
      <button class="cta black" data-id="${p.id}">Zobacz model ${icon('arrow')}</button>
    </section>`).join('')}
    <div class="verdict" aria-live="polite">${difference}</div></div>`
}
panel.addEventListener('change',e=>{
  const side=e.target.dataset.choose
  if(side===undefined)return
  route.pair[side]=+e.target.value
  history.replaceState({visit,depth},'',routeHash(route))
  comparisonView()
  $('[data-choose="'+side+'"]').focus({preventScroll:true})
  const img=$$('.model-art img')[side]
  if(motion()==='smooth')img.animate([{translate:'-14% 12%',opacity:.2},{translate:'0 0',opacity:1}],{duration:420,easing:'cubic-bezier(.16,.78,.26,1)'})
})

// The entire photograph can be inspected with a pointer, touch or arrow keys.
function panTo(el,x,y){
  const clamp=n=>Math.min(1,Math.max(0,n))
  el.x=clamp(x)
  el.y=clamp(y)
  $('.zoom-plane',el).style.transformOrigin=el.x*100+'% '+el.y*100+'%'
}
function panKey(key){
  const el=$('.gallery .pack')
  const [dx,dy]={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[key]
  panTo(el,el.x+dx*.08,el.y+dy*.08)
}
function toggleZoom(x=.5,y=.43){
  const el=$('.gallery .pack')
  const on=$('.gallery').classList.toggle('is-zoomed')
  const btn=$('.magnify')
  const label=on?'Pomniejsz zdjęcie':'Powiększ zdjęcie'
  el.setAttribute('aria-pressed',on)
  el.setAttribute('aria-label',label)
  btn.setAttribute('aria-label',label)
  btn.innerHTML=icon(on?'unzoom':'zoom')
  if(on)panTo(el,x,y)
}
function setupZoom(gallery){
  const el=$('.pack',gallery)
  let drag,moved
  const enlarged=()=>gallery.classList.contains('is-zoomed')
  el.addEventListener('pointerdown',e=>{
    moved=false
    if(!enlarged()||!e.isPrimary)return
    drag={x:e.clientX,y:e.clientY,u:el.x,v:el.y}
    el.setPointerCapture(e.pointerId)
  })
  el.addEventListener('pointermove',e=>{
    if(!enlarged()||!e.isPrimary)return
    const box=el.getBoundingClientRect()
    if(e.pointerType==='mouse')panTo(el,(e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height)
    else if(drag){
      const dx=drag.x-e.clientX,dy=drag.y-e.clientY
      if(Math.hypot(dx,dy)>4)moved=true
      panTo(el,drag.u+dx/(box.width*1.35),drag.v+dy/(box.height*1.35))
    }
  })
  el.addEventListener('lostpointercapture',()=>{drag=null})
  el.addEventListener('click',e=>{
    if(e.detail&&moved)return
    const box=el.getBoundingClientRect()
    if(e.detail)toggleZoom((e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height)
    else toggleZoom()
  })
}

// Reopen a bookmarked model, category or comparison even from the portable export.
function openBookmark(){
  const url=location.hash
  const p=products.find(item=>routeHash({type:'product',id:item.id})===url)
  const cat=[...categoryLabels,'Ti Drop','Heavy Hitter','Cyclone','Barracuda'].find(cat=>routeHash({type:'list',cat})===url)
  const pair=url.match(/^#porownaj\/(\d+)\/(\d+)$/)?.slice(1).map(Number)
  const simple=['favorites','search','cart','contact','menu','quiz'].find(type=>routeHash({type})===url)
  let target
  if(p)target=['product',{id:p.id}]
  else if(cat)target=['list',{cat}]
  else if(pair&&pair[0]!==pair[1]&&pair.every(id=>lookup(id)?.weight))target=['compare',{pair}]
  else if(simple)target=[simple]
  if(target){
    history.replaceState(null,'',location.href.split('#')[0])
    view(...target)
  }
}
openBookmark()
