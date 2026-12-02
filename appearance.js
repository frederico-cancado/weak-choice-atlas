// Apply the saved theme before the stylesheet paints; storage is optional.
(() => {
 const key='weak-choice-theme';
 const system=window.matchMedia('(prefers-color-scheme: dark)');
 let preference='dark';
 try { const saved=localStorage.getItem(key); if(['auto','light','dark'].includes(saved))preference=saved; } catch {}
 function apply(){
  const theme=preference==='auto'?(system.matches?'dark':'light'):preference;
  document.documentElement.dataset.theme=theme;
  document.documentElement.style.colorScheme=theme;
  const select=document.querySelector('#theme-select');if(select)select.value=preference;
  const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=theme==='dark'?'#150d20':'#fbf3f9';
 }
 apply();
 system.addEventListener('change',()=>{if(preference==='auto')apply()});
 document.addEventListener('DOMContentLoaded',()=>{
  apply();
  const select=document.querySelector('#theme-select');
  if(select)select.addEventListener('change',()=>{
   preference=select.value;
   try {localStorage.setItem(key,preference)} catch {}
   apply();
  });
 });
})();

// The same sidebar serves desktop navigation and the mobile menu.
document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;
  const sidebar = document.querySelector('#site-sidebar');
  const content = document.querySelector('.site-content');
  const mobileHeader = document.querySelector('.mobile-header');
  const toggle = document.querySelector('.menu-toggle');
  const closeButton = document.querySelector('.menu-close');
  const scrim = document.querySelector('.nav-scrim');
  const main = document.querySelector('#main');
  const mobile = window.matchMedia('(max-width: 960px)');

  function setMenu(open) {
    root.classList.toggle('sidebar-open', open);
    sidebar.inert = mobile.matches && !open;
    content.inert = open;
    mobileHeader.inert = open;
    toggle.setAttribute('aria-expanded', String(open));
    scrim.hidden = !open;
    if (open) {
      sidebar.setAttribute('role', 'dialog');
      sidebar.setAttribute('aria-modal', 'true');
    } else {
      sidebar.removeAttribute('role');
      sidebar.removeAttribute('aria-modal');
    }
  }

  function closeMenu(focusTarget) {
    setMenu(false);
    focusTarget?.focus({ preventScroll: true });
  }

  toggle.addEventListener('click', () => {
    if (!mobile.matches) return;
    setMenu(true);
    sidebar.scrollTop = 0;
    closeButton.focus({ preventScroll: true });
  });
  closeButton.addEventListener('click', () => closeMenu(toggle));
  scrim.addEventListener('click', () => closeMenu(toggle));
  sidebar.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || !root.classList.contains('sidebar-open') || event.button !== 0 ||
        event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    closeMenu(link.getAttribute('href').startsWith('#') ? main : toggle);
  });
  document.addEventListener('keydown', event => {
    if (!root.classList.contains('sidebar-open')) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeMenu(toggle);
    } else if (event.key === 'Tab') {
      const focusable = sidebar.querySelectorAll('a[href], button, select');
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
  mobile.addEventListener('change', () => {
    const focusWasInMenu = sidebar.contains(document.activeElement);
    closeMenu(focusWasInMenu ? (mobile.matches ? toggle : sidebar.querySelector('.brand')) : null);
  });
  setMenu(false);
  root.classList.add('sidebar-ready');
});
