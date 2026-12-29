
$('draft').onclick=()=>{
 modal('管理草稿',choice('saveDraft','download','儲存草稿','下載包含封面、文字和裁切設定的 JSON 檔。')+choice('readDraft','folder','載入草稿','選取先前儲存的圖卡草稿，取代目前的內容。')+choice('clearDraft','edit','新增空白圖卡','清空文字與網址，保留範例封面供你替換。'));
 $('saveDraft').onclick=()=>{textSave(JSON.stringify(s),'card-draft.json');close()};
 $('readDraft').onclick=()=>$('loadFile').click();
 $('clearDraft').onclick=()=>confirmReplace('新增空白圖卡？','未儲存的變更將會遺失。','新增',()=>{s={...defaults(),title:'',desc:'',label:'瞭解更多',url:''};fill();$('title').focus()})
};
$('loadFile').onchange=guard(async e=>{
 let f=e.target.files[0];e.target.value='';if(!f)return;
 if(f.size>15*1024*1024)throw Error('草稿超過 15 MB。');
 let d;try{d=JSON.parse(await f.text())}catch{}
 if(!d||d.v!==1||!['og','flex'].includes(d.mode)||keyFields.some(k=>typeof d[k]!=='string'||d[k].length>({title:60,desc:150,url:10000,label:20})[k])||typeof d.color!=='string'||!/^#[a-f0-9]{6}$/i.test(d.color)||typeof d.image!=='string'||(d.image&&!/^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/]+=*$/.test(d.image))||['x','y','z'].some(k=>!Number.isFinite(d[k])||d[k]<(k==='z'?1:0)||d[k]>(k==='z'?3.5:100)))throw Error('草稿格式不符，請選取這個工具儲存的 JSON。');
 if(d.image)await decode(d.image);
 s=Object.fromEntries(Object.keys(defaults()).map(k=>[k,d[k]]));fill();close();toast('已載入圖卡草稿')
});
function drawCover(w){
 const c=document.createElement('canvas'),h=Math.round(w*630/1200);c.width=w;c.height=h;
 const g=c.getContext('2d'),img=$('art'),iw=img.naturalWidth,ih=img.naturalHeight;
 if(!iw||!ih)throw Error('封面圖片尚未載入完成。');
 const r=Math.max(w/iw,h/ih)*s.z,dw=iw*r,dh=ih*r;
 g.imageSmoothingQuality='high';g.fillStyle='#ffffff';g.fillRect(0,0,w,h);
 g.drawImage(img,(w-dw)*s.x/100,(h-dh)*s.y/100,dw,dh);return c
}
function blob(c,type='image/jpeg'){return new Promise((ok,fail)=>c.toBlob(b=>b?ok(b):fail(Error('無法產生圖片，請換一張再試。')),type,.93))}
function pngCard(){
 const cover=drawCover(1200),c=document.createElement('canvas');c.width=1200;
 const g=c.getContext('2d'),flex=s.mode==='flex',pad=72;
 const f=(sz,b=false)=>(b?'700 ':'400 ')+sz+'px -apple-system, "Segoe UI", "PingFang TC", "Microsoft JhengHei", "Noto Sans CJK TC", sans-serif';
 const split=(str,font,w)=>{
  g.font=font;let lines=[];
  for(let p of str.split('\n')){
   let l='';const units=typeof Intl.Segmenter==='function'?Array.from(new Intl.Segmenter('zh-TW',{granularity:'grapheme'}).segment(p),x=>x.segment):[...p];
   for(let x of units){if(l&&g.measureText(l+x).width>w){lines.push(l);l=''}l+=x}
   lines.push(l)
  }
  return lines
 };
 const title=split(s.title.trim()||'未命名圖卡',f(68,true),1056);
 const desc=s.desc.trim()?split(s.desc.trim(),f(51),1056):[];
 const showLabel=flex&&s.label.trim(),domain=pickURL(s.url)?.hostname;
 const end=showLabel?203:(!flex&&domain?108:0);
 c.height=630+60+title.length*93+(desc.length?23+desc.length*79:0)+end+52;
 g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.drawImage(cover,0,0);g.textBaseline='middle';
 let y=690;
 function lines(arr,ft,h,color){g.fillStyle=color;g.font=ft;for(let line of arr){g.fillText(line,pad,y+h/2,1056);y+=h}}
 lines(title,f(68,true),93,'#16202a');if(desc.length){y+=23;lines(desc,f(51),79,'#646e7b')}
 if(showLabel){y+=53;g.fillStyle=s.color;g.beginPath();if(g.roundRect)g.roundRect(pad,y,1056,150,30);else g.rect(pad,y,1056,150);g.fill();g.textAlign='center';g.fillStyle=foreground(s.color);g.font=f(54,true);g.fillText(s.label.trim(),600,y+75,978)}
 else if(!flex&&domain){g.font=f(46);g.fillStyle='#75818e';g.fillText(domain,pad,y+74,1056)}
 return c
}
function tags(title,desc,img){
 return [['title',title],['description',desc.replace(/\s+/g,' ')],['image',img]].map(([k,v])=>'<meta property="og:'+k+'" content="'+esc(v)+'">').join('\n')
}
function flexObj(uri,img){
 const act={type:'uri',uri},arr=[{type:'text',text:s.title.trim()||'未命名圖卡',weight:'bold',size:'xl',wrap:true,color:'#16202A'}];
 if(s.desc.trim())arr.push({type:'text',text:s.desc.trim(),wrap:true,margin:'sm',color:'#66707C',size:'sm'});
 if(s.label.trim())arr.push({type:'button',style:'primary',color:s.color,margin:'lg',action:{...act,label:s.label.trim()}});
 return {type:'flex',altText:s.title.trim()||'分享連結',contents:{type:'bubble',hero:{type:'image',size:'full',aspectRatio:'40:21',aspectMode:'cover',url:img,action:act},body:{type:'box',layout:'vertical',backgroundColor:'#FFFFFF',contents:arr}}}
}
function landing(url,img,meta){
 return '<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(s.title)+'</title>\n'+meta+
 '\n<style>*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f2f5f7;color:#192637;padding:20px;font:17px/1.65 system-ui,sans-serif}article{background:white;border-radius:20px;overflow:hidden;width:min(580px,100%);box-shadow:0 8px 27px #162b4513}img{width:100%;display:block}h1,p{margin:18px 24px;overflow-wrap:anywhere}h1{font-size:25px;line-height:1.4}p{white-space:pre-line}a{display:block;background:#008954;color:white;margin:25px 24px;padding:12px;text-align:center;text-decoration:none;border-radius:12px;overflow-wrap:anywhere}</style></head><body><article>'+
 '<img alt="" src="'+esc(img)+'"><h1>'+esc(s.title)+'</h1><p>'+esc(s.desc)+'</p><a rel="noopener noreferrer" href="'+esc(url)+'">前往 '+esc(new URL(url).hostname)+'</a></article></body></html>'
}
function openExport(){
 modal('匯出圖卡',choice('png','image','完整圖卡 PNG','包含圖片和文字，適合直接傳圖。圖片本身沒有連結。')+choice('ogZip','globe','網頁連結預覽 · Open Graph','下載 1200 × 630 封面和網頁標籤，或建立獨立分享頁。')+choice('flexZip','code','LINE Flex 圖卡','匯出可點擊的 JSON、封面與 LIFF 分享範例。')+choice('jpeg','crop','僅下載裁切後的封面','JPG · 1200 × 630 像素'));
 $('png').onclick=guard(async()=>{save(await blob(pngCard(),'image/png'),'line-card.png');close()});
 $('jpeg').onclick=guard(async()=>{save(await blob(drawCover(1200)),'line-cover.jpg');close()});
 $('ogZip').onclick=()=>openKit('og');$('flexZip').onclick=()=>{s.mode='flex';render();openKit('flex')}
}
$('export').onclick=openExport;
function sender(id,obj){
 const data=JSON.stringify(obj).replaceAll('<','\\u003c');
 return '<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width,initial-scale=1"><title>分享圖卡</title><style>body{background:#f2f6f5;font:16px/1.6 system-ui;margin:24px}main{margin:auto;max-width:420px;background:white;border-radius:20px;overflow:hidden}h1,p{margin:17px 20px;overflow-wrap:anywhere}h1{font-size:22px}img{display:block;width:100%}button{background:#008954;color:white;border:0;border-radius:10px;padding:14px;font:inherit;display:block;width:calc(100% - 40px);margin:20px}button:disabled{opacity:.55}</style></head><body><main><img alt="" src="flex-cover.jpg"><h1>'+esc(obj.altText)+'</h1><p>'+esc(s.desc)+'</p><button id="send" disabled>分享到 LINE</button><p id="status">請透過 LINE 開啟 LIFF 網址。</p></main><script src="https://static.line-scdn.net/liff/edge/2/sdk.js"><\/script><script>\n'+
 'const liffId="'+id+'";\nconst message='+data+';\n'+
 "const btn=document.getElementById('send'), note=document.getElementById('status');\n"+
 "(async()=>{try{if(!liffId){note.textContent='請先設定 LIFF ID。';return}await liff.init({liffId,withLoginOnExternalBrowser:false});if(!liff.isInClient()||!liff.isLoggedIn()){note.textContent='請在手機 LINE 內開啟 https://liff.line.me/'+liffId;return}if(!liff.isApiAvailable('shareTargetPicker')){note.textContent='請確認 LINE 版本與 shareTargetPicker 設定。';return}note.textContent='選擇好友或一般群組後才會分享。';btn.disabled=false;btn.onclick=async()=>{btn.disabled=true;try{const r=await liff.shareTargetPicker([message]);note.textContent=r?.status==='success'?'已送出':'未確認送出，請查看聊天室。'}catch{note.textContent='無法分享，請檢查 LIFF 設定與圖片網址。'}finally{btn.disabled=false}}}catch{note.textContent='無法啟動，請檢查 LIFF ID、網路與 Endpoint URL。'}})();<\/script></body></html>"
}
function openKit(mode,selectCode=false){
 const flex=mode==='flex',url=pickURL(s.url)?.href;
 if(!url||!s.title.trim()){close();if(!s.title.trim()){$('title').focus();toast('請填入圖卡標題')}else urlReady();return}
 const file=flex?'flex-cover.jpg':'line-cover.jpg',w=flex?1000:1200;
 modal(flex?'匯出 Flex 圖卡':'設定網頁連結預覽',
  (flex?'<p>請把封面放到下方填寫的 HTTPS 網址。JSON 可供程式傳送，測試排版時請只貼上 contents。</p>':
   '<p>把封面放到指定網址，並將以下標籤放進目標網頁的 &lt;head&gt;。更新網站後，貼網址到 LINE 即可。</p><div class="seg" id="kind"><button data-type="existing" aria-pressed="true">整合現有網頁</button><button data-type="new" aria-pressed="false">另建分享頁</button></div><div id="landingSetup" hidden><label for="pageUrl">分享頁的公開網址</label><input type="url" id="pageUrl" placeholder="https://your-site.com/share/"><p class="note">解壓縮後將資料夾部署到這個網址，再分享這個網址。訪客按頁面上的按鈕可前往目標網站。</p></div>')+
  '<label for="imgUrl">封面部署網址</label><input type="url" id="imgUrl" spellcheck="false">'+
  (flex?'<label for="liffID">LIFF ID（選填）</label><input id="liffID" placeholder="只匯出 JSON 時可留空"><p class="note">填入後會附上 LIFF 分享頁。請勿填入 Channel Secret 或 Token。</p>':'')+
  '<label for="snippet">'+(flex?'Flex Message JSON':'Open Graph 標籤')+'</label><textarea class="code" id="snippet" readonly spellcheck="false"></textarea><div id="warn" class="note"></div><div class="bottom"><button id="return" class="flat">返回</button><button class="outlined" id="copyCode">複製'+(flex?' JSON':'標籤')+'</button><button id="kit" class="green">下載 ZIP</button></div>');
 let hasPage=false,code='',img='',page='';
 function upd(){
  let input=$('imgUrl').value.trim(),uri=pickURL(input);img=uri?.href||'';
  let hint='',bad=false;
  page=hasPage?pickURL($('pageUrl').value)?.href:url;
  if(hasPage&&(!page||!https(page)||page===url||(!new URL(page).pathname.endsWith('/')&&!new URL(page).pathname.endsWith('/index.html')))){bad=true;hint='請填入不同於目標網址的 HTTPS 路徑，以 / 或 /index.html 結尾。'}
  else if(!https(input)||img.length>2000){bad=true;hint='需要有效的 HTTPS 封面網址，長度最多 2,000 字元。'}
  else if(flex&&url.length>10000){bad=true;hint='目標網址過長，請使用較短的網址。'}
  else if(flex&&$('liffID').value.trim()&&!/^\d{4,15}-[A-Za-z0-9_-]{3,64}$/.test($('liffID').value.trim())){bad=true;hint='請確認 LIFF ID 的格式。'}
  else if(new URL(url).host==='example.com'||new URL(img).host==='example.com')hint='目前使用示範網址。正式部署前請換成你自己的網址。';
  else hint='下載後仍需把檔案放到網站。此工具不會自動上傳。';
  code=bad?'':flex?JSON.stringify(flexObj(url,img),null,2):tags(s.title.trim(),s.desc.trim(),img);
  $('warn').textContent=hint;$('warn').classList.toggle('error',bad);$('snippet').value=code;$('kit').disabled=$('copyCode').disabled=bad
 }
 function defaultImg(){
  let u=hasPage?pickURL($('pageUrl').value):new URL(url);
  if(u)u.protocol='https:';
  $('imgUrl').value=u?new URL(file,u).href:'';upd()
 }
 $('imgUrl').oninput=upd;
 if(!flex){$('pageUrl').oninput=defaultImg;$('kind').onclick=e=>{if(!e.target.dataset.type)return;hasPage=e.target.dataset.type==='new';$('landingSetup').hidden=!hasPage;$('imgUrl').readOnly=hasPage;$('kind').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.type==='new')===hasPage)));defaultImg()}}
 else $('liffID').oninput=upd;
 defaultImg();
 $('return').onclick=openExport;$('copyCode').onclick=()=>copy(code);if(selectCode){$('snippet').select()}
 $('kit').onclick=guard(async()=>{
  upd();if(!code)return;
  const files={[file]:await blob(drawCover(w))},note='網站部署後請確認封面可以公開存取，無須登入。\n封面網址：'+img+'\n目標網頁：'+url+'\n';
  if(flex){
    files['flex.json']=code;files['simulator.json']=JSON.stringify(JSON.parse(code).contents,null,2);
    const id=$('liffID').value.trim();
    if(id)files['share.html']=sender(id,JSON.parse(code));
    files['README.txt']=note+'\n1. 先把 flex-cover.jpg 上傳到上方的封面網址。\n2. 可在 https://developers.line.biz/flex-simulator/ 的 View as JSON 貼上 simulator.json 做排版測試。flex.json 是完整訊息物件。\n'+(id?'3. 將 share.html 和 flex-cover.jpg 放在同一個 HTTPS 資料夾。將 LINE Login 頻道的 LIFF Endpoint URL 指向 share.html，並啟用 shareTargetPicker。\n4. 在手機 LINE 中開啟 https://liff.line.me/'+id+' ，再自行選擇收件人。首次使用可能需要 LINE 授權。分享對象不含 LINE 社群。\n':'若要附帶分享頁，請回編輯器填入 LIFF ID 後再匯出。')+'\n'
  }else{
    files['og-tags.html']=code;
    if(hasPage)files['index.html']=landing(url,file,code);
    files['README.txt']=note+(hasPage?'\n解壓縮後將 index.html 與 line-cover.jpg 放在同一個公開目錄，分享此頁：'+page+'\n訪客可從分享頁點擊按鈕前往目標網站。':'\n1. 將 line-cover.jpg 放到上方的封面網址。\n2. 用文字編輯器開啟 og-tags.html，複製內容到目標網頁初始 HTML 的 <head>，取代舊的同名標籤。\n3. 發布網頁後，在 LINE 貼上目標網址。')+'\nLINE 可能快取舊預覽，實際顯示由各裝置決定。'
  }
  save(await makeZip(files),flex?'line-flex.zip':hasPage?'share-page.zip':'line-preview.zip');close()
 })
}

