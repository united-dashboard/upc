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
      if(b.id==='opClose'||b.id==='scX'||b.closest('#viewBack')||DASH_RE.test(t)||(t&&CLOSE_RE.test(t))){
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

  // hide main dashboard while Smart Count is loading so it never flashes first
  if(PAGE==='count'){
    var st=document.createElement('style');
    st.textContent='body.up-wait .content-wrapper{visibility:hidden!important;opacity:0!important;pointer-events:none!important}'
      +'#upWait{position:fixed;inset:0;z-index:900;background:#f4f6fb;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;font-family:Cairo,sans-serif;color:#0a1f44}'
      +'#upWait .sp{width:42px;height:42px;border:4px solid #cbd5e1;border-top-color:#0d9488;border-radius:50%;animation:upSpin .8s linear infinite}'
      +'@keyframes upSpin{to{transform:rotate(360deg)}}';
    document.head.appendChild(st);
    document.body.classList.add('up-wait');
    var w=document.createElement('div');w.id='upWait';
    w.innerHTML='<div class="sp"></div><div style="font-size:16px;font-weight:800">جاري تحميل Smart Count...</div>';
    document.body.appendChild(w);
  }
  function clearWait(){
    var w=document.getElementById('upWait'); if(w) w.remove();
    document.body.classList.remove('up-wait');
  }

  // once the dashboard is visible, open this page's screen
  var tries=0, t=setInterval(function(){
    tries++;
    var w=document.getElementById('upWait'), g=document.getElementById('upGate');
    if(w&&g) w.style.display=(getComputedStyle(g).display==='none')?'flex':'none';
    if(tries>150){clearInterval(t);clearWait();return}
    var d=document.getElementById('dashboard');
    if(!d||!d.classList.contains('show')) return;
    clearInterval(t);
    if(PAGE==='admin'){ openAdmin(); return; }
    var el=Array.prototype.slice.call(document.querySelectorAll('.sd-item,.topbar-nav-btn')).filter(function(x){return keyOf(x)===PAGE})[0];
    if(el){
      setTimeout(function(){
        el.click();
        if(PAGE==='count'){ var w2=document.getElementById('upWait'); if(w2) w2.remove(); }
      },PAGE==='count'?100:700);
    }else{
      clearWait();
    }
  },300);
})();


/* Planning centre link in the side menu */
(function(){var n=0,t=setInterval(function(){var side=document.querySelector('#upSide .sd-items');if(++n>100)clearInterval(t);if(!side||side.querySelector('[data-plan]'))return;clearInterval(t);
var b=document.createElement('button');b.type='button';b.className='sd-item';b.setAttribute('data-plan','1');b.innerHTML='<span class="ic">📦</span><span>مركز التخطيط</span>';b.onclick=function(){location.href='planning.html'};side.appendChild(b)},300)})();
