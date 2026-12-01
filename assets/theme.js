/* Main portfolio only: light by default, restore the visitor’s explicit choice. */
(function(){var t="light";try{var saved=localStorage.getItem("academic-theme");if(saved==="light"||saved==="dark")t=saved;}catch(e){}document.documentElement.dataset.theme=t;var meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=t==="dark"?"#0c1420":"#f7f9fc";})();
