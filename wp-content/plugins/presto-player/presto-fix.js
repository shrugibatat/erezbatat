/* Static-site fix for Presto Player (Dec 1 2026): bigger centre play arrow; hide the small
   play/rewind/forward buttons in the control bar (they sat on top of YouTube's own icons). */
(function(){
  var CSS='.plyr__control--overlaid{padding:20px 34px!important}'+
          '.plyr__control--overlaid svg{width:34px!important;height:34px!important;left:3px}'+
          '.plyr__controls [data-plyr="play"],.plyr__controls [data-plyr="rewind"],.plyr__controls [data-plyr="fast-forward"]{display:none!important}';
  function inject(root){
    root.querySelectorAll('*').forEach(function(el){
      var sr=el.shadowRoot; if(!sr) return;
      if(!sr.__prestoFix && sr.querySelector('.plyr')){var s=document.createElement('style');s.textContent=CSS;sr.appendChild(s);sr.__prestoFix=true;}
      inject(sr);
    });
  }
  var n=0, t=setInterval(function(){inject(document); if(++n>40) clearInterval(t);},500);
})();
