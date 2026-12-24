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
for(const bar of all('.tabs')){
  const tabs = [...bar.children]
  const panels = [...bar.nextElementSibling.querySelectorAll('article')]
  function activate(i){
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
    states.set('#'+key,{tab,block:bar.parentElement,activate:()=>activate(i)})
    tab.onkeydown = e=>{
      const next = {ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:tabs.length-1}[e.key]
      if(next===undefined)return
      e.preventDefault()
      tabs[(next+tabs.length)%tabs.length].click()
    }
  })
  activate(0)
}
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
    if(hash==='#guest'||hash==='#demo')changeView(true)
    if(focus) state.tab.focus({preventScroll:true})
    if(!fromTabs || state.tab.getBoundingClientRect().top<0)state.block.scrollIntoView()
  } else if(['#connect','#week','#faq','#top',''].includes(hash)){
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
player.controls=false
play.hidden=false
play.onclick=async()=>{
  player.controls=true
  try {
    await player.play()
    player.focus({preventScroll:true})
  } catch {
    player.controls=false
    $('#tour-info').innerHTML='Не удалось запустить обзор. <a href="#demo">Открыть пример</a>'
  }
}
player.onplay=()=>{play.hidden=true}
player.onpause=()=>{if(!player.ended)player.controls=true}
document.addEventListener('click',e=>{if(e.target.closest('a')&&!player.paused)player.pause()})
player.onended=()=>{
  player.controls=false
  play.hidden=false
  play.setAttribute('aria-label','Посмотреть обзор ещё раз')
}
