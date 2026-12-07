(function(){
  const css=`.strom{margin:12px 0;overflow-x:auto;-webkit-overflow-scrolling:touch}
  .strom svg{display:block}
  .strom .cap{font-size:.92rem;color:var(--muted);margin-top:4px}`;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  const NS='http://www.w3.org/2000/svg';let uid=0;
  function el(n,a,t){const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);if(t!=null)e.textContent=t;return e;}
  function parse(n,d){const [label,val,...kids]=n;let v=val==null?'':String(val),row=d,bad=false;
    if(v.includes('!')){bad=true;v=v.replace('!','');}
    const m=v.match(/@(\d+)/);if(m){row=+m[1];v=v.replace(m[0],'');}
    return {label,v,row,bad,kids:kids.map(k=>parse(k,d+1))};}
  function toks(n,top,out){
    if(!n.kids.length){out.push({t:n.label,n});return;}
    if(n.kids.length===1){out.push({t:n.label,n});toks(n.kids[0],false,out);return;}
    if(!top)out.push({t:'('});
    toks(n.kids[0],false,out);out.push({t:n.label,n});toks(n.kids[1],false,out);
    if(!top)out.push({t:')'});}
  function draw(id,formulas,opt){
    const root=document.getElementById(id);if(!root)return;opt=opt||{};
    if(!Array.isArray(formulas[0]))formulas=[formulas];
    const trees=formulas.map(f=>parse(f,0)),T=[];
    trees.forEach((t,i)=>{if(i)T.push({t:i===trees.length-1&&opt.usudek?'⊨':','});toks(t,true,T);});
    let zd=0;T.forEach(k=>{if(k.t==='('){k.zc=zd%4;zd++;}else if(k.t===')'&&zd>0){zd--;k.zc=zd%4;}});
    let x=10;T.forEach(k=>{const w=/^[(),]$/.test(k.t)?10:k.t==='⊨'?26:22;k.x=x+w/2;x+=w;if(k.n)k.n.x=k.x;});
    const all=[];(function walk(n){all.push(n);n.kids.forEach(walk);})({kids:trees});all.shift();
    const rows=Math.max(...all.map(n=>n.row)),RH=30,Y0=26,yv=r=>Y0+26+r*RH,W=x+10,H=yv(rows)+18;
    const svg=el('svg',{viewBox:`0 0 ${W} ${H}`,width:W,height:H,role:'img','aria-label':opt.label||'Sémantický spor'});
    const mid='sa'+(++uid),defs=el('defs',{}),mk=el('marker',{id:mid,viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:6,markerHeight:6,orient:'auto-start-reverse'});
    mk.appendChild(el('path',{d:'M0 0L10 5L0 10z',fill:'var(--accent)'}));defs.appendChild(mk);svg.appendChild(defs);
    T.forEach(k=>{if(k.n)svg.appendChild(el('line',{x1:k.x,y1:Y0+8,x2:k.x,y2:H-4,stroke:'var(--line)','stroke-dasharray':'1 4'}));});
    T.forEach(k=>svg.appendChild(el('text',{x:k.x,y:Y0,'text-anchor':'middle','font-size':17,'font-family':'var(--mono)',fill:k.zc!=null?`var(--z${k.zc},var(--ink))`:'var(--ink)','font-weight':k.zc!=null?700:400},k.t)));
    all.forEach(n=>{if(!n.v)return;n.kids.forEach(c=>{if(!c.v)return;
      const a={x:n.x,y:yv(n.row)+4},b={x:c.x,y:yv(c.row)-14},dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1;
      svg.appendChild(el('line',{x1:a.x+dx/l*6,y1:a.y+dy/l*6,x2:b.x,y2:b.y,stroke:'var(--accent)','stroke-width':1.2,'stroke-dasharray':'4 3','marker-end':`url(#${mid})`,opacity:.8}));});});
    trees.forEach(t=>{if(t.v)svg.appendChild(el('line',{x1:t.x,y1:Y0+6,x2:t.x,y2:yv(0)-14,stroke:'var(--ink)','stroke-width':1.2}));});
    all.forEach(n=>{if(n.v)svg.appendChild(el('text',{x:n.x,y:yv(n.row),'text-anchor':'middle','font-size':16,'font-family':'var(--mono)','font-weight':700,fill:n.bad?'var(--bad)':n.row===0&&trees.includes(n)?'var(--ink)':'var(--accent)'},n.v));});
    const bad=all.filter(n=>n.bad);
    for(let i=0;i+1<bad.length;i+=2){const a=bad[i],b=bad[i+1],ya=yv(a.row)+4,yb=yv(b.row)+4;
      svg.appendChild(el('line',{x1:a.x,y1:ya,x2:b.x,y2:yb,stroke:'var(--bad)','stroke-width':2}));
      svg.appendChild(el('text',{x:(a.x+b.x)/2,y:(ya+yb)/2-5,'text-anchor':'middle','font-size':13,fill:'var(--bad)','font-weight':700},'spor'));}
    if(bad.length%2){const a=bad[bad.length-1];
      svg.appendChild(el('circle',{cx:a.x,cy:yv(a.row)-5,r:11,fill:'none',stroke:'var(--bad)','stroke-width':1.6}));
      svg.appendChild(el('text',{x:a.x+15,y:yv(a.row)-12,'font-size':13,fill:'var(--bad)','font-weight':700},'spor'));}
    root.classList.add('strom');root.innerHTML='';root.appendChild(svg);
    if(opt.caption){const c=document.createElement('div');c.className='cap';c.innerHTML=opt.caption;root.appendChild(c);}
  }
  window.Strom={draw};
})();
