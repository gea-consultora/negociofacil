"use strict";
/* Generador mínimo de PDF (Carta) sin librerías: texto Helvetica, rectángulos, líneas e imágenes JPEG. */
const PDFW={
H:[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584],
B:[278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584]
};
function pdfClean(s){
  s=String(s==null?'':s).replace(/[‐-―]/g,'-').replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/…/g,'...').replace(/[ ]/g,' ').replace(/•/g,'-');
  let o='';for(const ch of s){const c=ch.charCodeAt(0);o+=(c>=32&&c<=126)||(c>=161&&c<=255)||c===10?ch:(c<32?' ':'?')}
  return o;
}
function pdfW(s,size,bold){
  const T=bold?PDFW.B:PDFW.H;let w=0;
  for(const ch of s){let c=ch.charCodeAt(0);
    if(c>126||c<32){const b=ch.normalize('NFD').charCodeAt(0);c=(b>=32&&b<=126)?b:110}
    w+=T[c-32]||556}
  return w*size/1000;
}
function hexRgb(h){h=String(h||'#000').replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');const n=parseInt(h,16)||0;return[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]}
class Pdf{
  constructor(opt){
    this.W=612;this.H=792;this.M=44;this.pages=[];this.imgs=[];this.opt=opt||{};
    this.c1=this.opt.c1||'#0f6b4f';this.c2=this.opt.c2||'#e3f3ec';
    this.logo=this.opt.logo||null; // {bytes,w,h}
    this.newPage();
  }
  newPage(){this.ops=[];this.pages.push(this.ops);this.y=this.M;if(this.opt.header)this.opt.header(this,this.pages.length);(this.hdrN||(this.hdrN=[])).push(this.ops.length)}
  col(h,st){const c=hexRgb(h);return c.map(v=>v.toFixed(3)).join(' ')+(st?' RG':' rg')}
  rect(x,y,w,h,fill){this.ops.push('q '+this.col(fill)+' '+x.toFixed(1)+' '+(this.H-y-h).toFixed(1)+' '+w.toFixed(1)+' '+h.toFixed(1)+' re f Q')}
  box(x,y,w,h,color,wd){this.ops.push('q '+this.col(color||'#555555',1)+' '+(wd||.7)+' w '+x.toFixed(1)+' '+(this.H-y-h).toFixed(1)+' '+w.toFixed(1)+' '+h.toFixed(1)+' re S Q')}
  path(d,o){ // d en coordenadas "desde arriba": m/l/c con y invertida aquí; o={stroke,fill,w}
    o=o||{};const Y=v=>(this.H-v).toFixed(1);
    const t=d.replace(/([mlc]) ([^mlcz]*)/g,(m,k,a)=>{const n=a.trim().split(/\s+/).map(Number),r=[];for(let i=0;i<n.length;i+=2){r.push(n[i].toFixed(1),Y(n[i+1]))}return r.join(' ')+' '+k+' '}).replace(/\bz\b/g,'h');
    this.ops.push('q '+(o.stroke?this.col(o.stroke,1)+' ':'')+(o.fill?this.col(o.fill)+' ':'')+(o.w||.7)+' w '+t.trim()+' '+(o.fill&&o.stroke?'B':o.fill?'f':'S')+' Q');
  }
  rrect(x,y,w,h,r,o){if(Math.min(w,h)>12)r=Math.min(r,3);r=Math.min(r,w/2,h/2);const k=r*0.4477;
    this.path('m '+(x+r)+' '+y+' l '+(x+w-r)+' '+y+' c '+(x+w-k)+' '+y+' '+(x+w)+' '+(y+k)+' '+(x+w)+' '+(y+r)+' l '+(x+w)+' '+(y+h-r)+' c '+(x+w)+' '+(y+h-k)+' '+(x+w-k)+' '+(y+h)+' '+(x+w-r)+' '+(y+h)+' l '+(x+r)+' '+(y+h)+' c '+(x+k)+' '+(y+h)+' '+x+' '+(y+h-k)+' '+x+' '+(y+h-r)+' l '+x+' '+(y+r)+' c '+x+' '+(y+k)+' '+(x+k)+' '+y+' '+(x+r)+' '+y+' z',o)}
  circle(cx,cy,r,o){const k=r*0.5523;this.path('m '+(cx+r)+' '+cy+' c '+(cx+r)+' '+(cy+k)+' '+(cx+k)+' '+(cy+r)+' '+cx+' '+(cy+r)+' c '+(cx-k)+' '+(cy+r)+' '+(cx-r)+' '+(cy+k)+' '+(cx-r)+' '+cy+' c '+(cx-r)+' '+(cy-k)+' '+(cx-k)+' '+(cy-r)+' '+cx+' '+(cy-r)+' c '+(cx+k)+' '+(cy-r)+' '+(cx+r)+' '+(cy-k)+' '+(cx+r)+' '+cy+' z',o)}
  line(x1,y1,x2,y2,color,wd){this.ops.push('q '+this.col(color||'#cccccc',1)+' '+(wd||.6)+' w '+x1.toFixed(1)+' '+(this.H-y1).toFixed(1)+' m '+x2.toFixed(1)+' '+(this.H-y2).toFixed(1)+' l S Q')}
  text(s,x,y,o){ // y = línea base desde arriba
    o=o||{};const size=o.size||10,bold=!!o.bold;s=pdfClean(s);
    if(o.align==='right')x-=pdfW(s,size,bold);else if(o.align==='center')x-=pdfW(s,size,bold)/2;
    const esc=s.replace(/\\/g,'\\\\').replace(/\(/g,'\\(').replace(/\)/g,'\\)');
    this.ops.push('BT '+this.col(o.color||'#111111')+' /'+(bold?'F2':'F1')+' '+size+' Tf '+x.toFixed(1)+' '+(this.H-y).toFixed(1)+' Td ('+esc+') Tj ET');
  }
  wrap(s,w,size,bold){
    const out=[];
    for(const para of pdfClean(s).split('\n')){
      let cur='';
      for(const word of para.split(' ')){
        const t=cur?cur+' '+word:word;
        if(pdfW(t,size,bold)<=w||!cur)cur=t;else{out.push(cur);cur=word}
      }
      out.push(cur);
    }
    return out;
  }
  need(h){if(this.y+h>this.H-this.M-24)this.newPage()}
  para(s,o){ // párrafo con ajuste de línea desde this.y
    o=o||{};const size=o.size||10,lh=o.lh||size*1.35,x=o.x==null?this.M:o.x,w=o.w||this.W-this.M-x;
    for(const ln of this.wrap(s,w,size,o.bold)){this.need(lh);this.y+=lh;this.text(ln,x,this.y-lh*0.25,{size,bold:o.bold,color:o.color});}
  }
  gap(n){this.y+=n}
  image(img,x,y,w,h){ // img={bytes,w,h}
    let i=this.imgs.indexOf(img);if(i<0){this.imgs.push(img);i=this.imgs.length-1}
    this.ops.push('q '+w.toFixed(1)+' 0 0 '+h.toFixed(1)+' '+x.toFixed(1)+' '+(this.H-y-h).toFixed(1)+' cm /Im'+i+' Do Q');
  }
  /* Opción «Imprimir en una sola hoja»: apila las páginas una tras otra y reduce todo para que quepa en una sola.
     La altura útil de cada página se mide sobre su propio contenido (sin el pie de marca ni los márgenes vacíos). */
  _extent(ops){
    // altura (desde arriba) hasta donde llega el contenido; lo que queda en la franja inferior (pie de marca) no cuenta
    let mn=this.H;const N='(-?[\\d.]+)';
    const R=[[new RegExp(N+' '+N+' Td'),2,-3],[new RegExp(N+' '+N+' '+N+' '+N+' re'),2,0],[new RegExp(N+' '+N+' '+N+' '+N+' '+N+' '+N+' cm'),6,0],[new RegExp(N+' '+N+' l S'),2,0]];
    for(const o of ops){for(const [rx,g,d] of R){const m=o.match(rx);if(m){const y=+m[g]+d;if(y>=30)mn=Math.min(mn,y);break}}}
    return this.H-mn;
  }
  _fold(){
    const N=this.pages.length;if(N<2)return;
    const H=this.H,W=this.W,M=this.M;
    const ext=this.pages.map(o=>this._extent(o));
    let acc=0;const off=[];
    for(let i=0;i<N;i++){const t=i===0?0:M;off.push(acc-t);acc+=ext[i]-t+(i<N-1?4:0)}
    const sc=Math.min(1,(H-M/2)/(acc+8));
    if(sc<0.5)return;   // quedaría ilegible: se deja en varias páginas
    const keep=o=>{const m=o.match(/(-?[\d.]+) (-?[\d.]+) Td/);if(m&&+m[2]<30)return false;return !/ 0\.0 0\.0 \d+\.0 26\.0 re f Q$/.test(o)};
    const out=this.pages.map((ops,i)=>'q '+sc.toFixed(4)+' 0 0 '+sc.toFixed(4)+' '+((W-W*sc)/2).toFixed(2)+' '+(H-H*sc-off[i]*sc).toFixed(2)+' cm\n'+(i===0?ops:ops.slice(this.hdrN[i]||0)).filter(keep).join('\n')+'\nQ');
    this.pages=[out];this.ops=out;this._folded=sc;
  }
  build(){
    try{if(!this._folded&&this.pages.length>1&&typeof S!=='undefined'&&S&&S.biz&&S.biz.una1&&!this.opt.noFold)this._fold()}catch(e){console.error(e)}
    const enc=new TextEncoder(),chunks=[],offs=[];let len=0;
    const raw=s=>{const b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i)&255;return b};
    const push=b=>{chunks.push(b);len+=b.length};
    const obj=(n,body)=>{offs[n]=len;push(raw(n+' 0 obj\n'));if(typeof body==='string')push(raw(body));else body.forEach(p=>push(typeof p==='string'?raw(p):p));push(raw('\nendobj\n'))};
    const np=this.pages.length,ni=this.imgs.length;
    // ids: 1 catálogo, 2 páginas, 3 F1, 4 F2, 5..5+ni-1 imágenes, luego (página, contenido) por página
    const imgBase=5,pgBase=imgBase+ni;
    push(raw('%PDF-1.4\n'));
    obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
    obj(2,'<< /Type /Pages /Count '+np+' /Kids ['+this.pages.map((_,i)=>(pgBase+i*2)+' 0 R').join(' ')+'] >>');
    obj(3,'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    obj(4,'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
    const smBase=pgBase+np*2;let smN=0;const smId=[];
    this.imgs.forEach((im,i)=>{if(im.alpha){smId[i]=smBase+smN++}});
    this.imgs.forEach((im,i)=>{
      const f=im.flate!==undefined?(im.flate?' /Filter /FlateDecode':''):' /Filter /DCTDecode';
      obj(imgBase+i,['<< /Type /XObject /Subtype /Image /Width '+im.w+' /Height '+im.h+' /ColorSpace /DeviceRGB /BitsPerComponent 8'+f+(smId[i]?' /SMask '+smId[i]+' 0 R':'')+' /Length '+im.bytes.length+' >>\nstream\n',im.bytes,'\nendstream']);
    });
    const xo=this.imgs.map((_,i)=>'/Im'+i+' '+(imgBase+i)+' 0 R').join(' ');
    this.pages.forEach((ops,i)=>{
      const pid=pgBase+i*2,cid=pid+1;
      obj(pid,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+this.W+' '+this.H+'] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> /XObject << '+xo+' >> >> /Contents '+cid+' 0 R >>');
      const st=raw(ops.join('\n'));
      obj(cid,['<< /Length '+st.length+' >>\nstream\n',st,'\nendstream']);
    });
    this.imgs.forEach((im,i)=>{if(smId[i])obj(smId[i],['<< /Type /XObject /Subtype /Image /Width '+im.w+' /Height '+im.h+' /ColorSpace /DeviceGray /BitsPerComponent 8'+(im.alphaFlate?' /Filter /FlateDecode':'')+' /Length '+im.alpha.length+' >>\nstream\n',im.alpha,'\nendstream'])});
    const total=pgBase+np*2+smN,xr=len;
    let x='xref\n0 '+total+'\n0000000000 65535 f \n';
    for(let n=1;n<total;n++)x+=String(offs[n]).padStart(10,'0')+' 00000 n \n';
    push(raw(x+'trailer\n<< /Size '+total+' /Root 1 0 R >>\nstartxref\n'+xr+'\n%%EOF'));
    const out=new Uint8Array(len);let p=0;chunks.forEach(c=>{out.set(c,p);p+=c.length});
    return out;
  }
}
/* PNG con transparencia -> RGB + máscara alfa (Flate si el navegador lo permite) */
async function zlibBytes(u8){
  if(typeof CompressionStream==='undefined')return null;
  try{const cs=new CompressionStream('deflate'),w=cs.writable.getWriter();w.write(u8);w.close();return new Uint8Array(await new Response(cs.readable).arrayBuffer())}catch(e){return null}
}
async function pngImg(im){
  const w=im.naturalWidth,h=im.naturalHeight,c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d');g.drawImage(im,0,0);const d=g.getImageData(0,0,w,h).data,n=w*h,rgb=new Uint8Array(n*3),al=new Uint8Array(n);let tr=false;
  for(let i=0;i<n;i++){const a=d[i*4+3];al[i]=a;if(a<255)tr=true;
    // sobre fondo blanco donde es transparente, para que los bordes no salgan negros
    rgb[i*3]=a?d[i*4]:255;rgb[i*3+1]=a?d[i*4+1]:255;rgb[i*3+2]=a?d[i*4+2]:255}
  const zr=await zlibBytes(rgb),za=tr?await zlibBytes(al):null;
  return{w,h,flate:!!zr,bytes:zr||rgb,alpha:tr?(za||al):null,alphaFlate:!!za};
}
/* dataURL JPEG -> {bytes,w,h} */
function jpegFromDataUrl(u){
  return new Promise((ok,mal)=>{
    if(!u)return ok(null);
    const im=new Image();im.onload=()=>{
      if(/^data:image\/(png|webp|gif|svg)/.test(u)){pngImg(im).then(ok).catch(()=>ok(null));return}
      const b=atob(u.split(',')[1]),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);
      ok({bytes:a,w:im.naturalWidth,h:im.naturalHeight});
    };im.onerror=()=>ok(null);im.src=u;
  });
}
/* Cada PDF generado ofrece: compartir/descargar o imprimir */
let PDFQ=null;
async function entregarPdf(bytes,nombre,opts){
  nombre=nombre.replace(/[^\w\-. ]+/g,'').replace(/\s+/g,'_');if(!/\.pdf$/i.test(nombre))nombre+='.pdf';
  PDFQ={bytes,nombre,edit:opts&&opts.edit};
  const nat=!!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform());
  if(typeof sheet!=='function')return guardarPdf(bytes,nombre);
  sheet('<h2>📄 PDF listo</h2><div class="sub" style="word-break:break-all">'+nombre+'</div><div style="height:10px"></div>'+
   '<button class="btn" data-a="pdfprint">🖨️ Imprimir</button><div style="height:8px"></div>'+
   (PDFQ.edit&&PDFQ.edit!=='rclibre'&&typeof feat==='function'&&feat('ticket')?'<button class="btn sec" data-a="tkt" data-v="'+PDFQ.edit+'">🧾 Ticket para impresora térmica</button><div style="height:8px"></div>':'')+(PDFQ.edit?'<button class="btn sec" data-a="rcform" data-v="'+PDFQ.edit+'">✏️ Editar datos del recibo</button><div style="height:8px"></div>':'')+'<button class="btn sec" data-a="pdfsave">'+(nat?'📤 Compartir o guardar PDF':'⬇️ Descargar PDF')+'</button><div style="height:8px"></div>'+
   '<button class="btn ghost" data-a="close">Cerrar</button>');
  return true;
}
async function guardarPdf(bytes,nombre){
  try{
    const P=window.Capacitor&&window.Capacitor.Plugins;
    if(P&&P.Filesystem&&P.Share){
      const r=await P.Filesystem.writeFile({path:nombre,data:b64Pdf(bytes),directory:'CACHE'});
      await P.Share.share({title:nombre,url:r.uri,dialogTitle:'Enviar o guardar PDF'});
      return true;
    }
  }catch(e){if(e&&/cancel/i.test(String(e.message||e)))return true}
  const blob=new Blob([bytes],{type:'application/pdf'}),url=URL.createObjectURL(blob);
  const a=document.createElement('a');a.href=url;a.download=nombre;document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
  return true;
}
function b64Pdf(bytes){let bin='';for(let i=0;i<bytes.length;i+=8192)bin+=String.fromCharCode.apply(null,bytes.subarray(i,i+8192));return btoa(bin)}
async function imprimirPdf(bytes,nombre){
  try{
    const P=window.Capacitor&&window.Capacitor.Plugins;
    if(P&&P.Filesystem&&P.NFPrint){
      const r=await P.Filesystem.writeFile({path:nombre,data:b64Pdf(bytes),directory:'CACHE'});
      await P.NFPrint.printPdf({path:String(r.uri).replace(/^file:\/\//,''),name:nombre.replace(/\.pdf$/i,'')});
      return true;
    }
    if(P&&P.Filesystem&&P.Share){ // sin plugin de impresión: el menú del sistema suele incluir "Imprimir"
      const r=await P.Filesystem.writeFile({path:nombre,data:b64Pdf(bytes),directory:'CACHE'});
      await P.Share.share({title:nombre,url:r.uri,dialogTitle:'Elige Imprimir'});return true;
    }
  }catch(e){if(e&&/cancel/i.test(String(e.message||e)))return true}
  const url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));
  try{
    const f=document.createElement('iframe');f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0';f.src=url;
    f.onload=()=>{setTimeout(()=>{try{f.contentWindow.focus();f.contentWindow.print()}catch(e){window.open(url,'_blank')}},400)};
    document.body.appendChild(f);setTimeout(()=>{f.remove();URL.revokeObjectURL(url)},180000);
  }catch(e){window.open(url,'_blank')}
  return true;
}
