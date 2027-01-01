/* Classroom course network v1.6 — dependency-free, user-driven motion. */
(() => {
  'use strict';
  const NS='http://www.w3.org/2000/svg';
  const nodes=[
    {id:'CT-Reading',name:'クリエイティブテクノロジー・リーディング',label:'CTリーディング',sub:'研究・考察',type:'research',summary:'論文調査・輪講を通じ，研究動向と技術・社会の可能性を探求する．'},
    {id:'VR',name:'バーチャルリアリティ',label:'VR',sub:'理論・原理',type:'theory',summary:'人の知覚，表示，センシング，インタラクションの原理を体系的に学ぶ．'},
    {id:'iCG',name:'クリエイティブテクノロジー実習Ⅰ',label:'iCG',sub:'基礎技術',type:'practice',summary:'CGの原理をプログラムとして実装し，設計・検証する．'},
    {id:'iVR',name:'クリエイティブテクノロジー実習Ⅱ',label:'iVR',sub:'システム統合',type:'practice',summary:'複数の要素技術を統合し，VR体験を創出・検証する．'},
    {id:'MREAL',name:'社会連携プログラム（キヤノン）',label:'MREAL',sub:'社会実装へ',type:'practice',summary:'UnityとMREALを用いたチーム開発により，社会応用を目指す．'},
    {id:'Seminar',name:'映像文化演習',label:'映像文化演習',sub:'3・4回生',type:'crystallization',summary:'VR・CT実習・MREALで獲得した知識・技術・経験を統合し，研究課題を形成・深化させる．'},
    {id:'GraduationResearch',name:'卒業研究',label:'卒業研究',sub:'4回生・卒業へ',type:'crystallization',summary:'映像文化演習の学びを引き継ぎ，自らの研究成果として結晶化する．'}
  ];
  const edges=[
    ['iCG','iVR','sequence','CGの原理・実装からVRの要素技術の統合へ'],
    ['iVR','MREAL','sequence','システム統合・実機検証から社会応用・技術選択へ'],
    ['iCG','MREAL','sequence','基礎原理・設計の経験を応用システム開発へ'],
    ['VR','iCG','theory','映像生成を支える理論と実装の接続'],
    ['VR','iVR','theory','表示・センシング・インタラクションの原理と実機検証'],
    ['VR','MREAL','theory','MR・トラッキングの原理と方式選択'],
    ['CT-Reading','VR','research','技術原理と研究論文・技術動向の考察'],
    ['CT-Reading','iCG','research','実装経験と研究方法の理解'],
    ['CT-Reading','iVR','research','システム実現の経験と研究の考察'],
    ['CT-Reading','MREAL','research','社会応用の経験と研究課題・将来展望'],
    ['VR','Seminar','crystallization','理論・技術原理を研究課題の形成と考察へ'],
    ['iCG','Seminar','crystallization','CGの設計・実装経験を自主的な探究へ'],
    ['iVR','Seminar','crystallization','VRの統合・検証経験を研究の設計へ'],
    ['MREAL','Seminar','crystallization','MRの社会応用・協働の経験を研究へ'],
    ['Seminar','GraduationResearch','crystallization','映像文化演習での学びを卒業研究として結晶化し，卒業へ']
  ].map(([a,b,type,desc])=>({a,b,type,desc}));
  const make=(tag,attrs={})=>{const el=document.createElementNS(NS,tag);Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,String(v)));return el;};
  const html=(tag,str,cls)=>{const el=document.createElement(tag);if(str)el.textContent=str;if(cls)el.className=cls;return el;};
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  let count=0;
  function init(root){
    const svg=root.querySelector('.cn-graph'), detail=root.querySelector('.cn-detail');
    const current=nodes.some(n=>n.id===root.dataset.current)?root.dataset.current:null;
    const fallback=Array.from(root.querySelectorAll('.cn-fallback a'));
    const href=Object.fromEntries(fallback.map(a=>[a.dataset.courseId,a.href]));
    if(nodes.some(n=>!href[n.id]))throw new Error('Missing course link');
    const nodeEls={}, edgeEls=[];
    const modeKey='Classroom.courseNetwork.layout';
    let savedMode='curriculum';
    try{if(sessionStorage.getItem(modeKey)==='network')savedMode='network';}catch(e){}
    let layout=savedMode, selected=current, pos={}, W=720,H=620,nw=164,nh=66, raf=0, dragging=null,narrow=false;
    const uid='cn-arrow-'+(++count);
    const defs=make('defs'), marker=make('marker',{id:uid,viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:6,markerHeight:6,orient:'auto-start-reverse'});
    marker.append(make('path',{d:'M 0 0 L 10 5 L 0 10 z',fill:'#477e78'}));defs.append(marker);
    const crystalMarker=make('marker',{id:uid+'-crystal',viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:6,markerHeight:6,orient:'auto-start-reverse'});
    crystalMarker.append(make('path',{d:'M 0 0 L 10 5 L 0 10 z',fill:'#8a63a8'}));defs.append(crystalMarker);svg.append(defs);
    const layerGuide=make('g',{'aria-hidden':'true','pointer-events':'none'});
    const layer1=make('g',{class:'cn-layer'}),layer2=make('g',{class:'cn-layer crystallization'});
    const band1=make('rect',{x:5,y:105,height:220,rx:10}),band2=make('rect',{x:5,y:355,height:224,rx:10});
    const text1=make('text',{x:14,y:123}),text2=make('text',{x:14,y:373}),graduation=make('text',{class:'cn-graduation','text-anchor':'middle',y:608});
    text1.textContent='Layer 1｜知識・技術・実践経験';text2.textContent='Layer 2｜学びの結晶化';graduation.textContent='↓ 卒業';
    layer1.append(band1,text1);layer2.append(band2,text2);layerGuide.append(layer1,layer2,graduation);svg.append(layerGuide);
    const edgeLayer=make('g',{'aria-hidden':'true'}), nodeLayer=make('g');
    svg.append(edgeLayer,nodeLayer);
    edges.forEach(e=>{
      const path=make('path',{class:'cn-edge '+e.type});
      if(e.type==='sequence')path.setAttribute('marker-end','url(#'+uid+')');
      if(e.type==='crystallization')path.setAttribute('marker-end','url(#'+uid+'-crystal)');
      edgeLayer.append(path);edgeEls.push({e,path});
    });
    nodes.forEach(n=>{
      const g=make('g',{class:'cn-node'+(current===n.id?' current':''),'data-type':n.type,role:'link',tabindex:'0','aria-label':n.name+(current===n.id?'（現在のページ）':'')});
      const title=make('title');title.textContent=n.name;g.append(title);
      const rect=make('rect',{rx:12});
      const label=make('text',{'font-weight':650,'font-size':17,y:current===n.id?-6:-3});label.textContent=n.label;
      const sub=make('text',{class:'cn-sub','font-size':12,y:current===n.id?12:17});sub.textContent=n.sub;
      g.append(rect,label,sub);
      if(current===n.id){const t=make('text',{class:'cn-current',y:26});t.textContent='現在の科目';g.append(t);}
      g.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();openCourse(n.id);}});
      g.addEventListener('pointerdown',ev=>{
        if(ev.button!==0||dragging)return;
        ev.preventDefault();g.focus({preventScroll:true});cancelAnimationFrame(raf);
        const p=point(ev);dragging={id:n.id,pointer:ev.pointerId,x:p.x,y:p.y,ox:pos[n.id].x,oy:pos[n.id].y,moved:false};
        g.setPointerCapture(ev.pointerId);
      });
      g.addEventListener('pointermove',ev=>{
        if(!dragging||dragging.pointer!==ev.pointerId||dragging.id!==n.id)return;
        const p=point(ev),dx=p.x-dragging.x,dy=p.y-dragging.y;
        if(Math.hypot(dx,dy)>5)dragging.moved=true;
        if(dragging.moved){pos[n.id]={x:clamp(dragging.ox+dx,nw/2+7,W-nw/2-7),y:clamp(dragging.oy+dy,nh/2+7,H-nh/2-7)};render();}
      });
      const end=ev=>{if(!dragging||dragging.pointer!==ev.pointerId||dragging.id!==n.id)return;const d=dragging;dragging=null;if(ev.type==='pointerup'&&!d.moved)openCourse(n.id);};
      g.addEventListener('pointerup',end);g.addEventListener('pointercancel',end);g.addEventListener('lostpointercapture',end);
      nodeLayer.append(g);nodeEls[n.id]={g,rect,label,sub};
    });
    function point(ev){const p=svg.createSVGPoint();p.x=ev.clientX;p.y=ev.clientY;const ctm=svg.getScreenCTM();return ctm?p.matrixTransform(ctm.inverse()):p;}
    function clamp(n,min,max){return Math.min(max,Math.max(min,n));}
    function targets(){
      if(layout==='curriculum'){
        const cx=W/2, left=narrow?59:106, right=W-left;
        return {'CT-Reading':{x:cx,y:52},VR:{x:cx,y:166},iCG:{x:left,y:276},iVR:{x:cx,y:276},MREAL:{x:right,y:276},Seminar:{x:cx,y:425},GraduationResearch:{x:cx,y:536}};
      }
      const order=['CT-Reading','VR','MREAL','GraduationResearch','Seminar','iVR','iCG'].filter(id=>id!==selected);
      const rx=narrow?118:250,ry=235;
      const result=Object.fromEntries(order.map((id,i)=>{const a=-Math.PI/2+i*Math.PI*2/order.length;return [id,{x:W/2+rx*Math.cos(a),y:H/2+ry*Math.sin(a)}];}));if(selected)result[selected]={x:W/2,y:H/2};return result;
    }
    function boundary(p,q){
      const dx=q.x-p.x,dy=q.y-p.y;
      const k=Math.min((nw/2+2)/Math.max(Math.abs(dx),.0001),(nh/2+2)/Math.max(Math.abs(dy),.0001),1);
      return {x:p.x+dx*k,y:p.y+dy*k};
    }
    function render(){
      if(nodes.some(n=>!pos[n.id]))return;
      layerGuide.setAttribute('visibility',layout==='curriculum'?'visible':'hidden');
      nodes.forEach(n=>nodeEls[n.id].g.setAttribute('transform','translate('+pos[n.id].x+' '+pos[n.id].y+')'));
      edgeEls.forEach(({e,path})=>{
        const a=pos[e.a],b=pos[e.b];
        if(layout==='curriculum'&&e.a==='CT-Reading'&&e.b==='iVR'){
          const c={x:(a.x+b.x)/2-(narrow?122:240),y:(a.y+b.y)/2};
          const s=boundary(a,c),t=boundary(b,c);
          path.setAttribute('d','M '+s.x+' '+s.y+' Q '+c.x+' '+c.y+' '+t.x+' '+t.y);
        }else if(layout==='curriculum'&&e.a==='VR'&&e.b==='Seminar'){
          const c={x:narrow?22:35,y:(a.y+b.y)/2};
          const s=boundary(a,c),t=boundary(b,c);
          path.setAttribute('d','M '+s.x+' '+s.y+' Q '+c.x+' '+c.y+' '+t.x+' '+t.y);
        }else if(e.a==='iCG'&&e.b==='MREAL'){
          const c={x:(a.x+b.x)/2,y:Math.min(a.y,b.y)- (narrow?96:108)};
          const s=boundary(a,c),t=boundary(b,c);
          path.setAttribute('d','M '+s.x+' '+s.y+' Q '+c.x+' '+c.y+' '+t.x+' '+t.y);
        }else{
          const s=boundary(a,b),t=boundary(b,a);
          path.setAttribute('d','M '+s.x+' '+s.y+' L '+t.x+' '+t.y);
        }
      });
    }
    function move(animate){
      cancelAnimationFrame(raf);
      const goal=targets();
      if(!animate||reduced.matches||!Object.keys(pos).length){pos=goal;render();return;}
      const start=Object.fromEntries(nodes.map(n=>[n.id,{...pos[n.id]}]));const t0=performance.now();
      const frame=t=>{const u=Math.min(1,(t-t0)/560),s=1-Math.pow(1-u,3);
        nodes.forEach(n=>{const a=start[n.id],b=goal[n.id];pos[n.id]={x:a.x+(b.x-a.x)*s,y:a.y+(b.y-a.y)*s};});render();if(u<1)raf=requestAnimationFrame(frame);};
      raf=requestAnimationFrame(frame);
    }
    function size(force=false){
      const small=root.clientWidth<540;
      if(!force&&small===narrow)return;
      dragging=null;narrow=small;W=small?360:720;H=620;nw=small?108:164;nh=small?70:66;
      svg.setAttribute('viewBox','0 0 '+W+' '+H);
      band1.setAttribute('width',W-10);band2.setAttribute('width',W-10);graduation.setAttribute('x',W/2);
      Object.values(nodeEls).forEach(({rect,label,sub})=>{rect.setAttribute('x',-nw/2);rect.setAttribute('y',-nh/2);rect.setAttribute('width',nw);rect.setAttribute('height',nh);label.setAttribute('font-size',small?14:17);sub.setAttribute('font-size',small?11:12);});
      move(false);
    }
    function openCourse(id){if(selected!==id){select(id);if(layout==='network')move(true);return;}if(id===current){select(id);return;}window.location.assign(href[id]);}
    function select(id){
      selected=id;
      nodes.forEach(n=>{const g=nodeEls[n.id].g;g.classList.toggle('selected',n.id===id);if(n.id===current)g.setAttribute('aria-current','page');});
      edgeEls.forEach(({e,path})=>{const active=!!id&&(e.a===id||e.b===id);path.classList.toggle('active',active);path.classList.toggle('muted',!!id&&!active);});
      detail.replaceChildren();
      if(!id){
        detail.append(html('h3','7科目の学びの接続'),html('p','VR・iCG・iVR・MREALで獲得した学びを映像文化演習で統合し，卒業研究へ結晶化する．CTリーディングは大学院の研究・考察の系統として別に位置づける．科目を選んで学びの関係を探索する．'));
        const list=html('ul');nodes.forEach(n=>{const li=html('li'),a=html('a',n.name);a.href=href[n.id];if(n.id===current)a.setAttribute('aria-current','page');li.append(a);list.append(li);});detail.append(list);return;
      }
      const n=nodes.find(v=>v.id===id);
      detail.append(html('h3',n.name+(id===current?'（現在の科目）':'')),html('p',n.summary));
      const open=html('a','科目の詳細ページへ →','cn-open');open.href=href[id];if(id===current)open.setAttribute('aria-current','page');detail.append(open);
      const list=html('ul');
      edges.filter(e=>e.a===id||e.b===id).forEach(e=>{const other=nodes.find(v=>v.id===(e.a===id?e.b:e.a));const li=html('li'),a=html('a',other.label);a.href=href[other.id];li.append(a,document.createTextNode('：'+e.desc));list.append(li);});detail.append(list);
    }
    const buttons=root.querySelectorAll('[data-layout]');
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.layout===layout)));
    buttons.forEach(btn=>btn.addEventListener('click',()=>{layout=btn.dataset.layout;try{sessionStorage.setItem(modeKey,layout);}catch(e){}buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));move(true);}));
    root.querySelector('[data-reset]').addEventListener('click',()=>move(true));
    root.querySelector('[data-all]').addEventListener('click',()=>{select(null);if(layout==='network')move(true);});
    const help=root.querySelector('.cn-help'), helpButton=root.querySelector('[data-help]');
    if(help&&helpButton){if(typeof help.showModal==='function'){helpButton.addEventListener('click',()=>help.showModal());help.addEventListener('close',()=>helpButton.focus());}else{helpButton.hidden=true;}}
    size(true);select(current);
    root.querySelectorAll('.cn-controls,.cn-graph,.cn-legend,.cn-detail').forEach(el=>el.removeAttribute('hidden'));
    root.querySelector('.cn-fallback').hidden=true;
    if('ResizeObserver' in window){const ro=new ResizeObserver(()=>size());ro.observe(root);}else window.addEventListener('resize',()=>size());
  }
  function start(){document.querySelectorAll('[data-course-network]').forEach(root=>{if(root.dataset.initialized)return;try{init(root);root.dataset.initialized='true';}catch(e){console.warn('Classroom network unavailable',e);}});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
