// Сравнение версий или только двух начертаний Nunito.
const reviewMode = new URLSearchParams(location.search).get('review')
if (reviewMode === '1' || reviewMode === 'weight') {
  const previous = location.pathname.match(/v(?:[4-9]|10|11)\.html$/)?.[0] || 'v11.html'
  const before = location.pathname.endsWith('/' + previous)
  const bar = document.createElement('nav')
  bar.ariaLabel = 'Версия лендинга'
  bar.className = 'version-review'
  const style = document.createElement('style')
  style.textContent = `
    .version-review { position:fixed; z-index:20; bottom:14px; right:14px;
      display:flex; gap:3px; padding:4px; background:#141a24; color:white; border-radius:40px;
      box-shadow:0 6px 24px #121c3233; font:500 13px/1.1 var(--font-body) }
    .version-review a { padding:10px 15px; border-radius:32px; color:white }
    .version-review a:hover { color:white; background:#323d4d }
    .version-review a[aria-current] { background:white; color:#141a24 }
    .version-review a:last-child { padding-inline:10px; font-size:17px; line-height:14px }
    @media (max-width:1100px) {
      body:has(.version-review) { padding-top:46px }
      .version-review { inset:0 0 auto; justify-content:center; border-radius:0; box-shadow:none }
      body:has(.version-review) .topbar { top:${before && previous === "v4.html" ? "0" : "calc(46px + .7rem)"} }
      body:has(.version-review) .block { scroll-margin-top:9rem }
      body:has(.version-review) .version-review a { padding-block:9px }
    }
  `
  document.head.append(style)
  for (const [label, old] of [['Было', true], ['Стало', false], ['×', before]]) {
    const link = document.createElement('a')
    link.textContent = label
    const close = label === '×'
    if (close) link.ariaLabel = 'Скрыть сравнение'
    else if (old === before) link.setAttribute('aria-current', 'page')
    function setDestination() {
      const url = new URL(old ? previous : './', location.href)
      url.search = location.search
      if (reviewMode === 'weight') {
        url.pathname = location.pathname
        url.searchParams.delete('review')
        link.href = url.href
        return
      }
      if (close) url.searchParams.delete('review')
      const section = [...document.querySelectorAll('main section[id]')].reverse()
        .find(el => el.getBoundingClientRect().top < innerHeight * 0.45)
      if (section) url.hash = section.id === 'walkthrough'
        ? document.querySelector('.tabs [aria-selected=true]').hash : section.id
      link.href = url.href
    }
    setDestination()
    link.addEventListener('click', event => {
      if (reviewMode === 'weight' && !close) {
        event.preventDefault()
        document.documentElement.style.setProperty('--round-weight',old ? '800' : '700')
        bar.querySelector('[aria-current]')?.removeAttribute('aria-current')
        link.setAttribute('aria-current','page')
      } else if (link.hasAttribute('aria-current')) event.preventDefault()
      else setDestination()
    })
    bar.append(link)
  }
  document.body.append(bar)
  if (location.hash) requestAnimationFrame(() => navigate(location.hash))
}
