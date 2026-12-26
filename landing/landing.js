const $ = s => document.querySelector(s)
const all = s => [...document.querySelectorAll(s)]
const params = new URLSearchParams(location.search)
const offers = JSON.parse($('#offers').textContent)
const switcher = $('.p-vsw')
if(params.has("compare")) $(".topbar").after(switcher)
const choices = all('.p-vsw button')
const maps = $('.o-hero__pf').outerHTML + $('.o-ink').outerHTML
function cover(index){
  const offer = offers[index]
  $('.hero h1').innerHTML = offer.title.replace(' Яндекс Картах',' '+maps).replace(' карточкой',' <br>карточкой').replace(' бизнеса',' бизнеса <br>').replace(' аналитика',' аналитика <br>')
  $('.hero .o-lead').textContent = offer.sub
  $('#try span').textContent = offer.cta
  $('#try').href = offer.dest
  choices.slice(0,3).forEach((b,i) => b.setAttribute('aria-pressed',i===index))
}
const variants = ['a','b','c']
cover(Math.max(variants.indexOf(params.get('cover')),0))
if(params.has('wire'))document.documentElement.classList.add('wire')
switcher.hidden = !params.has('compare')
choices.slice(0,3).forEach((b,i) => b.onclick = () => {
  cover(i)
  params.set('cover',variants[i])
  history.replaceState(null,'','?'+params)
  window.scrollTo(0,0)
})
choices[3].onclick = () => {
  switcher.hidden = true
  params.delete('compare')
  history.replaceState(null,'',location.pathname+(params.size?'?'+params:'')+location.hash)
}
const states = new Map()
const comparison = all('.compare button')
function changeView(after){
  comparison.forEach((b,i)=>b.setAttribute('aria-pressed',i===Number(after)))
  $('#breakfast').hidden = !after
  $('#verdict').textContent = after?'Теперь гость знает, что в 11:30 ещё можно заказать сырники.':'Время завтрака не указано. Гостю придётся уточнить его у кофейни.'
}
comparison.forEach((b,i)=>b.onclick=()=>changeView(i===1))
const picker = $('.walkbar select')
for(const bar of all('.tabs')){
  const tabs = [...bar.children]
  const panels = [...bar.closest("section").querySelectorAll('article')]
  function activate(i){
    picker.selectedIndex=i
    const selected=tabs[i]
    bar.scrollLeft = selected.offsetLeft - (bar.clientWidth-selected.offsetWidth)/2
    tabs.forEach((t,n)=>{
      t.setAttribute('aria-selected',i===n)
      t.tabIndex = i===n?0:-1
      panels[n].hidden = i!==n
    })
  }
  tabs.forEach((tab,i)=>{
    const panel = panels[i]
    const key = panel.dataset.panel
    tab.id = 'tab-'+key
    panel.id = 'panel-'+key
    tab.setAttribute('role','tab')
    tab.setAttribute('aria-controls',panel.id)
    panel.setAttribute('role','tabpanel')
    panel.setAttribute('aria-labelledby',tab.id)
    states.set('#'+key,{tab,block:bar.closest("section"),activate:()=>activate(i)})
    tab.onkeydown = e=>{
      const next = {ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:tabs.length-1}[e.key]
      if(next===undefined)return
      e.preventDefault()
      tabs[(next+tabs.length)%tabs.length].click()
    }
  })
  tabs.forEach(tab=>picker.add(new Option(tab.textContent.trim(),tab.hash)))
  picker.onchange=()=>tabs[picker.selectedIndex].click()
  activate(0)
}
states.set('#guest',states.get('#draft'))
all('.arrows button').forEach((arrow,index)=>{
  arrow.onclick=()=>{
    const tabs=all('.tabs a')
    const current=tabs.findIndex(tab=>tab.getAttribute('aria-selected')==='true')
    tabs[(current+tabs.length+(index ? 1 : -1))%tabs.length].click()
    arrow.focus({preventScroll:true})
  }
})
function setMenu(active){
  $('.menu').setAttribute('aria-expanded',active)
  $('.topbar').classList.toggle('open',active)
}
$('.menu').onclick=()=>setMenu(!$('.topbar').classList.contains('open'))
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && $('.topbar').classList.contains('open')){
    setMenu(false)
    $('.menu').focus()
  }
})
document.addEventListener('click',e=>{if(!e.target.closest('.topbar'))setMenu(false)})
function navigate(hash,focus=false,fromTabs=false){
  setMenu(false)
  const state = states.get(hash)
  if(state){
    state.activate()
    if(hash==='#guest'||hash==='#demo'||hash==='#draft')changeView(true)
    if(focus) (picker.offsetWidth ? picker : state.tab).focus({preventScroll:true})
    if(!fromTabs || $('.walkbar').getBoundingClientRect().top<0)state.block.scrollIntoView()
  } else if(['#cases','#price','#roles','#tools','#walkthrough','#faq','#top',''].includes(hash)){
    const section = $(hash||'#top')
    if(focus){
      section.tabIndex = -1
      section.focus({preventScroll:true})
    }
    section.scrollIntoView()
  }
}
document.addEventListener('click',e=>{
  const link=e.target.closest('a[href^="#"]')
  if(!link||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return
  e.preventDefault()
  const hash=link.hash
  if(hash!==location.hash)history.pushState(null,'',hash)
  navigate(hash,true,!!link.closest('.tabs'))
})
window.addEventListener('popstate',()=>navigate(location.hash,true))
if(location.hash)navigate(location.hash)
const input = $('#reply'), saved = $('#saved'), original = saved.textContent
function edit(active){
  $('#edit').hidden = saved.hidden = active
  $('#save').hidden = $('#cancel').hidden = input.hidden = !active
  $('#message').textContent = ''
  input.removeAttribute('aria-invalid')
  if(active){input.value=saved.textContent;input.focus()}
  else $('#edit').focus({preventScroll:true})
}
$('#edit').onclick = ()=>edit(true)
$('#cancel').onclick = ()=>edit(false)
$('#answer').onreset = ()=>{
  saved.textContent=original
  edit(false)
  $('#message').textContent='Исходный текст восстановлен'
}
input.onkeydown = e=>{if(e.key==='Escape')edit(false)}
$('#answer').onsubmit = e=>{
  e.preventDefault()
  if(!input.value.trim()){
    $('#message').textContent='Напишите ответ или нажмите «Отмена»'
    input.setAttribute('aria-invalid','true')
    input.focus()
    return
  }
  saved.textContent=input.value.trim()
  edit(false)
  $('#message').textContent='Сохранено только в примере'
}
if (!switcher.hidden) {
  const updateSwitcher = () => switcher.classList.toggle('away',scrollY>$('.landscape').offsetTop)
  updateSwitcher()
  window.addEventListener('scroll',updateSwitcher,{passive:true})
}

const player=$('.player video'), play=$('.play')
const chapters = $('.chapters')
chapters.hidden = false
player.controls=false
play.hidden=false
async function playFrom(time) {
  $('#tour-info').hidden = true
  player.currentTime = time
  player.controls=true
  try {
    await player.play()
    player.focus({preventScroll:true})
  } catch {
    player.controls=false
    $('#tour-info').hidden = false
    $('#tour-info').innerHTML='Не удалось запустить обзор. <a href="#demo">Открыть пример</a>'
  }
}
play.onclick = () => playFrom(0)
const segments = all('.chapters button')
function updateSegment() {
  const active = segments.findLast(btn => player.currentTime >= Number(btn.dataset.time))
  segments.forEach(btn => btn.setAttribute('aria-pressed', btn === active))
}
segments.forEach(btn => btn.onclick = () => playFrom(Number(btn.dataset.time)))
player.ontimeupdate = updateSegment
player.onplay = () => {
  play.hidden = true
  $('.player').classList.add('playing')
  updateSegment()
}
player.onpause=()=>{if(!player.ended)player.controls=true}
document.addEventListener('click',e=>{if(e.target.closest('a')&&!player.paused)player.pause()})
player.onended=()=>{
  player.controls=false
  play.hidden=false
  play.setAttribute('aria-label','Посмотреть обзор ещё раз')
}

const photo = $('.case-photo')
for(const shot of all('.phone')){
  shot.onclick = () => {
    const source = shot.querySelector('img')
    $('#case-label').textContent = shot.closest('article').querySelector('h3').textContent
    const img = photo.querySelector('img')
    img.alt = source.alt
    img.src = source.src
    photo.showModal()
  }
}
photo.querySelector('button').onclick = () => photo.close()
photo.onclick = e => {
  const box=photo.getBoundingClientRect()
  if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)photo.close()
}

