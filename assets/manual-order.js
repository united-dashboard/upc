/* Manual order from the item master: an extra box; items go into the page's own order cart */
(function(){
var master=[],names={};
try{names=JSON.parse(localStorage.dm_manual||'{}')}catch(e){}
function norm(s){return String(s).toLowerCase().replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي')}
function esc(v){return String(v).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
/* cart items that are not in the uploaded sheets still need a row */
window.addManual=function(){
 if(typeof R==='undefined'||!R.L)return;
 var have={};R.L.forEach(function(o){have[o.c]=1});
 Object.keys(B).forEach(function(c){var m=names[c];if(have[c]||!m)return;
  R.L.push({c:c,n:m.n,price:m.p,st:0,q:{},v:0,u:0,abc:'C',xyz:'Z',d:0,day:0,cur:0,next:0,rop:0,tgt:0,cov:null,sug:0,pr:'',sh:false,days:0,lost:0,sd:0})});
};
var box=document.createElement('div');box.className='c';box.translate=false;box.dir='rtl';
box.innerHTML='<b>➕ طلبية يدوية من الماستر داتا | Manual order</b><input id="moQ" type="search" autocomplete="off" placeholder="اسم الصنف (عربي / English) أو الكود أو الباركود" style="display:block;width:100%;box-sizing:border-box;margin-top:8px;padding:12px;font-size:16px;border:1px solid #c9d4e6;border-radius:10px"><div id="moR" style="max-height:320px;overflow:auto"></div>';
var search=document.getElementById('q').closest('.c');search.parentNode.insertBefore(box,search);
var input=document.getElementById('moQ'),out=document.getElementById('moR');
function show(){
 var w=norm(input.value).split(/\s+/).filter(Boolean);if(!w.length){out.innerHTML='';return}
 var a=[];for(var i=0;i<master.length&&a.length<30;i++){if(w.every(function(t){return master[i].s.indexOf(t)>-1}))a.push(master[i])}
 out.innerHTML=a.length?a.map(function(x){return '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #e6ecf5"><div><b>'+esc(x.n)+'</b><br><small>'+esc(x.a)+' · '+esc(x.c)+' · '+x.p+' SAR</small></div><span style="white-space:nowrap"><input type="number" min="1" value="'+(B[x.c]||1)+'" style="width:70px"> <button type="button" data-mo="'+esc(x.c)+'">'+(B[x.c]!=null?'✓ تعديل':'+ إضافة')+'</button></span></div>'}).join(''):'<p>مفيش صنف مطابق.</p>';
}
input.oninput=show;
out.onclick=function(e){var c=e.target.getAttribute('data-mo');if(!c)return;
 var x=master.filter(function(m){return m.c===c})[0];
 names[c]={n:x.n,p:x.p};try{localStorage.dm_manual=JSON.stringify(names)}catch(err){}
 B[c]=Math.max(1,Math.round(+e.target.previousElementSibling.value)||1);save();document.getElementById('v').value='cart';document.getElementById('q').value='';draw();show();
};
var bin=Uint8Array.from(atob(window.UP_ITEMS),function(c){return c.charCodeAt(0)});
new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).json().then(function(a){
 master=a.map(function(r){return {c:r[0],g:r[1],n:r[2],a:r[3],p:+r[4]||0,s:norm(r.join(' '))}});show();
});
window.addManual();draw();
})();
