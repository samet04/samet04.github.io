(function(){
'use strict';
var d=document.documentElement,$=function(i){return document.getElementById(i)},still=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------- Sprache, Navigation, Einblenden */
function lang(l){d.lang=l;$('lang').textContent=l==='de'?'EN':'DE';$('lang').setAttribute('aria-label',l==='de'?'Switch to English':'Auf Deutsch umschalten');
  $('pause').setAttribute('aria-label',l==='de'?'Animation anhalten oder starten':'Pause or play animation');document.title='Samet Azak – '+(l==='de'?'Projekte':'Projects')}
$('lang').onclick=function(){var l=d.lang==='de'?'en':'de';lang(l);try{localStorage.setItem('sa-lang',l)}catch(e){}};
lang(d.lang);
function nav(){$('nav').classList.toggle('solid',scrollY>30)}addEventListener('scroll',nav,{passive:true});nav();
var see=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');see.unobserve(e.target)}})},{rootMargin:'0px 0px -12% 0px'});
document.querySelectorAll('.reveal').forEach(function(e){see.observe(e)});
var here=new IntersectionObserver(function(es){es.forEach(function(e){var a=document.querySelector('.links a[href="#'+e.target.id+'"]');if(a)a.classList.toggle('on',e.isIntersecting)})},{rootMargin:'-45% 0px -50% 0px'});
document.querySelectorAll('section[id]').forEach(function(e){here.observe(e)});
var clip=$('clip');
if(still)clip.controls=true;else new IntersectionObserver(function(es){if(es[0].isIntersecting){var p=clip.play();if(p)p.catch(function(){})}else clip.pause()}).observe(clip);

/* ---------------- ASCII-Bühne: zu jedem Projekt eine kleine Szene */
var cv=$('ascii'),g=cv.getContext('2d'),RAMP=' .:-=+*#%@|/',CW=9,CH=15,
COL=['#5c5c63','#e9be43','#f3e2a6','#c9ced8','#6fa8e8','#b9c2f7','#7f86c9','#f08a6c','#e27fb4'],
SC=[['wetter','Wettermonitor'],['aircraft','Aircraft Monitor'],['asciilive','ascii//live'],['eventone','Eventone'],['bambu','Bambu Printer Monitor']],
HOLD=7,FADE=1.3,W,H,cols,rows,cx,cy,un,dpr,atlas,rnd,zb,lb,mx=-1e4,my=0,ch=0,co=0;
function hash(a,b){var s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)}
function set(v,c){ch=v<=0?0:Math.min(9,Math.ceil(v*9));co=c}
function size(){
  var r=cv.getBoundingClientRect();if(!r.width)return;W=r.width;H=r.height;dpr=Math.min(2,devicePixelRatio||1);cv.width=W*dpr;cv.height=H*dpr;
  cols=Math.ceil(W/CW);rows=Math.ceil(H/CH);var small=W<861;
  cx=small?W*.5:W*.72;cy=small?H*.29:H*.49;un=small?Math.min(W*.42,H*.21):Math.min(W*.24,H*.38);
  rnd=new Float32Array(cols*rows);for(var i=0;i<rnd.length;i++)rnd[i]=Math.random();
  zb=new Float32Array(cols*rows);lb=new Float32Array(cols*rows);
  atlas=document.createElement('canvas');atlas.width=RAMP.length*CW*dpr;atlas.height=COL.length*CH*dpr;
  var a=atlas.getContext('2d');a.scale(dpr,dpr);a.font='600 13px '+getComputedStyle(d).getPropertyValue('--mono');a.textAlign='center';a.textBaseline='middle';
  COL.forEach(function(c,y){a.fillStyle=c;for(var x=0;x<RAMP.length;x++)a.fillText(RAMP[x],(x+.5)*CW,(y+.5)*CH)});
}
var CLOUD=[[-.52,.04,.25],[-.2,-.13,.34],[.2,-.06,.3],[.5,.07,.22],[0,.1,.3]];
function wetter(x,y,t,i,j){
  var dx=Math.sin(t*.5)*.05,k,c,q,m=0,X=x-dx,Y=y+.18;
  if(Y<.24)for(k=0;k<5;k++){c=CLOUD[k];q=1-Math.hypot(X-c[0],Y-c[1])/c[2];if(q>m)m=q}
  if(m>.02)return set(.42+m*.45-Y*.7,3);
  var sx=x-.42,sy=y+.55,r=Math.hypot(sx,sy);
  if(r<.27)return set(.95-r*1.1,1);
  if(r<.46&&r>.32&&Math.cos(Math.atan2(sy,sx)*10+t*.7)>.55)return set(.42,1);
  if(y>.05&&y<.98&&Math.abs(X)<.66){var h=hash(i,3),p=(j*.045-t*(.9+h*.7)+h*9)%1;if(p<0)p+=1;if(h>.42&&p>.76){ch=10;co=4;return}}
  if(y>.98&&y<1.04&&Math.abs(x)<.8&&hash(i,Math.floor(t*7))>.6)return set(.25,4);
  set(0,0)}
var BL=[[.45,-.5],[-.62,-.2],[-.3,.55],[.7,.25],[.12,-.78],[-.15,-.32]];
function aircraft(x,y,t){
  var r=Math.hypot(x,y),k,b,A=t*1.1,P=6.2832;if(r>1.02)return set(0,0);
  for(k=0;k<6;k++){b=BL[k];var bx=b[0]+t*.012*(k%2?1:-1),by=b[1]+t*.006,q=Math.abs(x-bx),w=Math.abs(y-by);
    if((q<.1&&w<.022)||(q<.022&&w<.075)){var e=((A-Math.atan2(by,bx))%P+P)%P;return set(.95-e*.07,e<2?2:1)}}
  var s=((A-Math.atan2(y,x))%P+P)%P,v=s<1.1?(1.1-s)*.5:0;
  if(Math.abs(r-.98)<.022||Math.abs(r-.66)<.02||Math.abs(r-.33)<.02)return v>.12?set(v+.2,1):set(.32,4);
  if(Math.abs(x)<.012||Math.abs(y)<.02)return set(.2,4);
  set(v,1)}
function torus(t){
  zb.fill(0);lb.fill(0);var A=t*.8,B=t*.45,cA=Math.cos(A),sA=Math.sin(A),cB=Math.cos(B),sB=Math.sin(B);
  for(var a=0;a<6.283;a+=.055){var ct=Math.cos(a),st=Math.sin(a);for(var p=0;p<6.283;p+=.018){
    var cp=Math.cos(p),sp=Math.sin(p),R=2+ct,X=R*(cB*cp+sA*sB*sp)-st*cA*sB,Y=R*(sB*cp-sA*cB*sp)+st*cA*cB,z=1/(6.5+cA*R*sp+st*sA),
    c=(cx+X*z*un*1.95)/CW|0,r=(cy-Y*z*un*1.95)/CH|0,n=r*cols+c;
    if(c>=0&&c<cols&&r>=0&&r<rows&&z>zb[n]){zb[n]=z;lb[n]=.12+.62*Math.max(0,cp*ct*sB-cA*ct*sp-sA*st+cB*(cA*st-ct*sA*sp))}}}}
function ascii(x,y,t,i,j){var n=j*cols+i;if(!(zb[n]>0))return set(0,0);var l=lb[n];set(l,l>.62?2:l>.3?1:8)}
function eventone(x,y,t){
  if(Math.abs(x)>1.1)return set(0,0);var q=(x+1.1)/2.2*17,k=Math.floor(q);if(q-k>.66)return set(0,0);
  var h=.5+.24*Math.sin(t*2.1+k*.7)+.17*Math.sin(t*3.7-k*1.3)+.1*Math.sin(t*6.1+k*2.1);h*=1.25*(1-Math.abs(k-8)*.045);
  var b=.72-y;if(b<0)return b>-.2?set(.24+b,6):set(0,0);
  if(b<h)return set(.35+b*.5,b>h-.12?2:b>.55?5:6);
  var pk=h+.12+.05*Math.sin(t+k);if(Math.abs(b-pk)<.022)return set(.4,1);set(0,0)}
function bambu(x,y,t){
  var p=Math.min(1,(t%HOLD)/(HOLD-1.4)),top=.72-p*1.25,nx=Math.sin(t*5)*.3;
  if(y>.74&&y<.8&&Math.abs(x)<.85)return set(.5,0);
  if(p<1){var ny=y-top;if(ny<-.03&&ny>-.34){var w=ny>-.13?(-ny)*.75:.12;if(Math.abs(x-nx)<w)return set(ny>-.13?.75:.5,3)}
    if(Math.abs(ny+.29)<.022&&Math.abs(x)<.95)return set(.28,0)}
  if(y<=.74&&y>=top){var u=(.72-y)/1.25,r=.34+.15*Math.sin(u*5.2+.4);if(Math.abs(x)<r){
    var a=Math.asin(x/r),s=.5+.5*Math.sin(a*6+u*7);if(p<1&&y-top<.045)return set(.95,2);return set(.22+.42*Math.cos(a-.5)+.26*s,7)}}
  set(0,0)}
var FN=[wetter,aircraft,ascii,eventone,bambu],clock=0,last=0,shown=-1;
function draw(){
  var n=Math.floor(clock/HOLD)%5,t=clock%HOLD,mix=t>HOLD-FADE?(t-HOLD+FADE)/FADE:0,m=(n+1)%5,T=clock,tw=Math.floor(clock*2);
  if((mix>.5?m:n)!==shown){shown=mix>.5?m:n;$('now').textContent=SC[shown][1];$('now').href='#'+SC[shown][0]}
  if(n===2||(m===2&&mix))torus(T);
  g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
  for(var j=0,i,id=0;j<rows;j++)for(i=0;i<cols;i++,id++){
    var px=(i+.5)*CW,py=(j+.5)*CH,dx=px-mx,dy=py-my,q=dx*dx+dy*dy,ii=i,jj=j;
    if(q<12100){var f=(1-Math.sqrt(q)/110)*.55;px-=dx*f;py-=dy*f;ii=Math.max(0,Math.min(cols-1,px/CW|0));jj=Math.max(0,Math.min(rows-1,py/CH|0))}
    var k=rnd[id]<mix?m:n;
    // Der Drucker beginnt beim Überblenden schon mit Schicht null
    FN[k]((px-cx)/un,(py-cy)/un,k===4&&k===m&&mix?0:T,ii,jj);
    if(mix&&ch&&Math.abs(rnd[id]-mix)<.09)ch=1+(rnd[id]*97+tw|0)%9;
    if(!ch&&rnd[id]>.985){ch=(tw+id)%7<3?1:2;co=0}
    if(ch)g.drawImage(atlas,ch*CW*dpr,co*CH*dpr,CW*dpr,CH*dpr,i*CW,j*CH,CW,CH);
  }}
var on=true,run=!still,raf=0;
function tick(now){raf=0;if(!on||!run)return;raf=requestAnimationFrame(tick);if(now-last<31)return;clock+=Math.min(.1,(now-last)/1000);last=now;draw()}
function wake(){d.classList.toggle('paused',!run);if(on&&run&&!raf){last=performance.now();raf=requestAnimationFrame(tick)}}
$('pause').onclick=function(){run=!run;wake()};
$('top').addEventListener('pointermove',function(e){var r=cv.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top});
$('top').addEventListener('pointerleave',function(){mx=-1e4});
new IntersectionObserver(function(e){on=e[0].isIntersecting;wake()}).observe(cv);
var rs;addEventListener('resize',function(){clearTimeout(rs);rs=setTimeout(function(){size();draw()},120)});
var h=/[?&]szene=(\d)/.exec(location.search);clock=(h?+h[1]:0)*HOLD+(still?3:0);
size();draw();wake();

/* ---------------- Neue öffentliche Repositories automatisch ergänzen */
fetch('https://api.github.com/users/samet04/repos?per_page=100&sort=created').then(function(r){return r.ok?r.json():[]}).then(function(a){
  var known={'samet04.github.io':1,'samet04':1};
  document.querySelectorAll('[data-repo]').forEach(function(e){known[e.dataset.repo.toLowerCase()]=1});
  a.forEach(function(r){
    if(r.fork||r.archived||known[r.name.toLowerCase()])return;
    var li=document.createElement('li'),l=document.createElement('a'),h=document.createElement('h3'),p=document.createElement('p');
    l.href=r.has_pages?'/'+r.name+'/':r.html_url;h.textContent=r.name;p.textContent=r.description||'';l.append(h,p);li.append(l);$('list').append(li)})
}).catch(function(){});
})();
