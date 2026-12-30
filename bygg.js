/* Bygg ditt fönster — konfigurator + offertformulär.
   Laddas endast på kulturfonster.html. Sparade offertposter lagras lokalt
   i besökarens webbläsare (localStorage), inga cookies. */
(function(){
  var root=document.getElementById('bygg-root');if(!root)return;
  var colors=[
    {name:'Vit linoljefärg',value:'#f7f7f2',edge:'#c9d2ca'},
    {name:'Djupgrön',value:'#174f3d',edge:'#0d3528'},
    {name:'Blågrå',value:'#6f8b9a',edge:'#4d6878'},
    {name:'Falu röd',value:'#8f3327',edge:'#64231b'},
    {name:'Svartgrön',value:'#202b26',edge:'#101713'}
  ];
  var defaults={product:'Fönster',construction:'1+1',innerSprojs:'Nej',width:1200,height:1400,lufter:2,sprojs:'2:1',sprojsTop:'Inga',color:1,twoColor:'Ja',rombSize:100,brostning:900,doorType:'Enkeldörr',hinge:'Vänster',linolja:'Ja',rombGlass:'Rött',ncsOut:{s:54,c:33,h:325},ncsIn:{s:5,c:2,h:0},glass:'Energiglas',glassOut:'Restoverglas',glassIn:'Energiglas',windowType:'Vanligt',tvarpost:1200,saved:[],compare:56,job:'Nya kulturfönster',place:'',count:'',message:'',custName:'',custPhone:'',custEmail:''};
  var state=defaults;
  try{var sparat=JSON.parse(localStorage.getItem('morins-bygg')||'null');if(sparat)state=Object.assign({},defaults,sparat);}catch(e){}
  state.job='Nya kulturfönster'; // givet på Kulturfönster-sidan — inget fält längre
  function save(){try{var s=Object.assign({},state);delete s.custName;delete s.custPhone;delete s.custEmail;delete s.message;localStorage.setItem('morins-bygg',JSON.stringify(s));}catch(e){}}
  var sw=document.getElementById('swatches');
  colors.forEach(function(c,i){var b=document.createElement('button');b.className='swatch';b.type='button';b.title=c.name;b.setAttribute('aria-label',c.name);b.style.background=c.value;b.addEventListener('click',function(){state.color=i;state.outHex=c.value;save();render();});sw.appendChild(b);});
  function sprojsSegs(name){var seg=[];var m=/^(\d):(\d)$/.exec(name||'');
    if(name==='Inga'||!name)return seg;
    if(m){var hz=+m[1],vt=+m[2],i;for(i=1;i<=hz;i++)seg.push([0,i/(hz+1),1,i/(hz+1)]);for(i=1;i<=vt;i++)seg.push([i/(vt+1),0,i/(vt+1),1]);return seg;}
    if(name==='romb'){var k=(window.__rombSize||100)/100,ry=Math.min(.46,.26*k),rx=Math.min(.47,.34*k);seg.push([.5,.5+ry,.5+rx,.5],[.5+rx,.5,.5,.5-ry],[.5,.5-ry,.5-rx,.5],[.5-rx,.5,.5,.5+ry],[0,.5,.5-rx,.5],[.5+rx,.5,1,.5],[.5,.5+ry,.5,1],[.5,.5-ry,.5,0]);}
    else if(name==='kryss'){seg.push([0,0,1,1],[0,1,1,0]);}
    else if(name==='XX'){seg.push([0,0,.5,1],[0,1,.5,0],[.5,0,1,1],[.5,1,1,0],[.5,0,.5,1]);}
    else if(name==='XXX'){for(var k=0;k<3;k++){var y0=k/3,y1=(k+1)/3;seg.push([0,y0,1,y1],[0,y1,1,y0]);if(k)seg.push([0,y0,1,y0]);}}
    else if(name==='Y romb'||name==='YY romb'){var n=name==='YY romb'?2:1;for(var j=0;j<n;j++){var a=j/n,b=(j+1)/n,cx=(a+b)/2;seg.push([a+.03,.97,cx,.62],[b-.03,.97,cx,.62],[a+.03,.62,cx,.86],[b-.03,.62,cx,.86],[cx,.62,cx,0]);if(j)seg.push([a,0,a,1]);}}
    return seg;}
  window.__sprojsSegs=sprojsSegs;
  function pattern(){var m=/^(\d):(\d)$/.exec(state.sprojs||'');return m?[+m[2]+1,+m[1]+1]:[1,1];}
  function ncsCode(n){var hues=[[0,'Y'],[100,'R'],[200,'B'],[300,'G'],[400,'Y']];var h=((n.h%400)+400)%400;var seg='Y';for(var i=0;i<4;i++){if(h>=hues[i][0]&&h<hues[i+1][0]){var f=Math.round(h-hues[i][0]);seg=f===0?hues[i][1]:hues[i][1]+f+hues[i+1][1];break;}}
    return 'NCS S '+String(Math.round(n.s)).padStart(2,'0')+String(Math.round(n.c)).padStart(2,'0')+'-'+(n.c<1?'N':seg);}
  function ncsHex(n){var h=((n.h%400)+400)%400;var stops=[[0,55],[100,8],[200,235],[300,140],[400,55]];var hue=55;for(var i=0;i<4;i++){if(h>=stops[i][0]&&h<=stops[i+1][0]){hue=stops[i][1]+(stops[i+1][1]-stops[i][1])*(h-stops[i][0])/100;break;}}
    var sat=Math.min(95,n.c*1.15),lig=Math.max(4,92-n.s*.85-n.c*.25);
    var h2=hue/360,s2=sat/100,l2=lig/100;function f(t){t=((t%1)+1)%1;var q=l2<.5?l2*(1+s2):l2+s2-l2*s2,p2=2*l2-q;if(t<1/6)return p2+(q-p2)*6*t;if(t<.5)return q;if(t<2/3)return p2+(q-p2)*(2/3-t)*6;return p2;}
    return '#'+[f(h2+1/3),f(h2),f(h2-1/3)].map(function(v){return Math.round(v*255).toString(16).padStart(2,'0');}).join('');}
  function parseNcs(txt){var m=/^(?:NCS\s*)?S?\s*(\d{2})(\d{2})\s*-\s*([A-Z])(?:(\d{1,2})([A-Z]))?$/i.exec((txt||'').trim());if(!m)return null;
    var base={Y:0,R:100,B:200,G:300,N:0}[m[3].toUpperCase()];if(base===undefined)return null;
    return {s:+m[1],c:+m[2],h:base+(m[4]?+m[4]:0)};}
  var presets=[['Vit','S 0502-Y'],['Kromoxidgrön','S 5433-G25Y'],['Guldockra','S 4144-Y27R'],['Engelsk röd','S 4746-Y77R']];
  function buildNcs(elId,key){var el=document.getElementById(elId);if(!el)return;
    el.innerHTML='<div style="display:flex;gap:14px;flex-wrap:wrap;margin-bottom:12px">'+presets.map(function(pr){var n=parseNcs(pr[1]);return '<button type="button" data-ncs="'+pr[1]+'" aria-label="'+pr[0]+' '+pr[1]+'" style="background:none;border:0;padding:0;cursor:pointer;text-align:center;width:64px"><span style="display:block;width:44px;height:44px;margin:0 auto;border-radius:50%;background:'+ncsHex(n)+';border:3px solid transparent;outline:1px solid #d4c9b0"></span><span style="display:block;margin-top:5px;font-size:11px;font-weight:bold;color:#2b2b2b;line-height:1.25">'+pr[0]+'</span><span style="display:block;font-size:10px;color:#5a5a5a">'+pr[1]+'</span></button>';}).join('')+'</div>'
    +'<div style="display:flex;gap:8px"><input type="text" placeholder="Egen NCS-kod, t.ex. S 3020-G10Y" aria-label="Egen NCS-kod" style="flex:1;min-width:0;border-radius:0;border:1px solid #d4c9b0;background:#fff;color:#2b2b2b;padding:10px 14px;min-height:44px;font:inherit"><button type="button" class="btn ghost" style="padding:10px 16px">Använd</button></div><p class="note" data-err style="color:#8c2f22"></p>'
    +'<details class="ncs-more"><summary>Annan kulör — hela NCS-skalan</summary>'
    +['Svarthet','Kulörthet','Kulörton'].map(function(l,i){return '<label style="margin-top:8px">'+l+' <output></output></label><input type="range" min="0" max="'+(i===2?400:90)+'" step="'+(i===2?5:1)+'">';}).join('')
    +'</details>'
    +'<p class="note" style="color:#5a5a5a">Standardkulörer ovan eller egen kod i textfältet. Koden följer med i offerten. Skärmkulören är vägledande.</p>';
    function apply(n){state[key]=n;el.querySelectorAll('input[type=range]').forEach(function(r,i){r.value=n[['s','c','h'][i]];el.querySelectorAll('output')[i].textContent=Math.round(n[['s','c','h'][i]]);});save();render();}
    el.querySelectorAll('[data-ncs]').forEach(function(b){b.addEventListener('click',function(){apply(parseNcs(b.dataset.ncs));});});
    var txt=el.querySelector('input[type=text]');
    function useTxt(){var n=parseNcs(txt.value);el.querySelector('[data-err]').textContent=n?'':'Koden känns inte igen — skriv t.ex. S 3020-G10Y.';if(n)apply(n);}
    el.querySelector('.btn').addEventListener('click',useTxt);
    txt.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();useTxt();}});
    var ranges=el.querySelectorAll('input[type=range]'),outs=el.querySelectorAll('output'),keys=['s','c','h'];
    ranges.forEach(function(r,i){r.value=state[key][keys[i]];outs[i].textContent=Math.round(state[key][keys[i]]);
      r.addEventListener('input',function(){state[key][keys[i]]=Number(r.value);outs[i].textContent=r.value;save();render();});});}
  buildNcs('ncsOut','ncsOut');buildNcs('ncsIn','ncsIn');
  var LASEAL=[{name:'Vit',code:'ca S 0502-Y',s:5,c:2,h:0,hex:'#f4f1e8'},{name:'Grå',code:'ca S 4500-N',s:45,c:0,h:0,hex:'#8a8d8f'},{name:'Svart',code:'ca S 9000-N',s:90,c:0,h:0,hex:'#232323'},{name:'Brun',code:'ca S 7010-Y50R',s:70,c:10,h:50,hex:'#5a4632'},{name:'Grön',code:'ca S 6020-G',s:60,c:20,h:180,hex:'#33523f'},{name:'Röd',code:'ca S 5040-Y80R',s:50,c:40,h:80,hex:'#8f3a2c'}];
  function kittChoice(cfg){cfg=cfg||state;if(cfg.linolja==='Ja')return{name:'Linoljekitt, övermålat med linoljefärg i utsidans kulör',hex:cfg.outHex||ncsHex(cfg.ncsOut)};
    var code=ncsCode(cfg.ncsOut);
    // Endast förvalen Vit, Kromoxidgrön och Engelsk röd får matchande
    // LAseal-kitt (produkterna finns). Alla övriga kulörer: grått.
    if(code==='NCS S 0502-Y')return{name:'LAseal Vit',hex:LASEAL[0].hex};
    if(code==='NCS S 5433-G25Y')return{name:'LAseal Grön',hex:LASEAL[4].hex};
    if(code==='NCS S 4746-Y77R')return{name:'LAseal Röd',hex:LASEAL[5].hex};
    return{name:'LAseal Grå',hex:LASEAL[1].hex};}
  function draw(){window.__rombSize=state.rombSize;
    var W=Number(state.width),H=Number(state.height),lufter=Number(state.lufter),pat=pattern(),cols=pat[0],rows=pat[1],c={value:ncsHex(state.ncsOut),edge:ncsHex({s:Math.min(90,state.ncsOut.s+18),c:state.ncsOut.c,h:state.ncsOut.h}),name:ncsCode(state.ncsOut)},ci={value:ncsHex(state.twoColor==='Ja'?state.ncsIn:state.ncsOut),name:ncsCode(state.twoColor==='Ja'?state.ncsIn:state.ncsOut)};state.outHex=c.value;state.inHex=ci.value;var kc0=kittChoice();state.kittHex=kc0.hex;state.kittName=kc0.name;
    var maxW=410,maxH=440,scale=Math.min(maxW/W,maxH/H),w=W*scale,h=H*scale,x=(560-w)/2,y=58+(maxH-h)/2,frame=Math.max(13,54*scale),mull=Math.max(10,42*scale),sprojsW=Math.max(4,18*scale);
    var isKors=state.product==='Fönster'&&state.windowType==='Korspost';
    var cols=isKors?Math.max(1,Math.round(lufter/2)):lufter;
    var innerW=w-frame*2-(cols-1)*mull,luftW=innerW/cols,innerH=h-frame*2;
    var tvarMm=isKors?Math.max(450,Math.min(H-507,Number(state.tvarpost)||1200)):0;
    var tvarHpx=Math.max(10,57*scale);
    var rowCells=isKors?[{top:y+frame,h:Math.max(20,(H-42-(tvarMm+57))*scale),sp:state.sprojsTop||'Inga',hMm:H-42-(tvarMm+57)},{top:y+h-frame-(tvarMm-42)*scale,h:Math.max(20,(tvarMm-42)*scale),sp:state.sprojs,hMm:tvarMm-42}]:[{top:y+frame,h:innerH,sp:state.sprojs,hMm:effHmm()}];
    function effHmm(){return state.product==='Fönsterdörr'?Math.max(0,H-42-state.brostning):H-108;}
    var glassFill=state.glassOut==='Restoverglas'?'url(#glassAntique)':state.glassIn==='Energiglas'&&state.construction==='1+1'?'url(#glassEnergy)':'url(#glassClear)';
    var s='<defs><linearGradient id="glassClear" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#dff4fb"/><stop offset=".55" stop-color="#9fc9d8"/><stop offset="1" stop-color="#e8f7f2"/></linearGradient><linearGradient id="glassEnergy" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d9f7e9"/><stop offset=".55" stop-color="#8fd0bd"/><stop offset="1" stop-color="#e6f4fb"/></linearGradient><linearGradient id="glassAntique" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f2ead2"/><stop offset=".55" stop-color="#cbbd96"/><stop offset="1" stop-color="#e9f0e4"/></linearGradient></defs>';
    s+='<g stroke="#8fb8a5" stroke-width="1.2"><line x1="'+x+'" y1="34" x2="'+(x+w)+'" y2="34"/><line x1="'+x+'" y1="27" x2="'+x+'" y2="41"/><line x1="'+(x+w)+'" y1="27" x2="'+(x+w)+'" y2="41"/><line x1="'+(x-28)+'" y1="'+y+'" x2="'+(x-28)+'" y2="'+(y+h)+'"/><line x1="'+(x-35)+'" y1="'+y+'" x2="'+(x-21)+'" y2="'+y+'"/><line x1="'+(x-35)+'" y1="'+(y+h)+'" x2="'+(x-21)+'" y2="'+(y+h)+'"/></g>';
    s+='<text x="280" y="24" text-anchor="middle" fill="#dff5e9" font-family="Arial" font-size="15" font-weight="700">'+W+' mm</text>';
    s+='<text x="'+(x-42)+'" y="'+(y+h/2)+'" text-anchor="middle" fill="#dff5e9" font-family="Arial" font-size="15" font-weight="700" transform="rotate(-90 '+(x-42)+' '+(y+h/2)+')">'+H+' mm</text>';
        s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="4" fill="'+c.value+'" stroke="'+c.edge+'" stroke-width="2"/>';
    rowCells.forEach(function(row){
    for(var l=0;l<cols;l++){
      var lx=x+frame+l*(luftW+mull),ly=row.top;var ph2=state.product==='Fönsterdörr'?innerH*Math.max(0,(state.brostning-42)/(H-84)):0,gh=row.h-ph2;
      s+='<rect x="'+lx+'" y="'+ly+'" width="'+luftW+'" height="'+gh+'" fill="'+glassFill+'"/>';
      s+='<polygon points="'+lx+','+(ly+gh*.72)+' '+(lx+luftW*.58)+','+ly+' '+(lx+luftW*.82)+','+ly+' '+(lx+luftW*.2)+','+(ly+gh*.72)+'" fill="rgba(255,255,255,.34)"/>';
      if(row.sp==='romb'&&state.rombGlass!=='Klart'){var k2=state.rombSize/100,ry2=Math.min(.46,.26*k2),rx2=Math.min(.47,.34*k2);
        var sig={'Grönt':'rgba(22,163,74,.75)','Gult':'rgba(234,179,8,.8)','Rött':'rgba(220,38,38,.78)','Blått':'rgba(37,99,235,.78)'}[state.rombGlass];
        s+='<polygon points="'+(lx+luftW*.5)+','+(ly+(1-(.5+ry2))*gh)+' '+(lx+luftW*(.5+rx2))+','+(ly+gh*.5)+' '+(lx+luftW*.5)+','+(ly+(1-(.5-ry2))*gh)+' '+(lx+luftW*(.5-rx2))+','+(ly+gh*.5)+'" fill="'+sig+'"/>';}
      s+='<rect x="'+(lx+3)+'" y="'+(ly+3)+'" width="'+(luftW-6)+'" height="'+(gh-6)+'" fill="none" stroke="'+(state.kittHex||'#ccc')+'" stroke-width="5"/>';
      sprojsSegs(row.sp).forEach(function(g){var gx1=lx+g[0]*luftW,gy1=ly+(1-g[1])*gh,gx2=lx+g[2]*luftW,gy2=ly+(1-g[3])*gh;
        s+='<line x1="'+gx1+'" y1="'+gy1+'" x2="'+gx2+'" y2="'+gy2+'" stroke="'+c.value+'" stroke-width="'+sprojsW+'" stroke-linecap="square"/><line x1="'+gx1+'" y1="'+gy1+'" x2="'+gx2+'" y2="'+gy2+'" stroke="'+c.edge+'" stroke-width="1"/>';
        if(state.innerSprojs==='Ja')s+='<line x1="'+(gx1+3)+'" y1="'+gy1+'" x2="'+(gx2+3)+'" y2="'+gy2+'" stroke="'+ci.value+'" stroke-width="2.5" stroke-dasharray="5 4"/>';});
      if(state.product==='Fönsterdörr'){var py=ly+gh,fris=45*(h/H);s+='<rect x="'+lx+'" y="'+py+'" width="'+luftW+'" height="'+ph2+'" fill="'+c.value+'" stroke="'+c.edge+'" stroke-width="2"/><rect x="'+(lx+fris)+'" y="'+(py+fris)+'" width="'+(luftW-2*fris)+'" height="'+(ph2-2*fris)+'" rx="3" fill="'+c.value+'" stroke="'+c.edge+'" stroke-width="2"/>';}
      s+='<rect x="'+lx+'" y="'+ly+'" width="'+luftW+'" height="'+row.h+'" fill="none" stroke="'+c.edge+'" stroke-width="2"/>';
      if(l<cols-1)s+='<rect x="'+(lx+luftW)+'" y="'+ly+'" width="'+mull+'" height="'+row.h+'" fill="'+c.value+'" stroke="'+c.edge+'"/>';
    }});
    if(isKors){var ty=y+h-((tvarMm+57)*scale);
      s+='<rect x="'+x+'" y="'+ty+'" width="'+w+'" height="'+tvarHpx+'" fill="'+c.value+'" stroke="'+c.edge+'" stroke-width="2"/>';
      s+='<text x="'+(x+w-8)+'" y="'+(ty-6)+'" text-anchor="end" fill="#bcd8ca" font-family="Arial" font-size="12" font-weight="700">tvärpost '+tvarMm+' mm</text>';}
    s+='<text x="280" y="552" text-anchor="middle" fill="#bcd8ca" font-family="Arial" font-size="'+(isKors?11:13)+'" font-weight="700">'+(state.product==='Fönsterdörr'?state.doorType.toLowerCase():(isKors?'korspost ':'')+lufter+' luft'+(lufter>1?'er':''))+' · '+(isKors?'spröjs nedre '+state.sprojs+', övre '+(state.sprojsTop||'Inga'):state.sprojs+' spröjs')+' · '+state.product.toLowerCase()+' '+state.construction+(state.innerSprojs==='Ja'?' · spröjs även inner':'')+' · '+state.glassOut.toLowerCase()+' ute'+(state.construction==='1+1'?' · '+state.glassIn.toLowerCase()+' inne':'')+'</text>';
    document.getElementById('windowSvg').innerHTML=s;
    function panesPer(sp){var m=/^(\d):(\d)$/.exec(sp||'');return m?(+m[2]+1)*(+m[1]+1):sp==='Inga'?1:sp==='XXX'?6:sp==='XX'||sp==='YY romb'?6:4;}
    var panes=isKors?cols*(panesPer(state.sprojs)+panesPer(state.sprojsTop||'Inga')):lufter*panesPer(state.sprojs);
    var effGlassH=state.product==='Fönsterdörr'?Math.max(0,H-42-state.brostning):isKors?H-108-57:H-108;var glassArea=Math.max(0,(W-108-(cols-1)*42)/1000)*Math.max(0,effGlassH)/1000;
    var sprojsLen=rowCells.reduce(function(t,row){return t+cols*sprojsSegs(row.sp).reduce(function(a,g){return a+Math.hypot((g[2]-g[0])*((W-108-(cols-1)*42)/cols),(g[3]-g[1])*Math.max(0,row.hMm));},0);},0)/1000;
    var complexity=Math.min(100,Math.round(18+panes*2.2+(W*H/1000000)*13 +12));
    document.getElementById('widthOut').textContent=W+' mm';
    document.getElementById('heightOut').textContent=H+' mm';
    document.getElementById('colorOut').textContent=c.name;document.getElementById('colorInOut').textContent=ci.name;document.getElementById('insideColorCtl').style.display=state.twoColor==='Ja'?'':'none';
    var kc=kittChoice();state.kittHex=kc.hex;state.kittName=kc.name;var ki=document.getElementById('kittInfo');if(ki)ki.textContent='Kitt: '+kc.name+'.';
  }
  function render(){
    document.getElementById('width').value=state.width;document.getElementById('height').value=state.height;
    root.querySelectorAll('[data-group]').forEach(function(group){group.querySelectorAll('button').forEach(function(btn){btn.setAttribute('aria-pressed',String(state[group.dataset.group])===btn.dataset.value?'true':'false');});});
    sw.querySelectorAll('.swatch').forEach(function(btn,i){btn.setAttribute('aria-pressed',state.color===i?'true':'false');});
    ['job','place','count','message','custName','custPhone','custEmail'].forEach(function(id){var el=document.getElementById(id);if(el&&document.activeElement!==el)el.value=state[id]||'';});
    if(state.construction==='2+1')state.innerSprojs='Nej';
    root.querySelectorAll('[data-group="innerSprojs"] button').forEach(function(btn){btn.disabled=state.construction==='2+1';btn.style.opacity=btn.disabled?.45:1;});
    document.getElementById('innerSprojsNote').textContent=state.construction==='2+1'?'Inte möjligt vid 2+1 — spröjsen sitter i ytterbågen.':'Möjligt vid 1+1, både på fönster och fönsterdörr.';
    var code=state.product==='Fönsterdörr'?(state.construction==='2+1'?'TKDU 21 (syntes)':state.innerSprojs==='Ja'?'TKDU 11-S':'TKDU 11'):(state.construction==='2+1'?'TKFU 21':state.innerSprojs==='Ja'?'TKFU 11-S':'TKFU 11');
    var pt=document.getElementById('profileTitle');if(pt)pt.textContent='Profilen · '+code;
    var px=document.getElementById('profileText');if(px)px.textContent=state.product+', utåtgående '+state.construction+'-glas kopplat'+(state.innerSprojs==='Ja'?', spröjs även i innerbågen':'')+'. Profildjup 115 mm, karm 42 mm och spröjs 26 mm — så följer det nya fönstret husets original.';
    if(state.product==='Fönsterdörr')state.lufter=state.doorType==='Pardörr'?2:1;
    var isKors=state.product==='Fönster'&&state.windowType==='Korspost';
    if(isKors&&[2,4,6].indexOf(Number(state.lufter))<0)state.lufter=4;
    if(state.product==='Fönster'&&!isKors)state.lufter=Math.max(1,Math.min(6,Number(state.lufter)||2));
    state.tvarpost=Math.max(450,Math.min(Math.max(450,state.height-507),Number(state.tvarpost)||1200));
    var wt=document.getElementById('windowTypeCtl');if(wt)wt.style.display=state.product==='Fönster'?'':'none';
    var lc=document.getElementById('lufterCtl');if(lc)lc.style.display=state.product==='Fönster'&&!isKors?'':'none';
    var kc2=document.getElementById('korsLufterCtl');if(kc2)kc2.style.display=isKors?'':'none';
    var tc=document.getElementById('tvarCtl');if(tc){tc.style.display=isKors?'':'none';
      var tv=document.getElementById('tvarpost');tv.max=Math.max(450,state.height-507);tv.value=state.tvarpost;
      document.getElementById('tvarOut').textContent=state.tvarpost+' mm';}
    var dc=document.getElementById('doorCtl');if(dc)dc.style.display=state.product==='Fönsterdörr'?'':'none';
    var hc=document.getElementById('hingeCtl');if(hc)hc.style.display=(state.product==='Fönsterdörr'&&state.doorType==='Enkeldörr')||(state.product==='Fönster'&&((state.windowType==='Korspost'&&Number(state.lufter)===2)||(state.windowType!=='Korspost'&&Number(state.lufter)===1)))?'':'none';
    state.brostning=Math.min(state.brostning,1400,Math.max(300,state.height-400));var gi=document.getElementById('glassInCtl');if(gi)gi.style.display=state.construction==='1+1'?'':'none';
    var bc=document.getElementById('brostCtl');if(bc){bc.style.display=state.product==='Fönsterdörr'?'':'none';document.getElementById('brostning').max=Math.min(1400,Math.max(300,state.height-400));document.getElementById('brostning').value=state.brostning;document.getElementById('brostOut').textContent=state.brostning+' mm';}
    var stc=document.getElementById('sprojsTopCtl');if(stc)stc.style.display=isKors?'':'none';
    var sl=document.getElementById('sprojsLabel');if(sl)sl.textContent=isKors?'Spröjsbild nedre lufter':'Spröjsbild per luft';
    var rc=document.getElementById('rombCtl');if(rc)rc.style.display=(state.sprojs==='romb'||(isKors&&state.sprojsTop==='romb'))?'':'none';
    var rs=document.getElementById('rombSize');if(rs){rs.value=state.rombSize;document.getElementById('rombSizeOut').textContent=state.rombSize+' %';}
    draw();renderSaved();updatePreview();
  }
  ['width','height'].forEach(function(id){document.getElementById(id).addEventListener('input',function(e){state[id]=Number(e.target.value);save();render();});});
  document.getElementById('brostning').addEventListener('input',function(e){state.brostning=Number(e.target.value);save();render();});
  document.getElementById('tvarpost').addEventListener('input',function(e){state.tvarpost=Number(e.target.value);save();render();});
  document.getElementById('rombSize').addEventListener('input',function(e){state.rombSize=Number(e.target.value);save();render();});
  root.querySelectorAll('[data-group]').forEach(function(group){group.querySelectorAll('button').forEach(function(btn){btn.addEventListener('click',function(){var v=btn.dataset.value;state[group.dataset.group]=group.dataset.group==='lufter'?Number(v):v;
      if(group.dataset.group==='product'&&v==='Fönsterdörr'){state.width=900;state.height=2100;state.lufter=1;}
      if(group.dataset.group==='product'&&v==='Fönster'){if(state.windowType==='Korspost'){state.width=1200;state.height=1750;state.lufter=4;state.tvarpost=1200;}else{state.width=1200;state.height=1400;state.lufter=2;}}
      if(group.dataset.group==='windowType'&&v==='Korspost'){state.width=1200;state.height=1750;state.lufter=4;state.tvarpost=1200;}
      if(group.dataset.group==='windowType'&&v==='Vanligt'){state.width=1200;state.height=1400;state.lufter=2;}
      if(group.dataset.group==='construction'&&v==='2+1')state.innerSprojs='Nej';
      if(group.dataset.group==='doorType'&&v==='Pardörr'&&state.width<1400)state.width=1600;
      if(group.dataset.group==='doorType'&&v==='Enkeldörr'&&state.width>1200)state.width=900;
      save();render();});});});
  var CFGKEYS=['product','windowType','construction','innerSprojs','width','height','lufter','tvarpost','sprojs','sprojsTop','rombSize','rombGlass','twoColor','ncsOut','ncsIn','glassOut','glassIn','linolja','doorType','hinge','brostning'];
  function snapshot(){var o={};CFGKEYS.forEach(function(k){o[k]=JSON.parse(JSON.stringify(state[k]));});return o;}
  function describe(cfg){
    var kors=cfg.product==='Fönster'&&cfg.windowType==='Korspost';
    var head=cfg.product==='Fönsterdörr'?cfg.doorType:(kors?'Korspostfönster':'Fönster');
    var rombNote=(cfg.sprojs==='romb'||(kors&&cfg.sprojsTop==='romb'))?' (romb: storlek '+cfg.rombSize+' %, signalglas '+cfg.rombGlass.toLowerCase()+')':'';
    var spText=kors?'spröjsbild nedre lufter: '+cfg.sprojs+', övre lufter: '+(cfg.sprojsTop||'Inga'):'spröjsbild '+(cfg.product==='Fönsterdörr'?'per dörrblad':'per luft')+': '+cfg.sprojs;
    var lines=[head+' '+cfg.width+' × '+cfg.height+' mm · '+(cfg.product==='Fönsterdörr'?'':cfg.lufter+'-luft · ')+spText+rombNote];
    if(kors)lines.push('Tvärpostens undersida på '+cfg.tvarpost+' mm från undersida karm ('+(cfg.lufter/2)+' luft nere + '+(cfg.lufter/2)+' uppe).');
    lines.push(cfg.construction+' kopplat · spröjs i innerbågen: '+cfg.innerSprojs.toLowerCase()+' · Glas utvändigt: '+cfg.glassOut+(cfg.construction==='1+1'?', invändigt: '+cfg.glassIn:' (2+1-kassett invändigt)'));
    lines.push('Utvändigt '+ncsCode(cfg.ncsOut)+(cfg.twoColor==='Ja'?', invändigt '+ncsCode(cfg.ncsIn):'')+' · Målning: '+(cfg.linolja==='Ja'?'linoljefärg, kittet övermålas i samma kulör':'ej linoljefärg')+' · Kitt: '+kittChoice(cfg).name);
    if(cfg.product==='Fönsterdörr')lines.push(cfg.doorType+(cfg.doorType==='Enkeldörr'?', '+cfg.hinge.toLowerCase()+'hängd sett utifrån':'')+' · Bröstningshöjd: '+cfg.brostning+' mm (undersida karm till glaskant).');
    if(cfg.product==='Fönster'&&((kors&&Number(cfg.lufter)===2)||(!kors&&Number(cfg.lufter)===1)))lines.push(cfg.hinge+'hängd sett utifrån.');
    return lines;
  }
  function renderSaved(){
    var wrap=document.getElementById('savedList');if(!wrap)return;
    var saved=state.saved||[];
    if(!saved.length){wrap.innerHTML='<p class="note">Inga sparade poster ännu — den aktuella ritningen följer med som den är.</p>';return;}
    var total=saved.reduce(function(a,it){return a+(Number(it.count)||1);},0);
    wrap.innerHTML='<p class="note" style="font-weight:bold;color:#2b2b2b;font-size:14px">Sparade poster till offerten ('+total+' st totalt):</p>'+saved.map(function(it,i){
      var d=describe(it.cfg);
      return '<div class="marker-row" style="flex-direction:column;align-items:stretch;gap:12px;background:#f5efe3;color:#2b2b2b;border:1px solid #d4c9b0;border-radius:0;font-size:15px;line-height:1.55;margin-top:8px;padding:14px"><span style="min-width:0"><b>'+(i+1)+'.</b> '+d[0]+(d[1]?'<br><span style="color:#5a5a5a">'+d.slice(1).join('<br>')+'</span>':'')+'</span>'
      +'<span style="display:flex;gap:8px;align-items:center"><button type="button" data-saved-dec="'+i+'" aria-label="Minska antal" style="background:#fff;color:#2b2b2b;border:1px solid #d4c9b0;border-radius:0;width:44px;height:44px;font-size:18px;font-weight:bold;cursor:pointer">−</button><b>'+it.count+' st</b><button type="button" data-saved-inc="'+i+'" aria-label="Öka antal" style="background:#fff;color:#2b2b2b;border:1px solid #d4c9b0;border-radius:0;width:44px;height:44px;font-size:18px;font-weight:bold;cursor:pointer">+</button><button type="button" data-saved-del="'+i+'" style="margin-left:auto;background:#fff;color:#8c2f22;border:1px solid #d4c9b0;border-radius:0;padding:9px 14px;min-height:44px;font-weight:bold;cursor:pointer">Ta bort</button></span></div>';
    }).join('');
  }
  document.getElementById('savedList').addEventListener('click',function(e){
    var inc=e.target.closest('[data-saved-inc]'),dec=e.target.closest('[data-saved-dec]'),del=e.target.closest('[data-saved-del]');
    state.saved=state.saved||[];
    if(inc)state.saved[Number(inc.dataset.savedInc)].count=Math.min(99,(Number(state.saved[Number(inc.dataset.savedInc)].count)||1)+1);
    else if(dec){var i=Number(dec.dataset.savedDec);state.saved[i].count=Math.max(1,(Number(state.saved[i].count)||1)-1);}
    else if(del)state.saved.splice(Number(del.dataset.savedDel),1);
    else return;
    save();renderSaved();updatePreview();
  });
  document.getElementById('saveToQuote').addEventListener('click',function(){
    var n=Math.max(1,Math.min(99,Number(document.getElementById('saveCount').value)||1));
    state.saved=state.saved||[];
    state.saved.push({count:n,cfg:snapshot()});
    save();renderSaved();updatePreview();
    var btn=document.getElementById('saveToQuote');btn.textContent='Sparat ✓ — ändra och spara fler';
    setTimeout(function(){btn.textContent='Spara till offert';},2200);
  });
  function readForm(){
    ['job','place','count','message','custName','custPhone','custEmail'].forEach(function(id){
      var el=document.getElementById(id);if(el)state[id]=el.value.trim();
    });
  }
  function buildQuoteText(){
    readForm();
    var lines=['Offertförfrågan — Morins Fönsterhantverk','', 'Typ av jobb: '+state.job];
    if(state.custName)lines.push('Namn: '+state.custName);
    if(state.custPhone)lines.push('Telefon: '+state.custPhone);
    if(state.custEmail)lines.push('E-post: '+state.custEmail);
    if(state.place)lines.push('Adress: '+state.place);
    var saved=state.saved||[];
    if(saved.length){
      var total=saved.reduce(function(a,it){return a+(Number(it.count)||1);},0);
      lines.push('','Offertunderlag — '+total+' st totalt:');
      saved.forEach(function(it,i){
        lines.push('','Post '+(i+1)+' — '+it.count+' st:');
        describe(it.cfg).forEach(function(l){lines.push(l);});
      });
    }else{
      if(state.count)lines.push('Antal fönster: '+state.count);
      lines.push('','Fönster:');
      describe(snapshot()).forEach(function(l){lines.push(l);});
    }
    if(state.message)lines.push('',state.message);
    return lines.join('\n');
  }
  function updatePreview(){
    var sum=document.getElementById('summary');if(!sum)return;
    var text=buildQuoteText();
    sum.textContent=text;
  }
  ['job','place','count','message','custName','custPhone','custEmail'].forEach(function(id){
    var el=document.getElementById(id);if(!el)return;
    el.addEventListener('input',function(){readForm();save();updatePreview();});
    el.addEventListener('change',function(){readForm();save();updatePreview();});
  });
  var sendDrawingBtn=document.getElementById('sendDrawing');
  if(sendDrawingBtn)sendDrawingBtn.addEventListener('click',function(e){
    e.preventDefault();updatePreview();
    document.getElementById('offert').scrollIntoView({behavior:'smooth',block:'start'});
    setTimeout(function(){var n=document.getElementById('custName');if(n)n.focus({preventScroll:true});},650);
  });
  function validateQuote(){
    readForm();
    var errors=[],bad=[];
    if(!state.custName){errors.push('Fyll i ditt namn.');bad.push('custName');}
    if(!state.custPhone&&!state.custEmail){errors.push('Fyll i telefon eller e-post så att vi kan nå dig.');bad.push('custPhone','custEmail');}
    if(state.custEmail&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.custEmail)){errors.push('E-postadressen ser inte rätt ut — kontrollera den.');bad.push('custEmail');}
    if(state.custPhone&&state.custPhone.replace(/\D/g,'').length<6){errors.push('Telefonnumret ser för kort ut — kontrollera det.');bad.push('custPhone');}
    ['custName','custPhone','custEmail'].forEach(function(id){
      document.getElementById(id).setAttribute('aria-invalid',bad.indexOf(id)>=0?'true':'false');
    });
    var box=document.getElementById('formErrors');
    if(errors.length){
      box.innerHTML='<b>Det saknas lite:</b><br>'+errors.join('<br>');
      box.classList.add('show');
      var first=document.getElementById(bad[0]);
      if(first){first.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(function(){first.focus({preventScroll:true});},450);}
    }else{box.classList.remove('show');box.innerHTML='';}
    return errors.length===0;
  }
  // Fotobilagor till offertförfrågan (samma krympning som kontaktformuläret)
  var offertBilder=[];
  (function(){
    var MAX_BILDER=6,MAX_SIDA=1600;
    var filInput=document.getElementById('offert-bilder');
    var lista=document.getElementById('offert-bild-lista');
    var bildFel=document.getElementById('offert-bild-fel');
    if(!filInput||!lista)return;
    function visaFel(t){bildFel.textContent=t;bildFel.style.display=t?'block':'none';}
    function ritaLista(){
      lista.innerHTML='';
      offertBilder.forEach(function(b,i){
        var div=document.createElement('div');div.className='bild-item';
        var img=document.createElement('img');img.src=b.url;img.alt='Foto '+(i+1);
        var ta=document.createElement('button');ta.type='button';ta.textContent='×';
        ta.setAttribute('aria-label','Ta bort foto '+(i+1));
        ta.addEventListener('click',function(){URL.revokeObjectURL(b.url);offertBilder.splice(i,1);ritaLista();});
        var cap=document.createElement('span');cap.textContent='Foto '+(i+1);
        div.appendChild(img);div.appendChild(ta);div.appendChild(cap);
        lista.appendChild(div);
      });
    }
    function krymp(fil){
      return new Promise(function(resolve,reject){
        var url=URL.createObjectURL(fil);var img=new Image();
        img.onload=function(){
          var skala=Math.min(1,MAX_SIDA/Math.max(img.naturalWidth,img.naturalHeight));
          var c=document.createElement('canvas');
          c.width=Math.round(img.naturalWidth*skala);c.height=Math.round(img.naturalHeight*skala);
          c.getContext('2d').drawImage(img,0,0,c.width,c.height);
          c.toBlob(function(blob){
            if(!blob){reject(new Error('tom'));return;}
            blob.arrayBuffer().then(function(buf){
              var bytes=new Uint8Array(buf),bin='';
              for(var i=0;i<bytes.length;i+=0x8000)bin+=String.fromCharCode.apply(null,bytes.subarray(i,i+0x8000));
              resolve({data:btoa(bin),url:URL.createObjectURL(blob)});
            },reject);
          },'image/jpeg',0.82);
          URL.revokeObjectURL(url);
        };
        img.onerror=function(){URL.revokeObjectURL(url);reject(new Error('format'));};
        img.src=url;
      });
    }
    filInput.addEventListener('change',function(){
      var filer=Array.prototype.slice.call(filInput.files||[]);
      filInput.value='';
      if(!filer.length)return;
      visaFel('');
      var plats=MAX_BILDER-offertBilder.length;
      if(filer.length>plats){visaFel('Högst '+MAX_BILDER+' foton — de första '+plats+' lades till.');filer=filer.slice(0,plats);}
      filer.reduce(function(kedja,fil){
        return kedja.then(function(){
          return krymp(fil).then(function(b){offertBilder.push(b);ritaLista();},
            function(){visaFel('Ett foto kunde inte läsas ('+fil.name+') och hoppades över. Prova gärna ett annat.');});
        });
      },Promise.resolve());
    });
  })();
  document.getElementById('quoteForm').addEventListener('submit',function(e){
    e.preventDefault();
    if(!validateQuote())return;
    updatePreview();save();
    var btn=document.getElementById('sendQuote');
    btn.disabled=true;
    btn.innerHTML='<span class="spinner"></span> Skickar…';
    // Skarp sändning: POST till Cloudflare Pages Function (/api/offert) som
    // mejlar underlaget + ritningen som PNG-bilaga via Resend.
    var startedAt=Number(document.getElementById('formStartedAt').value)||0;
    makeDrawingPng(function(blob){
      var reader=new FileReader();
      reader.onload=function(){
        var payload={
          name:state.custName,phone:state.custPhone,email:state.custEmail,
          place:state.place,job:state.job,count:state.count,message:state.message,
          underlag:buildQuoteText(),
          png:String(reader.result||'').split(',')[1]||'',
          bilder:offertBilder.map(function(b){return{data:b.data};}),
          website:document.getElementById('hpWebsite').value,
          startedAt:startedAt
        };
        fetch('/api/offert',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)})
        .then(function(res){return res.json().catch(function(){return{};}).then(function(data){return{ok:res.ok,data:data};});})
        .then(function(r){
          if(!r.ok||!r.data||r.data.ok!==true)throw new Error('send-failed');
          var saved=state.saved||[];
          var total=saved.reduce(function(a,it){return a+(Number(it.count)||1);},0);
          var what=saved.length?('ditt offertunderlag med '+total+' st ('+saved.length+' poster)'):'din ritning';
          var done=document.getElementById('quoteDone');
          done.innerHTML='<h3>Tack, '+state.custName.split(' ')[0]+'! Din förfrågan är skickad.</h3>'
            +'<p>Vi har fått '+what+' tillsammans med dina uppgifter'
            +(state.custPhone?' och ringer dig på '+state.custPhone:'')
            +(state.custEmail?(state.custPhone?' eller mejlar ':' och mejlar dig på ')+state.custEmail:'')
            +'.</p><p style="margin-top:8px"><b>Vad händer nu?</b> Vi tittar på underlaget och hör av oss — normalt inom 1–3 dagar. '
            +(offertBilder.length?(offertBilder.length===1?'Ditt foto följde med förfrågan.':'Dina '+offertBilder.length+' foton följde med förfrågan.'):'Har du bilder på fönstren får du gärna mejla dem till robin@morinsfonsterhantverk.se.')+'</p>';
          done.classList.add('show');
          btn.innerHTML='Förfrågan skickad ✓';
          done.scrollIntoView({behavior:'smooth',block:'center'});
        })
        .catch(function(){
          btn.disabled=false;
          btn.innerHTML='Skicka förfrågan';
          var box=document.getElementById('formErrors');
          var mailHref='mailto:robin@morinsfonsterhantverk.se?subject='+encodeURIComponent('Förfrågan: '+state.job)+'&body='+encodeURIComponent(buildQuoteText());
          box.innerHTML='<b>Förfrågan kunde inte skickas just nu.</b><br>Dina uppgifter och din ritning finns kvar här på sidan. '
            +'Prova igen om en stund, eller <a href="'+mailHref+'">öppna förfrågan i ditt mejlprogram</a> och bifoga ritningen (ladda ner den via länken nedanför formuläret). '
            +'Det går också bra att ringa <a href="tel:+46633918060">063-391 80 60</a>.';
          box.classList.add('show');
          box.scrollIntoView({behavior:'smooth',block:'center'});
        });
      };
      if(blob)reader.readAsDataURL(blob);else reader.onload();
    });
  });
  function makeDrawingPng(cb){
    var svg=document.getElementById('windowSvg');
    var clone=svg.cloneNode(true);
    clone.setAttribute('xmlns','http://www.w3.org/2000/svg');
    clone.setAttribute('width','1120');clone.setAttribute('height','1200');
    var bg=document.createElementNS('http://www.w3.org/2000/svg','rect');
    bg.setAttribute('x','0');bg.setAttribute('y','0');bg.setAttribute('width','560');bg.setAttribute('height','600');
    bg.setAttribute('fill','#102e23');
    clone.insertBefore(bg,clone.firstChild);
    var xml=new XMLSerializer().serializeToString(clone);
    var url=URL.createObjectURL(new Blob([xml],{type:'image/svg+xml;charset=utf-8'}));
    var img=new Image();
    img.onload=function(){
      var canvas=document.createElement('canvas');canvas.width=1120;canvas.height=1200;
      var ctx=canvas.getContext('2d');ctx.fillStyle='#102e23';ctx.fillRect(0,0,1120,1200);
      ctx.drawImage(img,0,0,1120,1200);
      URL.revokeObjectURL(url);
      canvas.toBlob(function(blob){cb(blob);},'image/png');
    };
    img.src=url;
  }
  window.__morinState=state;
  var originalRender=render;
  render=function(){originalRender();window.__morinState=state;window.dispatchEvent(new CustomEvent('morin-config',{detail:state}));updatePreview();};

  var st=document.getElementById('formStartedAt');if(st)st.value=Date.now();
  // 3D-motorn (three.js) laddas först när besökaren närmar sig 3D-vyn —
  // sidan förblir lika lätt som förut för den som bara läser.
  var threeStarted=false;
  function threeStatus(html){
    var el=document.getElementById('threeStatus');
    if(el){if(html===null){el.remove();}else{el.innerHTML=html;}}
  }
  function loadScript(src,ok,fail){
    var s=document.createElement('script');s.src=src;
    s.onload=ok;s.onerror=function(){s.remove();fail();};
    document.body.appendChild(s);
  }
  function startThree(){
    if(threeStarted)return;threeStarted=true;
    var attempt=0;
    (function tryLoad(){
      attempt++;
      loadScript('three.min.js',function(){
        loadScript('bygg-3d.js',function(){},retry);
      },retry);
      function retry(){
        if(attempt<3){setTimeout(tryLoad,1200);}
        else{
          threeStatus('3D-vyn kunde inte laddas just nu. Ritningen ovan fungerar som vanligt.<br><button type="button" id="threeRetry">Försök igen</button>');
          var b=document.getElementById('threeRetry');
          if(b)b.addEventListener('click',function(){threeStarted=false;threeStatus('Laddar 3D-vyn…');startThree();});
        }
      }
    })();
  }
  window.__morinThreeReady=function(){threeStatus(null);};
  window.__morinThreeFailed=function(){
    threeStatus('3D-vyn stöds inte i den här webbläsaren. Ritningen ovan fungerar som vanligt.');
  };
  // Ritningen: tryck för större/småare på mobil
  var drawingEl=document.querySelector('.bygg .drawing');
  if(drawingEl)drawingEl.addEventListener('click',function(){drawingEl.classList.toggle('big');});
  // 3D-vakt: ladda tidigt, starta om vid fastnad laddning eller fryst sida (iPhone)
  var threeReady=false,threeWatchdog=null,watchdogRetries=0;
  var origReady=window.__morinThreeReady;
  window.__morinThreeReady=function(){threeReady=true;if(threeWatchdog)clearTimeout(threeWatchdog);origReady();};
  var origStart=startThree;
  startThree=function(){
    if(threeStarted)return;origStart();
    if(threeWatchdog)clearTimeout(threeWatchdog);
    threeWatchdog=setTimeout(function(){
      if(!threeReady&&watchdogRetries<2){watchdogRetries++;threeStarted=false;startThree();}
    },12000);
  };
  window.addEventListener('pageshow',function(e){
    if(e.persisted){
      if(threeStarted&&!threeReady){threeStarted=false;startThree();}
      else if(threeReady)window.dispatchEvent(new Event('morin-three-wake'));
    }
  });
  setInterval(function(){
    if(!threeReady||document.hidden)return;
    var r=wrap?wrap.getBoundingClientRect():null;
    if(r&&(r.bottom<0||r.top>window.innerHeight))return;
    var beat=window.__morinThreeBeat||0;
    if(Date.now()-beat>6000)window.dispatchEvent(new Event('morin-three-wake'));
  },5000);
  var wrap=document.getElementById('threeWrap');
  var byggSec=document.getElementById('bygg');
  if(wrap&&'IntersectionObserver' in window){
    var tio=new IntersectionObserver(function(en){if(en[0].isIntersecting){startThree();tio.disconnect();}},{rootMargin:'800px'});
    tio.observe(byggSec||wrap);
  }else if(wrap){startThree();}
  render();
})();
