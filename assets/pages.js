/* Page shell: each HTML page is one screen of the dashboard.
   The page sets window.UP_PAGE, this file routes nav clicks to the right page file,
   and opens the screen for the current page on load. */
(function(){
  var PAGES={
    sales:'sales.html', daily:'daily-sales.html', feedback:'customer-ratings.html',
    radar:'sales-radar.html', area:'area-manager.html', reports:'reports-tables.html',
    groups:'code-groups.html', ops:'operations-center.html', branch:'branch-reports.html',
    opex:'opex.html', urgent:'smart-urgent.html', count:'smart-count.html', admin:'admin.html'
  };
  var IDS={navBtnDashboard:'sales',navBtnDaily:'daily',navBtnFeedback:'feedback',navBtnRadar:'radar',
    navBtnReports:'reports',navBtnGroups:'groups',navBtnOpex:'opex',navBtnTargetAdmin:'admin'};
  var LABELS=[[/^Area Manager|مدير المنطقة/i,'area'],[/Operations Center|مركز العمليات/i,'ops'],
    [/Branch reports|بلاغات الفروع/i,'branch'],[/SMART URGENT|الطلب العاجل/i,'urgent'],[/SMART COUNT/i,'count']];
  var PAGE=window.UP_PAGE||'sales';
  window.UP_PAGE_FILES=PAGES;

  function keyOf(el){
    var id=el.id||(el.dataset&&el.dataset.t)||'';
    if(IDS[id]) return IDS[id];
    var t=(el.textContent||'').replace(/\s+/g,' ').trim();
    for(var i=0;i<LABELS.length;i++){ if(LABELS[i][0].test(t)) return LABELS[i][1]; }
    return null;
  }

  // Every page except the sales dashboard: any back / close control returns to the sales dashboard.
  var BACK_RE=/^([✕×→←⬅]\s*)?(رجوع(\s+للداشبورد(\s+الرئيسي)?)?|Back( to dashboard)?|إغلاق|Close)$/i;
  var BACK_IDS=/^(viewBack|opClose)$/;
  function goSales(){ location.replace('sales.html'); }
  if(PAGE!=='sales'){
    document.addEventListener('click',function(e){
      if(!e.isTrusted) return;
      var b=e.target.closest&&e.target.closest('button,a,[role=button]');
      if(!b) return;
      var t=(b.textContent||'').replace(/\s+/g,' ').trim();
      if(BACK_RE.test(t)||BACK_IDS.test(b.id||'')||(b.closest&&b.closest('#viewBack'))){
        e.preventDefault(); e.stopPropagation(); goSales();
      }
    },true);
  }

  // the old "restore last screen" memory is replaced by the page URL itself
  try{ localStorage.removeItem('up_nav'); }catch(e){}
  if(PAGE!=='count'){ try{ localStorage.removeItem('up_resume'); }catch(e){} }

  // the Operations data blob lives in its own file; recreate the element the app reads
  var od=document.createElement('script');
  od.type='text/plain'; od.id='opData'; od.textContent=window.__OPDATA||'';
  document.body.appendChild(od);

  // clicking a screen in the menu opens its own page
  document.addEventListener('click',function(e){
    if(!e.isTrusted) return;
    var el=e.target.closest&&e.target.closest('.sd-item,.topbar-nav-btn');
    if(!el) return;
    var k=keyOf(el);
    if(!k||k===PAGE||!PAGES[k]) return;
    e.preventDefault(); e.stopPropagation();
    location.href=PAGES[k];
  },true);

  // admin page: open the admin screen as soon as the app function is ready
  function openAdmin(){
    var n=0, a=setInterval(function(){
      n++; if(n>100){clearInterval(a);return}
      if(typeof window.targetAdminOpen==='function'){ clearInterval(a); try{ window.targetAdminOpen(); }catch(e){ console.error(e) } watchAdminClose(); }
    },300);
  }
  // when the admin screen is closed, leave this page and go to the sales dashboard
  function watchAdminClose(){
    var seenOpen=false, w=setInterval(function(){
      var m=document.getElementById('targetAdminModal');
      if(!m) return;
      var shown=getComputedStyle(m).display!=='none' && m.offsetParent!==null || getComputedStyle(m).display==='flex';
      if(shown) seenOpen=true;
      else if(seenOpen){ clearInterval(w); location.replace('sales.html'); }
    },300);
  }

  // once the dashboard is visible, open this page's screen
  var tries=0, t=setInterval(function(){
    tries++; if(tries>150){clearInterval(t);return}
    var d=document.getElementById('dashboard');
    if(!d||!d.classList.contains('show')) return;
    clearInterval(t);
    if(PAGE==='admin'){ openAdmin(); return; }
    var el=Array.prototype.slice.call(document.querySelectorAll('.sd-item,.topbar-nav-btn')).filter(function(x){return keyOf(x)===PAGE})[0];
    if(el) setTimeout(function(){ el.click(); },700);
  },300);
})();

/* dashboard guide removed: take out its button and panel wherever they appear */
(function(){
  function clean(){
    ['gtBtn','gt'].forEach(function(id){ var el=document.getElementById(id); if(el) el.remove(); });
    Array.prototype.slice.call(document.querySelectorAll('button,a,div')).forEach(function(el){
      if(el.children.length===0 && /شرح الداشبورد|Dashboard guide/.test(el.textContent||'')) { var b=el.closest('button,a')||el; b.remove(); }
    });
  }
  clean(); setInterval(clean,1500);
})();
