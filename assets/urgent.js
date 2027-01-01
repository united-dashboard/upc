/* Smart Urgent Demand: manual order built from the embedded item master */
(function(){
var KEY='up_manual_order',items=[],order={},q='',box;
try{order=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
function $(i){return document.getElementById(i)}
function esc(v){return String(v).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function norm(s){return String(s).toLowerCase().replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي')}
function save(){try{localStorage.setItem(KEY,JSON.stringify(order))}catch(e){}}
function find(){
 var w=norm(q).split(/\s+/).filter(Boolean);if(!w.length)return [];
 var out=[];for(var i=0;i<items.length&&out.length<40;i++){var x=items[i];if(w.every(function(t){return x.s.indexOf(t)>-1}))out.push(x)}
 return out;
}
function results(){
 var r=find();
 $('muR').innerHTML=!items.length?'<p>جاري تحميل الأصناف…</p>':!q.trim()?'<p>اكتب اسم الصنف (عربي أو إنجليزي) أو الكود أو امسح الباركود.</p>':!r.length?'<p>مفيش صنف مطابق.</p>':
 r.map(function(x){return '<div class="muI"><div><b dir="auto">'+esc(x.n)+'</b><span>'+esc(x.a)+'</span><small>'+esc(x.c)+' · '+esc(x.g)+' · '+esc(x.p)+' SAR</small></div><button data-add="'+esc(x.c)+'">'+(order[x.c]?'✓ '+order[x.c].qty:'+ إضافة')+'</button></div>'}).join('');
}
function list(){
 var k=Object.keys(order),total=k.reduce(function(s,c){return s+order[c].qty*(+order[c].p||0)},0);
 $('muN').textContent=k.length;$('muT').textContent=total.toLocaleString('en-US',{maximumFractionDigits:2});
 $('muL').innerHTML=!k.length?'<p>الطلبية فاضية.</p>':'<table><tr><th>الكود</th><th>الصنف</th><th>الكمية</th><th>السعر</th><th></th></tr>'+k.map(function(c){var o=order[c];return '<tr><td>'+esc(c)+'</td><td dir="ltr">'+esc(o.n)+'</td><td><input type="number" min="1" value="'+o.qty+'" data-qty="'+esc(c)+'"></td><td>'+esc(o.p)+'</td><td><button data-del="'+esc(c)+'">✕</button></td></tr>'}).join('')+'</table>';
}
function excel(){
 var k=Object.keys(order);if(!k.length)return;
 var ws=XLSX.utils.json_to_sheet(k.map(function(c){var o=order[c];return {Branch:$('muB').value,MaterialNumber:c,GTIN:o.g,Name:o.n,NativeName:o.a,Qty:o.qty,Price:+o.p||0}})),wb=XLSX.utils.book_new();
 XLSX.utils.book_append_sheet(wb,ws,'Urgent Order');XLSX.writeFile(wb,'Urgent_Order_'+new Date().toISOString().slice(0,10)+'.xlsx');
}
function rmsCsv(){
 var k=Object.keys(order);if(!k.length)return;
 var lines=['MaterialNo,Quantity,Notes'].concat(k.map(function(c){
  var mat=String(c).trim().replace(/^0+(?=.)/,'');
  return mat+','+(order[c].qty||1)+',';
 }));
 var blob=new Blob([lines.join('\r\n')],{type:'text/csv;charset=utf-8;'});
 var a=document.createElement('a');a.href=URL.createObjectURL(blob);
 a.download='RMS_Urgent_Order_'+new Date().toISOString().slice(0,10)+'.csv';a.click();
}
function load(){
 items=(window.UP_MI||[]).map(function(r){var p=r.p||'';return {c:r.c,g:r.g,n:r.n,a:r.a,p:p,s:norm(r.c+' '+r.g+' '+r.n+' '+r.a)}});results();
}
function build(){
 var st=document.createElement('style');
 st.textContent='#mu{position:fixed;inset:0;z-index:99990;overflow:auto;background:#f4f6fb;color:#23306e;font-family:Cairo,sans-serif;direction:rtl}#mu *{box-sizing:border-box;font-family:Cairo,sans-serif}#mu header{display:flex;justify-content:space-between;align-items:center;background:#23306e;color:#fff;padding:12px 18px;border-bottom:4px solid #f29420}#mu .muG{display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:14px;padding:14px}#mu section{background:#fff;border:1px solid #dbe3ef;border-radius:14px;padding:14px;min-width:0;overflow-x:auto}#mu input{border:1px solid #c9d4e6;border-radius:10px;padding:10px;font-size:16px;background:#fff;color:#23306e}#mu #muQ{width:100%}#mu button{border:0;border-radius:9px;padding:8px 14px;background:#14a08c;color:#fff;font-weight:800;cursor:pointer}#mu .muI{display:flex;justify-content:space-between;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid #e6ecf5}#mu .muI span,#mu .muI small{display:block;color:#5b688c}#mu table{width:100%;border-collapse:collapse;margin-top:8px}#mu th{background:#23306e;color:#fff;padding:8px}#mu td{padding:8px;border-bottom:1px solid #e6ecf5;font-weight:700}#mu td input{width:74px;padding:6px}#mu [data-del]{background:#c22a4a}';
 document.head.appendChild(st);
 box=document.createElement('div');box.id='mu';box.translate=false;
 box.innerHTML='<header><b>🚨 SMART URGENT DEMAND — طلبية يدوية</b><button id="muX">إغلاق</button></header><div class="muG"><section><h3>بحث في الأصناف</h3><input id="muQ" type="search" autocomplete="off" placeholder="اسم / كود / باركود"><div id="muR"></div></section><section><h3>الطلبية (<span id="muN"></span> صنف · <span id="muT"></span> SAR)</h3><label>الفرع <input id="muB" size="6"></label> <button id="muRms" style="background:#23306e">⬇ تصدير RMS (CSV)</button> <button id="muE">⬇ Excel</button> <button id="muC" style="background:#53657d">تفريغ</button><div id="muL"></div></section></div>';
 document.body.appendChild(box);
 /* the page stays as it is; the manual order is an extra feature opened by its own button */
 box.style.display='none';
 var open=document.createElement('button');open.type='button';open.id='muOpen';open.textContent='➕ طلبية يدوية';
 open.style.cssText='position:fixed;bottom:18px;left:18px;z-index:99980;background:#14a08c;color:#fff;border:0;border-radius:99px;padding:13px 22px;font:800 15px Cairo,sans-serif;box-shadow:0 8px 20px rgba(0,0,0,.25);cursor:pointer';
 open.onclick=function(){box.style.display='';list();results()};
 document.body.appendChild(open);
 $('muQ').addEventListener('input',function(e){q=e.target.value;results()});
 box.addEventListener('change',function(e){var c=e.target.dataset.qty;if(!c)return;order[c].qty=Math.max(1,Math.round(+e.target.value)||1);save();list();results()});
 box.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
  if(b.id==='muX'){box.style.display='none';return}
  if(b.id==='muE')return excel();
  if(b.id==='muRms')return rmsCsv();
  if(b.id==='muC'){if(b.textContent==='تفريغ'){b.textContent='اضغط للتأكيد';setTimeout(function(){b.textContent='تفريغ'},3000);return}order={};b.textContent='تفريغ'}
  var a=b.dataset.add,d=b.dataset.del;
  if(a){var x=items.filter(function(i){return i.c===a})[0];if(order[a])order[a].qty++;else order[a]={n:x.n,a:x.a,g:x.g,p:x.p,qty:1}}
  if(d)delete order[d];
  save();list();results();
 });
 list();results();load();
}
/* open only after the dashboard login */
var t=setInterval(function(){var d=$('dashboard');if(d&&d.classList.contains('show')){clearInterval(t);build()}},300);
})();
