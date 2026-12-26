const $ = s => document.querySelector(s)
const all = s => [...document.querySelectorAll(s)]
const easing = 'cubic-bezier(.23,1,.32,1)'
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let smooth
function syncMotion() {
  smooth?.destroy()
  smooth = undefined
  if (reduced.matches) {
    document.getAnimations().filter(a => a.id === 'arrival').forEach(a => a.cancel())
    return
  }
  if (window.Lenis) {
    smooth = new Lenis({autoRaf:true, lerp:.1, wheelMultiplier:1, prevent:node => node.id === 'menu' && node.parentElement.classList.contains('open')})
    if ($('dialog[open]')) smooth.stop()
  }
}
syncMotion()
reduced.addEventListener('change', syncMotion)
function scrollSection(node, animate) {
  if (!smooth) return node.scrollIntoView({behavior:animate && !reduced.matches ? 'smooth' : 'instant'})
  smooth.resize()
  const offset = parseFloat(getComputedStyle(node).scrollMarginTop) || 0
  smooth.scrollTo(node.id === 'top' ? 0 : node, {offset:-offset, immediate:!animate, lerp:.13})
}
const params = new URLSearchParams(location.search)
const offers = JSON.parse($('#offers').textContent)
const switcher = $('.p-vsw')
if(params.has("compare")) $(".topbar").after(switcher)
const choices = all('.p-vsw button')
const maps = $('.o-hero__pf').outerHTML + $('.o-ink').outerHTML
function cover(index){
  const offer = offers[index]
  $('.hero h1').innerHTML = offer.title.replace(' Яндекс Картах',' '+maps).replace(' карточкой',' <br>карточкой').replace(' бизнеса',' бизнеса <br>').replace(' аналитика',' аналитика <br>')
  if (index === 0) {
    const heading = $('.hero h1')
    heading.innerHTML = heading.innerHTML.replace('для управления','для <br class="mobile-break">управления').replace('карточкой в ','карточкой <br class="mobile-break">в ')
  }
  headline($('.hero h1'))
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
  scrollSection($('#top'), true)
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
    if(!fromTabs || $('.walkbar').getBoundingClientRect().top<0)scrollSection(state.block,focus)
  } else if(['#cases','#price','#roles','#tools','#walkthrough','#faq','#top',''].includes(hash)){
    const section = $(hash||'#top')
    if(focus){
      section.tabIndex = -1
      section.focus({preventScroll:true})
    }
    scrollSection(section,focus)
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
player.controls=false
play.hidden=false
play.onclick = async () => {
  $('#tour-info').hidden = true
  player.currentTime = 0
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
player.onplay = () => {
  play.hidden = true
  $('.player').classList.add('playing')
}
player.onpause=()=>{if(!player.ended)player.controls=true}
document.addEventListener('click',e=>{if(e.target.closest('a')&&!player.paused)player.pause()})
player.onended=()=>{
  player.controls=false
  play.hidden=false
  $('.player').classList.remove('playing')
  play.setAttribute('aria-label','Посмотреть обзор ещё раз')
}

const photo = $('.case-photo')
for(const shot of all('.phone')){
  shot.onclick = () => {
    const source = shot.querySelector('img:last-child')
    $('#case-label').textContent = shot.dataset.title
    const img = photo.querySelector('img')
    img.alt = source.alt
    img.src = source.src
    smooth?.stop()
    photo.showModal()
  }
}
photo.onclose = () => smooth?.start()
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
    const outgoing = $('.story:not([hidden])')
    const panel = clientPanels[index]
    const list = tab.parentElement
    if (list.scrollWidth > list.clientWidth) {
      list.scrollTo({left:tab.offsetLeft - (list.clientWidth - tab.offsetWidth)/2, behavior:reduced.matches ? 'instant' : 'smooth'})
    }
    const card = panel.parentElement
    if (card.getBoundingClientRect().top < parseFloat(getComputedStyle(card).scrollMarginTop) - 2) {
      scrollSection(card, true)
    }
    if (outgoing === panel) return
    const previous = outgoing.querySelector('.mph__view img:last-child')
    clientTabs.forEach((item, i) => {
      item.setAttribute('aria-selected', i === index)
      item.tabIndex = i === index ? 0 : -1
      clientPanels[i].hidden = i !== index
      clientPanels[i].querySelector('.csv__body').classList.remove('is-in')
      clientPanels[i].querySelectorAll('.mph__view img:not(:last-child)').forEach(img => img.remove())
    })
    if (!reduced.matches) {
      const body = panel.querySelector('.csv__body')
      body.classList.add('is-in')
      const screen = panel.querySelector('.mph__view')
      const current = screen.lastElementChild
      current.loading = 'eager'
      if (previous.complete && previous.naturalWidth) {
        const overlay = previous.cloneNode()
        overlay.alt = ''
        overlay.loading = 'eager'
        screen.prepend(overlay)
        const fade = () => {
          if (!overlay.isConnected) return
          if (reduced.matches) return overlay.remove()
          const animation = overlay.animate([{opacity:1},{opacity:0}], {duration:400, easing:'ease', fill:'both'})
          animation.onfinish = () => overlay.remove()
        }
        current.decode().then(fade, () => overlay.remove())
      }
    }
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
    target.focus({preventScroll:true})
    target.click()
  }
})
const wide = matchMedia('(min-width: 1281px)')
function orientList() {
  $('.clients').setAttribute('aria-orientation', wide.matches ? 'vertical' : 'horizontal')
}
wide.addEventListener('change', orientList)
orientList()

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