$('copy').onclick=()=>{if(s.mode==='flex'){if(!pickURL(s.url)||!s.title.trim()){openKit('flex');return}let u=pickURL(s.url);u.protocol='https:';if(s.url.length>10000||new URL('flex-cover.jpg',u).href.length>2000){openKit('flex');return}
 copy(JSON.stringify(flexObj(pickURL(s.url).href,new URL('flex-cover.jpg',u).href),null,2));$('hint').textContent='JSON 預設使用目標網頁同目錄下的 flex-cover.jpg，可在「匯出 Flex」修改。';return}
 const url=urlReady();if(url)copy(url)};
$('share').onclick=()=>{
 if(s.mode==='flex'){openKit('flex');return}
 const link=urlReady();if(!link)return;
 modal('分享到 LINE','<p>這次會分享以下網址。LINE 會讀取網站已發布的封面和文字，編輯器中的修改需要先部署才會出現。</p><p id="sending" dir="auto"></p>'+bottom('開啟 LINE','先匯出網頁設定'));
 $('sending').textContent=link;$('back').onclick=()=>openKit('og');
 $('go').onclick=()=>{const a=document.createElement('a');a.href='https://line.me/R/share?text='+encodeURIComponent(link);a.target='_blank';a.rel='noopener noreferrer';document.body.appendChild(a);a.click();a.remove();close()}
};
$('help').onclick=()=>{
 modal('如何分享圖卡？','<h3>想讓朋友點圖開啟網站</h3><p>選「連結預覽」，填入網站網址。從「匯出圖卡」選「網頁連結預覽」，把 JPG 和 Open Graph 標籤放進網站，再分享網址。若無法修改目標網站，可以另建分享頁，放到自己的公開空間。</p><h3>只需要傳一張圖</h3><p>選「匯出圖卡」中的「完整圖卡 PNG」，直接把圖片貼進聊天室。圖片內的文字或按鈕無法點擊，網址可以另外貼上。</p><h3>想在訊息中加入可點擊的按鈕</h3><p>切到「Flex 圖卡」後設定按鈕。下載 ZIP 可取得 JSON 和封面。填入 LIFF ID 會附上可部署的分享頁。在手機 LINE 內開啟 LIFF 網址可沿用登入狀態，首次可能要授權。</p><h3>隱私與儲存</h3><p>編輯器不需要帳號，不會替你上傳或自動儲存。從網址載入圖片時會連到該圖片網站。關閉前可從「草稿」下載備份。預覽是排版示意，LINE 裝置設定和快取可能影響實際顯示。</p><div class="bottom"><button id="done" class="green">知道了</button></div>');
 $('done').onclick=close
};
