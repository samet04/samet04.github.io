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

/* ---------------- Aufmacher: echte ascii//live-Wallpaper im Wechsel */
var BASE='/AsciiLive/',EVERY=14000,SC=[['kirschbluete','Kirschblüte & Fuji','Cherry blossom & Fuji'],['synthwave','Synthwave','Synthwave'],['polarlicht','Polarlicht','Northern lights'],['torii','Torii im Wasser','Torii in the water']],
fr=document.querySelectorAll('iframe.hero-bg'),poster=$('poster'),cur=0,top_=0,on=true,run=!still,timer;
function name(){$('now').textContent=SC[cur][d.lang==='de'?1:2]}
function tell(f,p){if(f.contentWindow)f.contentWindow.postMessage({asciilive:'pause',paused:p},'*')}
function load(i){
  cur=i;var f=fr[top_],old=fr[1-top_];
  f.onload=function(){if(!f.getAttribute('src'))return;setTimeout(function(){
    f.classList.add('on');old.classList.remove('on');name();sync();
    setTimeout(function(){old.onload=null;old.src='about:blank'},1500)},200)};
  f.src=BASE+'wallpapers/'+SC[i][0]+'/index.html?lang='+d.lang+'&fpsMax=30';
}
function sync(){
  d.classList.toggle('paused',!run);tell(fr[top_],!(on&&run));clearTimeout(timer);
  if(on&&run)timer=setTimeout(function(){top_=1-top_;load((cur+1)%SC.length)},EVERY);
}
name();$('lang').addEventListener('click',name);
poster.onload=function(){poster.classList.add('on')};poster.src=BASE+'thumbs/hero-'+SC[0][0]+'.webp';
var started=run;if(run)load(0);else d.classList.add('paused');
$('pause').onclick=function(){run=!run;if(!started){started=true;load(0)}else sync()};
new IntersectionObserver(function(e){var v=e[0].isIntersecting;if(v===on)return;on=v;if(started)sync()}).observe($('top'));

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