function arrive(node, delay = 0, word = false) {
  const start = {opacity:0,translate:word ? '0 10px' : '0 20px'}
  if (word) start.filter = 'blur(7px)'
  node.animate([start, {opacity:1,translate:'0 0',filter:'none'}],
    {id:'arrival',duration:700,delay,easing,fill:'backwards'})
}
function headline(heading) {
  if (reduced.matches) return
  // Сохраняем ручные переносы и не разбиваем рукописный акцент.
  let i = 0
  for (const child of [...heading.childNodes]) {
    if (child.nodeType === Node.TEXT_NODE) {
      const parts = child.data.split(/([ \n\t]+)/).filter(Boolean).map(part => {
        if (!part.trim()) return part
        const word = document.createElement('span')
        word.className = 'motion-word'
        word.textContent = part
        return word
      })
      child.replaceWith(...parts)
      for (const part of parts) if (part.nodeType) arrive(part, i++ * 55, true)
    } else if (child.tagName !== 'BR') {
      arrive(child, i++ * 55, true)
    }
  }
}
const entrySection = location.hash === '#cases' ? $('#cases') : null
const reveal = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue
    const node = entry.target
    reveal.unobserve(node)
    if (reduced.matches || entry.boundingClientRect.top < 0) continue
    node.classList.add('arrived')
    if (node.matches('h2')) headline(node)
    else arrive(node, Number(node.dataset.delay))
  }
}, {threshold:0.03})
const groups = [
  ['main h2', 0], ['.cases-head p, .subtitle, .plan-intro > p, .end p', 210],
  ['.tool, .roles article', 100, 90], ['.clients, .cost', 90], ['.case-frame', 180],
  ['.o-price, .walkbar', 120], ['.stage', 200], ['.o-faq__it', 60, 55],
  ['.end .o-btn, .end img', 180]
]
for (const [selector, delay, step = 0] of groups) {
  for (const node of all(selector)) {
    const order = [...node.parentElement.children].indexOf(node)
    if (entrySection?.contains(node)) continue
    node.dataset.delay = delay + step * (order % 3)
    reveal.observe(node)
  }
}
const preview = new IntersectionObserver(([entry]) => {
  tablet.classList.toggle('in-view', entry.isIntersecting)
}, {threshold:0.35})
preview.observe(tablet)

// Демо из примеров лендинга. Ввод данных и запросы к сервису не нужны.
const chat = $('#chat')
const ask = $('.ask-pinchik')
ask.hidden = false
ask.onclick = () => {
  if (!player.paused) player.pause()
  smooth?.stop()
  chat.showModal()
}
chat.onclose = () => smooth?.start()
chat.querySelector('button').onclick = () => chat.close()
chat.onclick = e => {
  if (e.target.closest('a')) {
    chat.close()
    smooth?.start()
  } else if (e.target === chat) {
    const box = chat.getBoundingClientRect()
    if (e.clientX<box.left || e.clientX>box.right || e.clientY<box.top || e.clientY>box.bottom) chat.close()
  }
}
for (const prompt of all('.prompts button')) {
  prompt.onclick = () => {
    const question = document.createElement('p')
    question.textContent = prompt.textContent
    const reply = $('#'+prompt.dataset.answer+'-example').content.cloneNode(true)
    if (prompt.dataset.answer === 'reply') reply.querySelector('p').textContent = saved.textContent
    $('.chat-answer').replaceChildren(question,reply)
    for (const other of all('.prompts button')) other.hidden = other === prompt
    $('.chat-answer a').focus({preventScroll:true})
    chat.scrollTop = 0
  }
}

// Выбор на стенде живёт только в адресе. Смена шрифта не прерывает видео.
if (params.get('style') === '1') {
  const panel = document.createElement('aside')
  panel.className = 'style-choice'
  panel.ariaLabel = 'Варианты оформления'
  const root = document.documentElement
  const updateUrl = () => history.replaceState(null,'',location.pathname+(params.size?'?'+params:'')+location.hash)
  for (const [key,label,options] of [
    ['font','Заголовки',{nunito:'Nunito',rounded:'M PLUS Rounded',comfortaa:'Comfortaa',original:'Было'}],
    ['extra','Над видео',{chat:'Чат',strip:'Строка',video:'Только видео'}]
  ]) {
    const group = document.createElement('div')
    group.role = 'group'
    group.setAttribute('aria-label',label)
    const select = document.createElement('select')
    select.setAttribute('aria-label',label)
    const choose = value => {
      root.dataset[key] = select.value = value
      for (const item of group.querySelectorAll('button')) item.setAttribute('aria-pressed',item.value===value)
    }
    const change = value => {
      choose(value)
      params.set(key,value)
      updateUrl()
    }
    for (const [value,name] of Object.entries(options)) {
      const button = document.createElement('button')
      button.value = value
      button.textContent = name
      button.onclick = () => change(value)
      group.append(button)
      select.add(new Option(value==='rounded'?'M PLUS':name,value))
    }
    select.onchange = () => change(select.value)
    group.append(select)
    choose(root.dataset[key])
    panel.append(group)
  }
  const close = document.createElement('button')
  close.textContent = '×'
  close.setAttribute('aria-label','Скрыть выбор оформления')
  close.onclick = () => { panel.remove(); params.delete('style'); updateUrl() }
  panel.append(close)
  document.body.append(panel)
}
