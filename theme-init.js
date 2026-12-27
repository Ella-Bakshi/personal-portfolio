/* frame-ancestors doesn't work from a meta tag and GitHub Pages won't send headers, so this
   breaks out of iframes by hand. Live domain only, or it eats my own previews. So: no
   clickjacking PoC for you today. */
(function(){
  try{
    if (location.hostname === 'anmolbakshi.com' && window.top !== window.self) {
      window.top.location = window.self.location;
    }
  }catch(e){ document.documentElement.style.display = 'none'; }
})();

/* I used to run a small analytics script. It is gone, and this cleans up the id it left behind. */
try{ localStorage.removeItem('_rid'); }catch(e){}

(function(){
  try{
    var stored = localStorage.getItem('theme');
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    var theme = stored || (prefersDark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', theme);
  }catch(e){}
})();

/* Keep the content hidden until the entrance is ready, otherwise it shows, vanishes and shows
   again. If the main script dies, give up after 2s and show the page like it's 1999. */
(function(){
  if(!document.currentScript.hasAttribute('data-entrance')) return;
  var root = document.documentElement;
  root.classList.add('motion-wait');
  setTimeout(function(){ root.classList.remove('motion-wait'); }, 2000);
})();
