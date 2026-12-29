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

  // Back / close of a whole screen returns to the PREVIOUS page. Buttons inside popups only act on the popup.
  var CLOSE_RE=/^([✕×]\s*)?(إغلاق|Close)?$/i, DASH_RE=/(رجوع\s+للداشبورد|Back to dashboard)/i;
  var POPUP='#mu,#opModal,#targetAdminModal,.overlay,.modal,[id$="Modal"]';
  function depth(){ return (history.state&&history.state.upDepth)||0; }
  function goBack(){
    var d=depth();
    if(history.length>d+1 && (location.protocol==='file:'||document.referrer.indexOf(location.origin)===0)) history.go(-(d+1));
    else location.replace('sales.html');
  }
  if(PAGE!=='sales'){
    document.addEventListener('click',function(e){
      if(!e.isTrusted) return;
      var b=e.target.closest&&e.target.closest('button,a,[role=button]');
      if(!b||b.closest(POPUP)) return;
      var t=(b.textContent||'').replace(/\s+/g,' ').trim();
      if(b.id==='opClose'||(b.dataset.a==='x'&&b.closest('#iss'))||b.closest('#viewBack')||DASH_RE.test(t)||(t&&CLOSE_RE.test(t))){
        e.preventDefault(); e.stopPropagation(); goBack();
      }
    },true);
  }

  // Operations Center: the phone / browser Back button steps back through popups and tabs first
  function push(extra){ var s={upDepth:depth()+1}; for(var k in extra) s[k]=extra[k]; history.pushState(s,''); }
  document.addEventListener('click',function(e){
    if(!e.isTrusted) return;
    var tab=e.target.closest&&e.target.closest('#ops [data-tab]');
    if(tab){
      var cur=document.querySelector('#ops nav [data-tab].on');
      if(cur&&cur!==tab){
        history.replaceState({upDepth:depth(),upTab:cur.dataset.tab},'');
        push({upTab:tab.dataset.tab});
      }
      return;
    }
    var open=e.target.closest&&e.target.closest('#ops button');
    if(!open) return;
    var had=!!document.getElementById('opModal');
    setTimeout(function(){
      var has=!!document.getElementById('opModal');
      if(!had&&has) push({upTab:history.state&&history.state.upTab,upModal:true});
      else if(had&&!has&&history.state&&history.state.upModal) history.back();
    },0);
  },true);
  window.addEventListener('popstate',function(e){
    var m=document.getElementById('opModal'), st=e.state||{};
    if(m&&!st.upModal){
      var list=m.querySelector('[data-invs]');   // invoice view: go back to the invoice list first
      if(list){ list.click(); push({upTab:st.upTab,upModal:true}); }
      else m.remove();
      return;
    }
    if(st.upTab){
      var b=document.querySelector('#ops nav [data-tab="'+st.upTab+'"]');
      if(b&&!b.classList.contains('on')) b.click();
    }
  });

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
      else if(seenOpen){ clearInterval(w); goBack(); }
    },300);
  }

  // Branch reports is an admin-only screen whose menu button appears late: wait for both, and say why if not admin
  function openBranch(){
    var n=0, note=null;
    var w=setInterval(function(){
      var b=document.getElementById('sdIssues');
      if(b&&b.style.display!=='none'){ clearInterval(w); if(note) note.remove(); b.click(); return; }
      if(++n===10){
        note=document.createElement('div'); note.dir='rtl';
        note.style.cssText='position:fixed;top:90px;left:50%;transform:translateX(-50%);z-index:100002;background:#23306e;color:#fff;border-bottom:4px solid #f29420;border-radius:12px;padding:14px 22px;font:800 15px Cairo,sans-serif;text-align:center';
        note.textContent='بلاغات الفروع للأدمن بس. سجّل دخول الأدمن من القايمة وهتفتح لوحدها.';
        document.body.appendChild(note);
      }
    },300);
  }

  // once the dashboard is visible, open this page's screen
  // Branch reports needs no sales file, so it must not wait for the dashboard
  if(PAGE==='branch') openBranch();
  var tries=0, t=PAGE==='branch'?0:setInterval(function(){
    tries++; if(tries>150){clearInterval(t);return}
    var d=document.getElementById('dashboard');
    if(!d||!d.classList.contains('show')) return;
    clearInterval(t);
    if(PAGE==='admin'){ openAdmin(); return; }
    var el=Array.prototype.slice.call(document.querySelectorAll('.sd-item,.topbar-nav-btn')).filter(function(x){return keyOf(x)===PAGE})[0];
    if(el) setTimeout(function(){ el.click(); },700);
  },300);
})();

/* SLA screen link in the side menu */
(function(){var n=0,t=setInterval(function(){var side=document.querySelector('#upSide .sd-items');if(++n>100)clearInterval(t);if(!side||side.querySelector('[data-sla]'))return;clearInterval(t);
var b=document.createElement('button');b.type='button';b.className='sd-item';b.setAttribute('data-sla','1');b.innerHTML='<span class="ic">⏱</span><span dir="ltr">SLA</span>';b.onclick=function(){location.href='sla.html'};side.appendChild(b)},300)})();