const places = $('#places'), total = $('#total'), unit = Number(total.dataset.price)
const count = () => places.valueAsNumber
function calculate(){
  const n = count()
  const valid = places.validity.valid && Number.isSafeInteger(n*unit)
  places.setAttribute('aria-invalid',!valid)
  $('#less').disabled = !valid || n===1
  total.classList.toggle('invalid',!valid)
  total.value = valid ? (n*unit).toLocaleString('ru-RU',{useGrouping:'always'})+' ₽' : 'Введите целое число от 1'
}
places.oninput=calculate
$('#less').onclick=()=>{places.stepDown();calculate()}
$('#more').onclick=()=>{
  if(places.getAttribute('aria-invalid')==='true')places.value=1
  else places.stepUp()
  calculate()
}
calculate()

const clientTabs = all('.clients button')
const clientPanels = all('.story')
clientTabs.forEach((tab, index) => {
  tab.onclick = () => {
    clientTabs.forEach((item, i) => {
      item.setAttribute('aria-selected', i === index)
      item.tabIndex = i === index ? 0 : -1
      clientPanels[i].hidden = i !== index
    })
  }
  tab.onkeydown = event => {
    const last = clientTabs.length - 1
    const next = {
      ArrowRight: index + 1, ArrowDown: index + 1, ArrowLeft: index - 1,
      ArrowUp: index - 1, Home: 0, End: last
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    const target = clientTabs.at(next > last ? 0 : next)
    target.focus()
    target.click()
  }
})
const wide = matchMedia('(min-width: 961px)')
function orientList() {
  $('.clients').setAttribute('aria-orientation', wide.matches ? 'vertical' : 'horizontal')
}
wide.addEventListener('change', orientList)
orientList()

const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const tablet = $('.player')
const floats = all('.o-flo')
const hero = $('.hero')
const nav = $('.topbar')
let frame
function drawScroll() {
  frame = null
  nav.classList.toggle('compact', scrollY > 50)
  if (reduced.matches) {
    tablet.style.transform = ''
    return
  }
  const distance = Math.min(420, innerHeight * 0.46)
  const remaining = Math.max(0, 1 - scrollY / distance)
  const tilt = remaining * remaining
  tablet.style.transform = tilt
    ? 'perspective(1300px) rotateX(' + (tilt * 13) + 'deg) scale(' + (1 - 0.1 * tilt) + ')'
    : ''
}
function queueScroll() {
  if (!frame) frame = requestAnimationFrame(drawScroll)
}
window.addEventListener('scroll', queueScroll, {passive:true})
window.addEventListener('resize', queueScroll)
reduced.addEventListener('change', queueScroll)
drawScroll()
hero.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse' || reduced.matches || innerWidth <= 1100) return
  const dx = event.clientX / innerWidth - 0.5
  const dy = event.clientY / innerHeight - 0.5
  floats.forEach((card, index) => {
    const depth = [26, -18, -30, 22][index]
    card.style.transform = 'translate3d(' + dx * depth + 'px,' + dy * depth + 'px,0)'
  })
})
hero.addEventListener('pointerleave', () => floats.forEach(card => card.style.transform = ''))

const reveal = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue
    const node = entry.target
    node.classList.add('arrived')
    reveal.unobserve(node)
    if (reduced.matches || node.getBoundingClientRect().top < 0) continue
    const order = Number(node.dataset.order || 0)
    node.animate(
      [{opacity:0,translate:'0 22px'}, {opacity:1,translate:'0 0'}],
      {duration:560,delay:order * 80,easing:'cubic-bezier(.18,.75,.22,1)',fill:'backwards'}
    )
  }
}, {threshold:0.06})
for (const node of all('.block > h2,.subtitle,.tool,.roles article,.showcase,.plan-intro,.o-price,.walkbar,.stage,.o-faq__it,.end')) {
  if (node.matches('.o-grid-3 > *')) {
    node.dataset.order = [...node.parentElement.children].indexOf(node) % 3
  }
  reveal.observe(node)
}
const preview = new IntersectionObserver(([entry]) => {
  tablet.classList.toggle('in-view', entry.isIntersecting)
}, {threshold:0.35})
preview.observe(tablet)
