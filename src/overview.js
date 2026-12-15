'use strict';
(() => {
 const groups = new Map();
 for (const control of document.querySelectorAll('[data-switch]')) {
  const group = document.getElementById(control.dataset.switch);
  const options = Array.from(control.querySelectorAll('button[aria-controls]'));
  for (const button of options) {
   const id = button.getAttribute('aria-controls');
   const panel = document.getElementById(id);
   if (!panel || !group.contains(panel)) throw Error('Missing page section ' + id);
   groups.set(id, {group,button,options});
   button.addEventListener('click', () => {
    select(id);
    if (location.protocol !== 'file:' && location.hash !== '#' + id) history.replaceState(null, '', '#' + id);
    const box = control.getBoundingClientRect();
    if (box.bottom > window.innerHeight * .68 || box.top < 0) control.scrollIntoView({block:'start'});
   });
  }
  const first = options.find(el => el.getAttribute('aria-pressed') === 'true') || options[0];
  select(first.getAttribute('aria-controls'));
 }
 function select(id) {
  const {options,button} = groups.get(id);
  for (const opt of options) {
   const active = opt === button;
   opt.setAttribute('aria-pressed', String(active));
   document.getElementById(opt.getAttribute('aria-controls')).hidden = !active;
  }
 }
 function showLink() {
  const id = location.hash.slice(1);
  if (/^lab[1-9]$/.test(id)) return location.replace('methods.html#' + id);
  if (!groups.has(id)) return;
  select(id);
  const {group} = groups.get(id);
  requestAnimationFrame(() => group.scrollIntoView({block:'start'}));
 }
 for (const a of document.querySelectorAll('[data-for]')) {
  a.addEventListener('click', (e) => {
   if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
   const id = a.dataset.for;
   select(id);
   if (location.hash === '#' + id) {
    e.preventDefault();
    showLink();
   }
  });
 }
 for (const a of document.querySelectorAll('a[href^="https://"]')) {
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  a.setAttribute('aria-label', a.textContent.trim() + '（在新标签页打开）');
 }
 window.addEventListener('hashchange', showLink);
 if (document.readyState === 'complete') showLink();
 else window.addEventListener('load', showLink, {once:true});
})();
