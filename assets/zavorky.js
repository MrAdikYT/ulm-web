(function(){
  const css=`:root{--z0:#b26a00;--z1:#7c3aed;--z2:#0277bd;--z3:#c2185b}
  @media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--z0:#f0c860;--z1:#b99cff;--z2:#6cc4ff;--z3:#ff8fc0}}
  :root[data-theme="dark"]{--z0:#f0c860;--z1:#b99cff;--z2:#6cc4ff;--z3:#ff8fc0}
  .zv{font-weight:700}.zv0{color:var(--z0)}.zv1{color:var(--z1)}.zv2{color:var(--z2)}.zv3{color:var(--z3)}`;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  const BLOCK='p,li,td,th,pre,button,summary,h1,h2,h3,h4,figcaption,div';
  const SKIP='script,style,svg,nav,textarea';
  const LOGIC=/[∀∃¬∧∨⊃≡⊨∪∩∈⊆⊂]|[A-Za-z]\(|\{/;
  const OPEN='([{',CLOSE=')]}';
  function texts(el){
    const out=[],w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,{acceptNode:n=>
      n.parentElement.closest(SKIP)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
    while(w.nextNode())out.push(w.currentNode);return out;}
  function color(el){
    el.querySelectorAll('span.zv').forEach(s=>{if(s.parentElement.closest(BLOCK)===el)s.replaceWith(s.textContent);});el.normalize();
    if(!LOGIC.test(el.textContent))return;
    const pre=el.tagName==='PRE';let d=0;
    texts(el).forEach(n=>{
      if(n.parentElement.closest(BLOCK)!==el)return;
      const s=n.nodeValue;if(!/[()[\]{}]/.test(s)){if(pre&&s.includes('\n'))d=0;return;}
      const f=document.createDocumentFragment();let buf='';
      const flush=()=>{if(buf){f.appendChild(document.createTextNode(buf));buf='';}};
      for(const ch of s){
        let k=-1;
        if(pre&&ch==='\n')d=0;
        if(OPEN.includes(ch)){k=d%4;d++;}
        else if(CLOSE.includes(ch)&&d>0){d--;k=d%4;}
        if(k<0){buf+=ch;continue;}
        flush();const sp=document.createElement('span');sp.className='zv zv'+k;sp.textContent=ch;f.appendChild(sp);
      }
      flush();n.replaceWith(f);
    });
  }
  function blocks(root){
    const set=new Set();
    texts(root).forEach(n=>{if(/[()[\]{}]/.test(n.nodeValue)){const b=n.parentElement.closest(BLOCK);if(b)set.add(b);}});
    return set;}
  let obs,pending=new Set(),raf=0;
  function run(set){obs&&obs.disconnect();set.forEach(color);obs&&obs.observe(document.body,{childList:true,subtree:true,characterData:true});}
  function queue(n){
    const el=n.nodeType===1?n:n.parentElement;if(!el||el.closest(SKIP))return;
    const b=el.closest(BLOCK);if(b)pending.add(b);
    if(n.nodeType===1)blocks(n).forEach(x=>pending.add(x));
    if(!raf)raf=requestAnimationFrame(()=>{raf=0;const s=pending;pending=new Set();run(s);});}
  function start(){
    obs=new MutationObserver(ms=>ms.forEach(m=>{
      if(m.type==='characterData')queue(m.target);
      m.addedNodes.forEach(queue);}));
    run(blocks(document.body));}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
