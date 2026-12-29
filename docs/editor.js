'use strict';
const $=id=>document.getElementById(id);
const paths={
 edit:'M12 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6 M16 5l3 3 M10 14l1-4 7-7q1.4-1.4 3 0t0 3l-7 7z',
 download:'M12 3v12m-5-5 5 5 5-5 M4 15v4q0 2 2 2h12q2 0 2-2v-4',
 upload:'M12 16V3m-5 5 5-5 5 5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
 copy:'M9 8h10q2 0 2 2v9q0 2-2 2H9q-2 0-2-2v-9q0-2 2-2z M16 5q0-2-2-2H5Q3 3 3 5v9q0 2 2 2',
 folder:'M3 6q0-2 2-2h5l2 3h7q2 0 2 2v9q0 2-2 2H5q-2 0-2-2z M3 10h18',
 help:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0 M9.4 9a2.8 2.8 0 1 1 4.5 2.1Q12 12.3 12 14 M12 17v.15',
 x:'M6 6l12 12M18 6 6 18',crop:'M6 2v14q0 2 2 2h14M2 6h14q2 0 2 2v14',
 link:'M9 15l6-6M10 7l2.5-2.5a5 5 0 0 1 7 7L17 14M7 10l-2.5 2.5a5 5 0 1 0 7 7L14 17',
 external:'M14 3h7v7M21 3 11 13M10 5H5q-2 0-2 2v12q0 2 2 2h12q2 0 2-2v-5',
 eye:'M2 12q10-16 20 0-10 16-20 0z M15.3 12a3.3 3.3 0 1 1-6.6 0 3.3 3.3 0 1 1 6.6 0',
 reset:'M3.5 10a8.8 8.8 0 1 1 .8 7M3.5 4v6h6',moon:'M20.8 14.2A9.3 9.3 0 0 1 9.8 3.1a9.2 9.2 0 1 0 11 11.1z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
 image:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2 M3 18l7-7 5 5 2-2 4 4 M17 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M2 12h20 M12 2c-6 6-6 14 0 20 6-6 6-14 0-20',
 shield:'M12 2 4 5v7q0 6 8 10 8-4 8-10V5zM8.5 12l2.5 2.5 4.5-5',
 code:'M7 6l-6 6 6 6m10-12 6 6-6 6M14 3l-4 18'
};
const ico=n=>'<svg aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[n]+'"/></svg>';
document.querySelectorAll('[data-i]').forEach(el=>el.innerHTML=ico(el.dataset.i));
const base=$('art').getAttribute('src'),sample='https://example.com/';
const defaults=()=>({v:1,mode:'og',title:'沿著海岸線，慢慢旅行',desc:'搭上一班看得見海的列車，收藏東海岸的藍天、浪花和小站風景。',url:sample,label:'查看行程',color:'#008954',image:'',x:50,y:50,z:1});
let s=defaults(),timer,loading=0;
const esc=t=>String(t).replace(/[<>"'&]/g,k=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'})[k]);
const pickURL=str=>{try{if(!/^https?:\/\/[^/\s]/i.test(str.trim()))return null;const u=new URL(str.trim());return u.username||u.password?null:u}catch{return null}};
const https=str=>pickURL(str)?.protocol==='https:';
const keyFields=['title','desc','url','label'];
function toast(msg){clearTimeout(timer);let t=$('toast');t.textContent=msg;t.hidden=false;($('dlg').open?$('dlg'):document.body).appendChild(t);timer=setTimeout(()=>t.hidden=true,3600)}
const close=()=>$('dlg').close();
$('close').onclick=close;
$('dlg').addEventListener('close',()=>{loading++;if($('toast').parentNode===$('dlg')){$('toast').hidden=true;document.body.appendChild($('toast'))}});
$('dlg').addEventListener('click',e=>{if(e.target!==$('dlg'))return;let b=e.target.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close()});
function modal(title,markup){$('dlgTitle').textContent=title;$('body').innerHTML=markup;$('toast').hidden=true;if(!$('dlg').open)$('dlg').showModal();$('dlg').scrollTop=0}
function bottom(label,back='取消'){return '<div class="bottom"><button class="outlined" id="back">'+back+'</button><button class="green" id="go">'+label+'</button></div>'}
function choice(id,icon,title,desc){return '<button class="choice" id="'+id+'"><i>'+ico(icon)+'</i><span><b>'+title+'</b><small>'+desc+'</small></span></button>'}
function save(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),15000)}
function textSave(data,name){save(new Blob([data],{type:'application/json;charset=utf-8'}),name)}
async function copy(t){
 try{await navigator.clipboard.writeText(t)}
 catch{let temp=document.createElement('textarea');temp.value=t;temp.style.position='fixed';temp.style.top='0';temp.style.opacity='0';($('dlg').open?$('dlg'):document.body).appendChild(temp);temp.select();let ok=false;try{ok=document.execCommand('copy')}catch{}temp.remove();if(!ok){modal('請手動複製','<textarea class="code" id="manual" readonly></textarea>');$('manual').value=t;$('manual').select();return}}
 toast('已複製到剪貼簿')
}
function guard(fn){return async(...a)=>{try{await fn(...a)}catch(e){toast(e.message||'請再試一次')}}}
function foreground(hex){let c=hex.match(/\w\w/g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return c[0]*.2126+c[1]*.7152+c[2]*.0722>.2?'#101922':'#ffffff'}
function position(img,x=s.x,y=s.y,z=s.z){img.style.objectPosition=x+'% '+y+'%';img.style.transformOrigin=x+'% '+y+'%';img.style.transform='scale('+z+')'}
function updateDim(){const a=$('art');$('dim').textContent=(!s.image?'範例圖片':'本機圖片')+(a.naturalWidth?' · '+a.naturalWidth+' × '+a.naturalHeight:'')}
$('art').onload=updateDim;
const palette=['#008954','#3265d6','#8048ca','#da5338'];
$('swatches').innerHTML=palette.map((c,i)=>'<button data-color="'+c+'" style="background:'+c+'" aria-label="'+['松綠','海藍','紫羅蘭','珊瑚紅'][i]+'"></button>').join('')+'<input type="color" id="color" value="#263144" title="自訂顏色" aria-label="自訂顏色">';
$('swatches').onclick=e=>{if(e.target.dataset.color){s.color=e.target.dataset.color;render()}};
$('color').oninput=e=>{s.color=e.target.value;render()};
function render(){
 const u=pickURL(s.url),flex=s.mode==='flex';
 $('titleCount').textContent=s.title.length+' / 60';$('descCount').textContent=s.desc.length+' / 150';
 $('pt').textContent=s.title.trim()||'未命名圖卡';$('pd').textContent=s.desc.trim();$('pd').hidden=!s.desc.trim();$('domain').textContent=u?.hostname||'尚未填入網址';
 $('host').hidden=flex;$('card').classList.toggle('flex',flex);$('cta').hidden=!flex||!s.label.trim();$('cta').textContent=s.label.trim();$('cta').style.backgroundColor=s.color;$('cta').style.color=foreground(s.color);
 $('flexOptions').hidden=!flex;
 $('url').setAttribute('aria-invalid',String(!u&&!!s.url.trim()));$('urlMsg').classList.toggle('error',!u&&!!s.url.trim());
 $('urlMsg').textContent=!u?(s.url.trim()?'請輸入完整的 http:// 或 https:// 網址':'可以先製作圖片，分享前再填入網址。'):u.host==='example.com'?'這是示範網址，分享前請換成你的網頁。':'';
 $('modes').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===s.mode)));
 $('swatches').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.color===s.color)));
 $('color').classList.toggle('on',!palette.includes(s.color));if(!palette.includes(s.color))$('color').value=s.color;
 $('copy').querySelector('span').textContent=flex?'複製 JSON':'複製網址';
 $('share').querySelector('span').textContent=flex?'匯出 Flex':'分享到 LINE';
 $('share').querySelector('svg').style.display=flex?'none':'block';
 $('hint').textContent=flex?'原生圖卡需要透過 LIFF 或 Messaging API 傳送。':'分享會送出網址，LINE 會從該網頁讀取圖片和文字。';
 position($('art'));
}
function fill(){keyFields.forEach(k=>$(k).value=s[k]);$('art').src=$('thumb').src=s.image||base;updateDim();render()}
keyFields.forEach(id=>$(id).oninput=()=>{s[id]=$(id).value;render()});
$('url').onfocus=()=>{if(s.url===sample)$('url').select()};
$('modes').onclick=e=>{if(e.target.dataset.mode){s.mode=e.target.dataset.mode;render()}};
$('tone').onclick=()=>{const dark=$('sky').classList.toggle('dark');$('tone').innerHTML='<i>'+ico(dark?'sun':'moon')+'</i>';$('tone').title=dark?'切換淺色背景':'切換深色背景';$('tone').setAttribute('aria-label',$('tone').title)};
function urlReady(){let u=pickURL(s.url);if(!u||u.host==='example.com'){if($('dlg').open)close();$('url').focus();$('url').select();toast('請先填入你想分享的網頁網址');return null}return u.href}
$('testLink').onclick=$('cta').onclick=()=>{let u=pickURL(s.url);if(!u){urlReady();return}window.open(u.href,'_blank','noopener,noreferrer')};
function confirmReplace(name,desc,action,run){modal(name,'<p>'+desc+'</p>'+bottom(action));$('back').onclick=close;$('go').onclick=()=>{loading++;close();run()} }
$('reset').onclick=()=>confirmReplace('重設圖卡？','目前的修改會被清除，並還原成海岸列車範例。','還原範例',()=>{s=defaults();fill()});
function decode(src){return new Promise((res,rej)=>{let i=new Image();i.referrerPolicy='no-referrer';if(/^https:/.test(src))i.crossOrigin='anonymous';i.onload=()=>i.naturalWidth*i.naturalHeight>50000000?rej(Error('解析度過高，請使用 5,000 萬像素以內的圖片。')):res(i);i.onerror=()=>rej(Error('無法讀取圖片。請改用本機檔案，或確認圖片網址允許跨來源讀取。'));i.src=src})}
function readImage(file){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(Error('無法讀取檔案'));r.readAsDataURL(file)})}
async function setImage(src){
 const idx=++loading;let img=await decode(src);if(idx!==loading)return;
 if(src.startsWith('https:')){const cn=document.createElement('canvas');let scale=Math.min(1,3000/Math.max(img.width,img.height));cn.width=Math.round(img.width*scale);cn.height=Math.round(img.height*scale);if(!cn.width||!cn.height)throw Error('圖片尺寸不適用');let ctx=cn.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,cn.width,cn.height);ctx.drawImage(img,0,0,cn.width,cn.height);src=cn.toDataURL('image/jpeg',.94);if(src.length>14000000)throw Error('圖片過大，請縮小後再試')}
 Object.assign(s,{image:src,x:50,y:50,z:1});fill();if($('dlg').open)close()
}
const upload=guard(async file=>{if(!file)return;if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>10485760)throw Error('請選用 10 MB 以內的 JPG、PNG 或 WebP。');await setImage(await readImage(file))});
$('pick').onclick=()=>$('file').click();
$('file').onchange=e=>{upload(e.target.files[0]);e.target.value=''};
['dragover','dragenter','dragleave','drop'].forEach(ev=>$('drop').addEventListener(ev,e=>{e.preventDefault();$('drop').classList.toggle('over',ev==='dragover'||ev==='dragenter');if(ev==='drop')upload(e.dataTransfer.files[0])}));
document.addEventListener('paste',e=>{if(!$('dlg').open&&e.clipboardData.files.length){e.preventDefault();upload(e.clipboardData.files[0])}});
$('urlOpen').onclick=()=>{
 modal('從網址匯入封面','<label for="src">公開的 HTTPS 圖片網址</label><input id="src" type="url" placeholder="https://…/cover.jpg"><p class="note">瀏覽器會向該網站讀取圖片。若對方禁止跨來源讀取，請先下載圖片，再從本機選取。</p><p id="err" class="error"></p>'+bottom('載入圖片'));
 $('src').focus();$('back').onclick=()=>{loading++;close()};$('go').onclick=async()=>{let src=$('src').value.trim();if(!https(src)){$('err').textContent='需要完整的 HTTPS 圖片網址。';return}const btn=$('go');btn.disabled=true;btn.textContent='載入中…';try{await setImage(pickURL(src).href)}catch(e){if($('err'))$('err').textContent=e.message}finally{btn.disabled=false;btn.textContent='載入圖片'}};
};
$('crop').onclick=()=>{
 modal('調整封面裁切','<div id="cropFrame"><img alt="裁切範圍" id="cropArt"></div><label for="z">縮放</label><input type="range" min="100" max="350" id="z"><label for="x">水平位置</label><input type="range" min="0" max="100" id="x"><label for="y">垂直位置</label><input type="range" min="0" max="100" id="y"><p class="note">放大後可以水平或垂直移動取景範圍。</p>'+bottom('套用裁切'));
 $('cropArt').src=$('art').src;
 function sync(){position($('cropArt'),+$('x').value,+$('y').value,+$('z').value/100)}
 for(let k of ['x','y','z']){$(k).value=s[k]*(k==='z'?100:1);$(k).oninput=sync}sync();
 $('back').onclick=close;$('go').onclick=()=>{Object.assign(s,{x:+$('x').value,y:+$('y').value,z:+$('z').value/100});close();render()}
};
fill();
