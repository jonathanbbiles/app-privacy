/* Lot check for Los Angeles County: address -> lot, buildings, room for a detached backyard home.
   Everything runs in the visitor's browser against public map services. The geometry half is
   exported for tests (node). */
(function(root){
"use strict";
var SIDE=4,GAP=6,STEP=2;                 // feet: side/rear lot-line gap (state law), our allowance between buildings, search grid

/* ---------- geometry, in feet ---------- */
function local(o){var r=Math.PI/180,la=o[1]*r,my=(111132.92-559.82*Math.cos(2*la))*3.28084,mx=(111412.84*Math.cos(la)-93.5*Math.cos(3*la))*3.28084;
  return{to:function(p){return[(p[0]-o[0])*mx,(p[1]-o[1])*my]},back:function(p){return[o[0]+p[0]/mx,o[1]+p[1]/my]}}}
function signed(r){for(var a=0,i=0,j=r.length-1;i<r.length;j=i++)a+=r[j][0]*r[i][1]-r[i][0]*r[j][1];return a/2}
function area(rs){return Math.abs(rs.reduce(function(s,r){return s+signed(r)},0))}
function inside(p,rs){var c=false;for(var q=0;q<rs.length;q++){var r=rs[q];for(var i=0,j=r.length-1;i<r.length;j=i++)if((r[i][1]>p[1])!==(r[j][1]>p[1])&&p[0]<(r[j][0]-r[i][0])*(p[1]-r[i][1])/(r[j][1]-r[i][1])+r[i][0])c=!c}return c}
function segDist(p,a,b){var dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)}
function dist(p,rs){if(inside(p,rs))return 0;var m=1e9;rs.forEach(function(r){for(var i=1;i<r.length;i++)m=Math.min(m,segDist(p,r[i-1],r[i]))});return m}
function middle(rs){var r=rs[0],x=0,y=0,a=signed(r);for(var i=0,j=r.length-1;i<r.length;j=i++){var k=r[j][0]*r[i][1]-r[i][0]*r[j][1];x+=(r[j][0]+r[i][0])*k;y+=(r[j][1]+r[i][1])*k}
  var c=a?[x/(6*a),y/(6*a)]:r[0];if(inside(c,rs))return c;
  for(var g=1;g<40;g++)for(var h=0;h<12;h++){var q=[c[0]+g*4*Math.cos(h*.5236),c[1]+g*4*Math.sin(h*.5236)];if(inside(q,rs))return q}return r[0]}
function angle(rs){var b=0,t=0;for(var r=rs[0],i=1;i<r.length;i++){var dx=r[i][0]-r[i-1][0],dy=r[i][1]-r[i-1][1],l=Math.hypot(dx,dy);if(l>b){b=l;t=Math.atan2(dy,dx)}}return t}
function turn(rs,t){var c=Math.cos(t),s=Math.sin(t);return rs.map(function(r){return r.map(function(p){return[p[0]*c-p[1]*s,p[0]*s+p[1]*c]})})}
/* Does segment a-b touch the upright box? (Liang-Barsky) */
function hits(a,b,x0,y0,x1,y1){var d=[b[0]-a[0],b[1]-a[1]],t0=0,t1=1,P=[-d[0],d[0],-d[1],d[1]],Q=[a[0]-x0,x1-a[0],a[1]-y0,y1-a[1]];
  for(var i=0;i<4;i++){if(P[i]===0){if(Q[i]<=0)return false}else{var r=Q[i]/P[i];if(P[i]<0){if(r>t1)return false;if(r>t0)t0=r}else{if(r<t0)return false;if(r<t1)t1=r}}}return t0<t1}
function touches(rs,x0,y0,x1,y1){for(var q=0;q<rs.length;q++)for(var i=1;i<rs[q].length;i++)if(hits(rs[q][i-1],rs[q][i],x0,y0,x1,y1))return true;return false}
/* Is this box legal here? All coordinates already turned to the lot's angle. */
function clear(lot,blds,x,y,w,h){
  var a=x-w/2,b=y-h/2,c=x+w/2,d=y+h/2,e=SIDE-.05;
  if(!inside([a-e,b-e],lot)||!inside([c+e,b-e],lot)||!inside([a-e,d+e],lot)||!inside([c+e,d+e],lot)||touches(lot,a-e,b-e,c+e,d+e))return false;
  for(var i=0;i<blds.length;i++){var k=blds[i];if(inside([x,y],k)||touches(k,a-GAP,b-GAP,c+GAP,d+GAP)||inside([a,b],k)||inside([c,d],k))return false}
  return true}
function shapes(size){if(typeof size!=="number")return[size,[size[1],size[0]]];
  var o=[];[16,20,24,Math.round(Math.sqrt(size))].forEach(function(a){var b=Math.round(size/a);if(b<12||b>60||a<12)return;o.push([a,b]);if(a!==b)o.push([b,a])});return o}
function overlap(lot,b){var n=0,t=0,r=b[0],xs=r.map(function(p){return p[0]}),ys=r.map(function(p){return p[1]}),x0=Math.min.apply(0,xs),x1=Math.max.apply(0,xs),y0=Math.min.apply(0,ys),y1=Math.max.apply(0,ys);
  for(var i=0;i<8;i++)for(var j=0;j<8;j++){var p=[x0+(i+.5)*(x1-x0)/8,y0+(j+.5)*(y1-y0)/8];if(inside(p,b)){t++;if(inside(p,lot))n++}}return t?n/t:0}
/* Buildings that stand on this lot, biggest first. */
function onLot(lot,all){return all.filter(function(b){return overlap(lot,b)>.5}).sort(function(a,b){return area(b)-area(a)})}
/* The street edge is the lot edge nearest the street address point. */
function streetEdge(lot,pt){var r=lot[0],m=1e9,e=null;for(var i=1;i<r.length;i++){if(Math.hypot(r[i][0]-r[i-1][0],r[i][1]-r[i-1][1])<12)continue;var d=segDist(pt,r[i-1],r[i]);if(d<m){m=d;e=[r[i-1],r[i]]}}return e}
/* Best legal spot for a home of this size, farthest from the street; null if none.
   Never in front of the main house. */
function place(lot,blds,pt,size){
  var t=-angle(lot),L=turn(lot,t),B=blds.map(function(b){return turn(b,t)}),s=turn([[pt]],t)[0]?turn([[pt]],t)[0][0]:pt,own=onLot(L,B),edge=streetEdge(L,s),line=0;
  var off=function(p){return edge?Math.abs((edge[1][0]-edge[0][0])*(edge[0][1]-p[1])-(edge[0][0]-p[0])*(edge[1][1]-edge[0][1]))/Math.hypot(edge[1][0]-edge[0][0],edge[1][1]-edge[0][1]):0};
  if(own[0]&&edge)line=Math.min.apply(0,own[0][0].map(off));
  var xs=L[0].map(function(p){return p[0]}),ys=L[0].map(function(p){return p[1]}),x0=Math.min.apply(0,xs),x1=Math.max.apply(0,xs),y0=Math.min.apply(0,ys),y1=Math.max.apply(0,ys),best=null;
  if((x1-x0)*(y1-y0)>4e5)return null;
  var near=B.filter(function(b){return b[0].some(function(c){return dist(c,L)<GAP+30})});
  shapes(size).forEach(function(q){var w=q[0],h=q[1];
    for(var x=x0+SIDE+w/2;x<=x1-SIDE-w/2+.01;x+=STEP)for(var y=y0+SIDE+h/2;y<=y1-SIDE-h/2+.01;y+=STEP){
      var far=off([x,y]);if(best&&far<=best.far)continue;
      if(edge&&Math.min(off([x-w/2,y-h/2]),off([x+w/2,y-h/2]),off([x-w/2,y+h/2]),off([x+w/2,y+h/2]))<line)continue;
      if(clear(L,near,x,y,w,h))best={x:x,y:y,w:w,h:h,far:far}}});
  if(!best)return null;
  return{at:turn([[[best.x,best.y]]],-t)[0][0],w:best.w,h:best.h}}
/* Largest size that fits as things stand, and largest if the smaller buildings went. */
function fit(lot,all,pt,sizes){
  var own=onLot(lot,all),less=all.filter(function(b){return own.slice(1).indexOf(b)<0}),now=null,then=null,down=sizes.slice().sort(function(a,b){return b-a});
  down.some(function(s){var p=place(lot,all,pt,s);if(p){now={size:s,spot:p};return true}});
  if(own.length>1)down.some(function(s){if(now&&s<=now.size)return true;var p=place(lot,less,pt,s);if(p){then={size:s,spot:p};return true}});
  return{own:own,now:now,cleared:then}}

var geo={local:local,area:area,inside:inside,dist:dist,middle:middle,angle:angle,turn:turn,clear:clear,place:place,fit:fit,onLot:onLot};
if(typeof module!=="undefined"&&module.exports){module.exports=geo;return}

/* ---------- the page ---------- */
var COUNTY="https://public.gis.lacounty.gov/public/rest/services/LACounty_Cache/LACounty_Parcel/MapServer/0",
    BUILD="https://arcgis.gis.lacounty.gov/arcgis/rest/services/DRP/GISNET_Public/MapServer/434",
    FIRE="https://arcgis.gis.lacounty.gov/arcgis/rest/services/LACounty_Dynamic/Hazards/MapServer/18",
    LB="https://services6.arcgis.com/yCArG7wGXGyWLqav/arcgis/rest/services/",
    LA="https://zimas.lacity.org/arcgis/rest/services/zma/zimas/MapServer/";
var $=function(i){return document.getElementById(i)},NS="http://www.w3.org/2000/svg";
var lots=[],blds=[],mine=null,size=400,home=null,box=[20,20],pt=[0,0],run=0,haveBlds=false,lastW=0;

function say(t,bad){$("msg").textContent=t;$("msg").className=bad?"bad":""}
function count(p){try{navigator.sendBeacon("https://chordloop-studio.onrender.com/v",JSON.stringify({t:"view",p:"/backyard/"+p}))}catch(e){}}
function num(n){return Math.round(n).toLocaleString("en-US")}
function title(s){return s.toLowerCase().replace(/(^|[\s-])[a-z]/g,function(x){return x.toUpperCase()})}

function geocode(q){return new Promise(function(ok,no){
  var cb="cb"+Date.now(),s=document.createElement("script"),t=setTimeout(function(){end();no(new Error("slow"))},15000);
  function end(){clearTimeout(t);s.remove();window[cb]=function(){}}
  window[cb]=function(d){end();ok((d&&d.result&&d.result.addressMatches)||[])};
  s.onerror=function(){end();no(new Error("net"))};
  s.src="https://geocoding.geo.census.gov/geocoder/locations/onelineaddress?benchmark=Public_AR_Current&format=jsonp&callback="+cb+"&address="+encodeURIComponent(q);
  document.head.appendChild(s)})}
function ask(url,p,extra){
  var q=new URLSearchParams(Object.assign({geometry:p[0]+","+p[1],geometryType:"esriGeometryPoint",inSR:4326,spatialRel:"esriSpatialRelIntersects",outFields:"*",returnGeometry:false,f:"json"},extra||{}));
  return fetch(url+"/query?"+q).then(function(r){return r.json()}).then(function(j){if(j.error||!j.features)throw new Error("layer");return j.features})}

function el(n,at,p){var e=document.createElementNS(NS,n);for(var k in at)e.setAttribute(k,at[k]);p.appendChild(e);return e}
function draw(){
  var m=$("map");m.textContent="";
  var xs=[],ys=[];mine.rs[0].forEach(function(p){xs.push(p[0]);ys.push(p[1])});
  var x0=Math.min.apply(0,xs),x1=Math.max.apply(0,xs),y0=Math.min.apply(0,ys),y1=Math.max.apply(0,ys),pad=Math.max(24,.18*Math.max(x1-x0,y1-y0));
  var W=m.clientWidth||340,H=m.clientHeight||340,k=Math.min(W/(x1-x0+2*pad),H/(y1-y0+2*pad)),cx=(x0+x1)/2,cy=(y0+y1)/2;
  lastW=W;m.setAttribute("viewBox","0 0 "+W+" "+H);
  var X=function(p){return(W/2+(p[0]-cx)*k).toFixed(1)+" "+(H/2-(p[1]-cy)*k).toFixed(1)};
  var path=function(rs){return rs.map(function(r){return"M"+r.map(X).join("L")+"Z"}).join("")};
  lots.forEach(function(l){if(l===mine)return;var e=el("path",{d:path(l.rs),"class":"near","fill-rule":"evenodd"},m);e.addEventListener("click",function(){choose(l,true)})});
  el("path",{d:path(mine.rs),"class":"mine","fill-rule":"evenodd"},m);
  blds.forEach(function(b){el("path",{d:path(b),"class":"bld","fill-rule":"evenodd"},m)});
  var th=angle(mine.rs),L=turn(mine.rs,-th),B=blds.map(function(b){return turn(b,-th)}),g=el("g",{},m);
  var r=el("rect",{x:-box[0]*k/2,y:-box[1]*k/2,width:box[0]*k,height:box[1]*k,"class":"home",transform:"rotate("+(-th*180/Math.PI)+")"},g);
  el("text",{y:5},g).textContent=num(size);
  var put=function(){var q=X(home).split(" "),h=turn([[home]],-th)[0][0];g.setAttribute("transform","translate("+q[0]+" "+q[1]+")");var ok=clear(L,B,h[0],h[1],box[0],box[1]);r.setAttribute("class","home"+(ok?"":" no"));tell(ok)};put();
  g.addEventListener("pointerdown",function(e){e.preventDefault();var s=[e.clientX,e.clientY],o=home.slice();g.setPointerCapture(e.pointerId);
    var mv=function(v){home=[o[0]+(v.clientX-s[0])/k,o[1]-(v.clientY-s[1])/k];put()},up=function(){g.removeEventListener("pointermove",mv);g.removeEventListener("pointerup",up);g.removeEventListener("pointercancel",up)};
    g.addEventListener("pointermove",mv);g.addEventListener("pointerup",up);g.addEventListener("pointercancel",up)})}

function row(t,d,a){var v=document.createElement("div"),x=document.createElement("dt"),b=document.createElement("dd");x.textContent=t;b.textContent=d;if(a){var l=document.createElement("a");l.href=a[1];l.textContent=a[0];b.append(" ",l)}v.append(x,b);$("facts").appendChild(v)}
function cityOf(l){return l.a.TaxRateCity?String(l.a.TaxRateCity).trim():""}
function capFor(c){return/^LOS ANGELES$/i.test(c)?1200:800}
function sizesFor(c){for(var o=[],s=200;s<=capFor(c);s+=50)o.push(s);return o}

/* The block is box[0] x box[1] feet. Sliders set it, "Turn" swaps it, "Find a spot" searches. */
function show(){$("w").value=box[0];$("d").value=box[1];$("wv").textContent=box[0]+" ft";$("dv").textContent=box[1]+" ft";size=box[0]*box[1];$("sqft").textContent=num(size)+" sq ft"}
function tell(ok){var cap=mine?capFor(cityOf(mine)):800;
  $("fits").textContent=(!haveBlds?"We can't check this spot without the building map.":ok?"Fits here, as far as the map shows.":"Too close to a building or lot line here.")+(size>cap?" Over "+num(cap)+" sq ft, "+(cap===800?"your city can say no.":"the city's limit for a detached home."):"");
  $("fits").className=ok||!haveBlds?"":"bad"}
function pick(w,d,spot){box=[w,d];home=spot||home||middle(mine.rs);show();draw()}
function find(){var p=place(mine.rs,blds,pt,box);if(p)pick(p.w,p.h,p.at);else{$("fits").textContent="We couldn't find a spot for "+num(size)+" sq ft in this shape. Try narrower or shorter.";$("fits").className="bad"}}

function choose(l,tapped){
  mine=l;var c=cityOf(l),sz=sizesFor(c),id=++run,res=null;
  if(tapped)$("where").textContent=l.a.SitusAddress?title(l.a.SitusAddress):"The lot you picked";
  if(haveBlds)res=fit(l.rs,blds,pt,sz);
  var sp=res&&(res.now||res.cleared||{}).spot;home=null;if(sp)pick(sp.w,sp.h,sp.at);else pick(20,20,middle(l.rs));
  var A=area(l.rs),v,n,many=l.a.Units1>1||/two|three|four|five|apart|condo/i.test(l.a.UseDescription||""),homeLot=/resid/i.test(l.a.UseType||"");
  if(A>2e5){v="This lot is too big to check here.";n="We only size up ordinary home lots."}
  else if(!res){v="We drew your lot, but couldn't load its buildings.";n="Drag the yellow block to try spots, and allow for your house."}
  else if(!res.own.length){v=res.now?"The map shows open land with room for a home of "+num(res.now.size)+" sq ft.":"We couldn't find room on this lot.";n="No building shows on this lot. A backyard home has to go with a main home."}
  else if(res.now){v=res.now.size===sz[sz.length-1]?"It looks like there's room for the full "+num(res.now.size)+" sq ft.":"It looks like up to about "+num(res.now.size)+" sq ft could fit.";n=res.cleared?"If the smaller buildings on the lot came down, up to "+num(res.cleared.size)+" sq ft could fit.":"The yellow block shows one spot. Drag it, or change its size below."}
  else if(res.cleared){v="There's no open spot right now, but "+num(res.cleared.size)+" sq ft could fit if the smaller buildings came down.";n="Converting a garage is often another way to do it, and follows easier rules."}
  else{v="We couldn't find room for a separate home of 200 sq ft or more.";n="Converting a garage or part of the house may still work, and follows easier rules."}
  $("verdict").textContent=v;$("vnote").textContent=n;
  $("facts").textContent="";
  row("Lot size","About "+num(Math.round(A/50)*50)+" sq ft");
  row("On it now",(homeLot?"Residential":l.a.UseType||"Unknown use")+(l.a.UseDescription?", "+String(l.a.UseDescription).toLowerCase():"")+", according to the county assessor."+(homeLot?(many?" Lots with more than one home follow different rules.":""):" Backyard homes need a lot that allows housing."));
  var where=/unincorporated/i.test(c)?"Unincorporated Los Angeles County":c?title(c):"Unknown";
  row("Who decides",where+(/unincorporated/i.test(c)?". The county handles your permit.":c?". That city handles your permit.":"."));
  row("State law","On a lot with a house, cities have to allow one new detached home of up to 800 sq ft and 16 feet tall, 4 feet from the side and rear lines.",["State handbook","https://www.hcd.ca.gov/sites/default/files/docs/policy-and-research/adu-handbook-update.pdf"]);
  document.querySelectorAll("[data-city]").forEach(function(e){e.hidden=e.dataset.city!==(/^LONG BEACH$/i.test(c)?"lb":/^LOS ANGELES$/i.test(c)?"la":/unincorporated/i.test(c)?"county":"other")});
  if($("othercity"))$("othercity").textContent=c?title(c):"your city";
  trim(res&&res.now?res.now.size:0);
  var p=l.back(middle(l.rs)),bad=function(){return null},say2=function(phone){return"We couldn't check this just now. Ask the city"+(phone?" at "+phone:"")+"."};
  if(/^LONG BEACH$/i.test(c))return Promise.all(["Zoning","Coastal_Zone","HistoricDistricts"].map(function(x){return ask(LB+x+"/FeatureServer/0",p).catch(bad)})).then(function(r){
    if(id!==run)return;var ph="562-570-6194",s=r[0]&&r[0][0]&&r[0][0].attributes.ZONING_SYMBOL;
    row("Zoning",!r[0]?say2(ph):!s?"The map shows no zone here. Ask the city.":/^R-?[12](?!\d)/i.test(s)?s+". A one- or two-family zone, which is what the city's pre-approved plans are for.":s+". Not a standard one- or two-family zone. Ask the Planning Bureau at "+ph+" first.");
    row("Coastal zone",!r[1]?say2(ph):r[1].length?"Yes. You'll need a local coastal permit too, and same-day counter review isn't available.":"No, according to the city's map.");
    row("Historic district",!r[2]?say2(ph):r[2].length?"Yes, "+(r[2][0].attributes.HISTORIC_SITE||"a historic district")+". You'll need a Certificate of Appropriateness.":"No. Individual landmarks aren't checked here.")});
  if(/^LOS ANGELES$/i.test(c))return Promise.all([ask(LA+"1902",p).catch(bad),ask(LA+"1901",p).catch(bad),ask(LA+"1605",p).catch(bad),ask(FIRE,p).catch(bad)]).then(function(r){
    if(id!==run)return;var z=(r[0]&&r[0][0]&&r[0][0].attributes.ZONE_CMPLT)||(r[1]&&r[1][0]&&r[1][0].attributes.ZONE_CODE)||"",hill=/-H(-|$)|HCR/.test(z),fire=r[3]&&r[3].some(function(f){return/very high/i.test(JSON.stringify(f.attributes))});
    row("Zoning",z?z+(/^[\[(QTFD\])]*(R1|R2|RD|RS|RE|RA|RW|RU|RZ|R3|R4|R5)/.test(z)?". A residential zone.":". Ask City Planning whether housing is allowed."):r[0]&&r[1]?"The map shows no zone here. Ask City Planning.":say2());
    row("Coastal zone",!r[2]?say2():r[2].length?"Yes. Expect a coastal permit on top of the building permit.":"No, according to the city's map.");
    row("Historic zone",!z?say2():/HPOZ/.test(z)?"Yes, this is in a historic preservation zone (HPOZ), so expect a design check.":"No HPOZ in the zoning. Individual landmarks aren't checked here.");
    row("Hills and fire",!r[3]||!z?say2():hill&&fire?"Both a hillside area and a very high fire hazard zone. The city restricts backyard homes here. Talk to City Planning before you spend anything.":fire?"In a very high fire hazard zone. Expect stricter building rules.":hill?"In a hillside area. Expect extra rules.":"Neither shows on the maps.")});
  return Promise.resolve()}

function trim(max){var n=0,rows=document.querySelectorAll("[data-sf]");rows.forEach(function(r){r.hidden=max>0&&+r.dataset.sf>max+60;if(!r.hidden)n++});
  if($("howmany"))$("howmany").textContent=max>0?"Showing "+n+" of "+rows.length+": the ones about the size we think fits, or smaller.":"Showing all "+rows.length+"."}

$("f").addEventListener("submit",function(e){
  e.preventDefault();var q=$("a").value.trim();if(!q)return;
  if(!/,|\bca\b|\d{5}$/i.test(q))q+=", "+(document.body.dataset.town||"Los Angeles")+", CA";else if(!/\bca\b|\d{5}$/i.test(q))q+=", CA";
  $("go").disabled=true;say("Looking up your lot…");$("result").hidden=true;
  geocode(q).then(function(ms){
    var m=ms[0];if(!m)throw new Error("none");
    var o=[m.coordinates.x,m.coordinates.y],G=local(o),st=m.matchedAddress.toUpperCase();
    var near={distance:90,units:"esriSRUnit_Meter",returnGeometry:true,outSR:4326};
    return Promise.all([
      ask(COUNTY,o,Object.assign({},near,{outFields:"AIN,SitusHouseNo,SitusStreet,SitusAddress,TaxRateCity,UseType,UseDescription,Units1"})),
      ask(BUILD,o,Object.assign({},near,{distance:120,outFields:"HEIGHT"})).catch(function(){return null})
    ]).then(function(r){
      var seen={},conv=function(f){return f.geometry.rings.map(function(x){return x.map(G.to)})};
      lots=[];pt=[0,0];
      r[0].forEach(function(f){if(!f.geometry||!f.geometry.rings)return;var rs=conv(f),k=rs[0][0].map(Math.round).join()+Math.round(area(rs));
        if(seen[k])return;seen[k]=1;var a=f.attributes||{},no=st.split(" ")[0],s=(a.SitusStreet||"").split(" ")[0];
        lots.push({rs:rs,back:G.back,a:a,d:dist([0,0],rs),hit:a.SitusHouseNo===no&&s&&st.indexOf(s)>0})});
      if(!lots.length)throw new Error("nolot");
      haveBlds=!!r[1];blds=(r[1]||[]).filter(function(f){return f.geometry&&f.geometry.rings}).map(conv);
      lots.sort(function(a,b){return(b.hit-a.hit)||a.d-b.d||area(a.rs)-area(b.rs)});
      $("where").textContent=title(m.matchedAddress.split(",").slice(0,2).join(","));
      $("sure").textContent=lots[0].hit?"The county lists this address for the green lot.":"The green lot is our best guess. If it's wrong, tap yours.";
      $("result").hidden=false;say("");
      var done=choose(lots[0]);$("result").scrollIntoView();$("where").focus({preventScroll:true});count("lookup");return done})
  }).catch(function(err){
    say(err.message==="none"?"We couldn't find that address. Add the city, and leave off any unit number.":
        err.message==="nolot"?"We found the address, but it isn't on a Los Angeles County lot we can see.":
        "The map service didn't answer. Please try again in a minute.",true);count("lookup-failed")
  }).then(function(){$("go").disabled=false})});
["w","d"].forEach(function(i){$(i).addEventListener("input",function(){if(mine)pick(+$("w").value,+$("d").value)})});
$("turn").addEventListener("click",function(){if(mine)pick(box[1],box[0])});
$("find").addEventListener("click",function(){if(mine&&haveBlds)find()});
document.querySelectorAll("[data-call]").forEach(function(a){a.addEventListener("click",function(){count("call-designer")})});
window.addEventListener("resize",function(){if(mine&&!$("result").hidden&&$("map").clientWidth!==lastW)draw()});
})(this);
