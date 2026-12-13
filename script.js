/* Offline-safe interactive SVG visualization. All values from the included Gapminder dataset. */
'use strict';
(function(){
const raw=window.GAPMINDER_DATA;
const error=document.getElementById('error');
if(!Array.isArray(raw)||!raw.length){error.hidden=false;error.textContent='Dataset did not load. Make sure data/gapminder-data.js is uploaded alongside index.html.';return;}
const allData=raw.map(d=>({country:d[0],continent:d[1],year:d[2],lifeExp:d[3],pop:d[4],gdpPercap:d[5]}));
const years=[...new Set(allData.map(d=>d.year))].sort((a,b)=>a-b);
const colors={Africa:'#ef8f64',Americas:'#3995c3',Asia:'#8b79d4',Europe:'#58ac8b',Oceania:'#d6aa45'};
const svg=document.getElementById('chart'),tooltip=document.getElementById('tooltip');
const yearInput=document.getElementById('year'),metricInput=document.getElementById('metric'),regionInput=document.getElementById('region'),countryInput=document.getElementById('country'),playBtn=document.getElementById('play-btn');
let yearIndex=years.length-1,metric='lifeExp',region='All',selected='',timer=null;
const W=800,H=470,margin={top:24,right:30,bottom:69,left:80}, iw=W-margin.left-margin.right,ih=H-margin.top-margin.bottom;
const NS='http://www.w3.org/2000/svg';
function el(tag,attrs={},text){const node=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))node.setAttribute(k,String(v));if(text!==undefined)node.textContent=text;return node}
function htmlNum(n){return Math.round(n).toLocaleString('en-US')}
function popLabel(n){return n>=1e9?(n/1e9).toFixed(2)+' billion':n>=1e6?(n/1e6).toFixed(1)+' million':htmlNum(n)}
function x(gdp){return margin.left+(Math.log(gdp)-Math.log(220))/(Math.log(120000)-Math.log(220))*iw}
function y(value){const max=metric==='lifeExp'?90:120000,min=metric==='lifeExp'?20:0;return margin.top+ih-(value-min)/(max-min)*ih}
function r(pop){return 3.5+Math.sqrt(Math.max(0,pop)/1350000000)*35.5}
function append(parent,tag,attrs={},text){const child=el(tag,attrs,text);parent.appendChild(child);return child}
function svgText(parent,x0,y0,text,attrs={}){return append(parent,'text',{x:x0,y:y0,fill:'#4a5b66','font-size':12,...attrs},text)}
function draw(){svg.replaceChildren(); const data=allData.filter(d=>d.year===years[yearIndex]&&(region==='All'||d.continent===region));
 const xs=[500,1000,3000,10000,30000,100000]; const ys=metric==='lifeExp'?[20,30,40,50,60,70,80,90]:[0,20000,40000,60000,80000,100000,120000];
 append(svg,'rect',{x:margin.left,y:margin.top,width:iw,height:ih,fill:'#fbfcfd'});
 for(const value of xs){const xx=x(value);append(svg,'line',{x1:xx,y1:margin.top,x2:xx,y2:margin.top+ih,stroke:'#dce5ec','stroke-width':1});svgText(svg,xx,margin.top+ih+21,'$'+(value>=1000?(value/1000)+'k':value),{'text-anchor':'middle'});}
 for(const value of ys){const yy=y(value);append(svg,'line',{x1:margin.left,y1:yy,x2:margin.left+iw,y2:yy,stroke:'#dce5ec','stroke-width':1});svgText(svg,margin.left-11,yy+4,metric==='lifeExp'?String(value):'$'+(value/1000)+'k',{'text-anchor':'end'});}
 append(svg,'line',{x1:margin.left,y1:margin.top+ih,x2:margin.left+iw,y2:margin.top+ih,stroke:'#687986','stroke-width':1.6});append(svg,'line',{x1:margin.left,y1:margin.top,x2:margin.left,y2:margin.top+ih,stroke:'#687986','stroke-width':1.6});
 svgText(svg,margin.left+iw/2,H-15,'GDP per capita (USD, logarithmic scale)',{'text-anchor':'middle','font-size':14,'font-weight':600});
 const yl=svgText(svg,19,margin.top+ih/2,metric==='lifeExp'?'Life expectancy (years)':'GDP per capita (USD)',{'text-anchor':'middle','font-size':14,'font-weight':600});yl.setAttribute('transform',`rotate(-90 19 ${margin.top+ih/2})`);
 // A selected-country trajectory makes longitudinal change legible instead of showing unrelated isolated bubbles.
 if(selected){const history=allData.filter(d=>d.country===selected).sort((a,b)=>a.year-b.year);if(history.length){append(svg,'polyline',{points:history.map(d=>`${x(d.gdpPercap)},${y(d[metric])}`).join(' '),fill:'none',stroke:'#273746','stroke-width':2.5,'stroke-dasharray':'6 4',opacity:.9});for(const d of history)append(svg,'circle',{cx:x(d.gdpPercap),cy:y(d[metric]),r:3.2,fill:'#273746'});}}
 for(const d of data.sort((a,b)=>b.pop-a.pop)){const active=d.country===selected;const circle=append(svg,'circle',{cx:x(d.gdpPercap),cy:y(d[metric]),r:r(d.pop),fill:colors[d.continent],opacity:selected&&!active?.28:.79,stroke:active?'#1c2b37':'#fff','stroke-width':active?3:1.2,tabindex:0,role:'button','aria-label':`${d.country}, life expectancy ${d.lifeExp.toFixed(1)}, income ${htmlNum(d.gdpPercap)} dollars`});
 circle.addEventListener('click',()=>choose(d.country));circle.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();choose(d.country)}});
 circle.addEventListener('mouseenter',ev=>showTip(ev,d));circle.addEventListener('mousemove',ev=>moveTip(ev));circle.addEventListener('mouseleave',hideTip);circle.addEventListener('focus',ev=>showTip(ev,d));circle.addEventListener('blur',hideTip);
 }
 if(selected){const current=data.find(d=>d.country===selected);if(current)svgText(svg,Math.min(W-20,x(current.gdpPercap)+12),Math.max(20,y(current[metric])-13),selected,{'font-size':13,'font-weight':700,fill:'#162a37','text-anchor':x(current.gdpPercap)>W-125?'end':'start'});}
 document.getElementById('year-label').textContent=String(years[yearIndex]);yearInput.value=String(yearIndex);
 const total=data.reduce((s,d)=>s+d.pop,0),avg=total?data.reduce((s,d)=>s+d.pop*d.lifeExp,0)/total:0;
 document.getElementById('stat-countries').textContent=String(data.length);document.getElementById('stat-life').textContent=total?avg.toFixed(1)+' years':'—';document.getElementById('stat-pop').textContent=popLabel(total);
 const chosen=allData.find(d=>d.country===selected&&d.year===years[yearIndex]);document.getElementById('selected-name').textContent=selected||'Explore a country';document.getElementById('selected-details').innerHTML=chosen?`<strong>${chosen.continent} · ${chosen.year}</strong><br>Life expectancy: ${chosen.lifeExp.toFixed(1)} years<br>GDP per capita: $${htmlNum(chosen.gdpPercap)}<br>Population: ${popLabel(chosen.pop)}<br><small>Dashed line shows this country's history.</small>`:'Choose a country or click a bubble to see its details and trajectory.';
}
function showTip(ev,d){tooltip.hidden=false;tooltip.innerHTML=`<strong>${d.country}</strong><br>${d.continent} · ${d.year}<br>Life expectancy: ${d.lifeExp.toFixed(1)} years<br>Income per person: $${htmlNum(d.gdpPercap)}<br>Population: ${popLabel(d.pop)}`;moveTip(ev)}
function moveTip(ev){const rect=document.querySelector('.chart-frame').getBoundingClientRect();const sx=ev.clientX||rect.left+70,sy=ev.clientY||rect.top+70;tooltip.style.left=Math.max(8,Math.min(rect.width-240,sx-rect.left+12))+'px';tooltip.style.top=Math.max(4,sy-rect.top-92)+'px'}
function hideTip(){tooltip.hidden=true}
function choose(c){selected=c;countryInput.value=c;draw()}
function stop(){if(timer!==null)clearInterval(timer);timer=null;playBtn.textContent='▶ Play'}
function play(){if(timer!==null){stop();return;}if(yearIndex===years.length-1)yearIndex=0;draw();playBtn.textContent='❚❚ Pause';timer=setInterval(()=>{if(yearIndex===years.length-1){stop();return;}yearIndex++;draw();},1000)}
const countries=[...new Set(allData.map(d=>d.country))].sort((a,b)=>a.localeCompare(b));for(const c of countries){const option=document.createElement('option');option.value=c;option.textContent=c;countryInput.appendChild(option)}
for(const [label,color] of Object.entries(colors)){const item=document.createElement('span');const dot=document.createElement('i');dot.className='dot';dot.style.background=color;item.appendChild(dot);item.append(label);document.getElementById('legend').appendChild(item)}
yearInput.max=String(years.length-1);
yearInput.addEventListener('input',e=>{stop();yearIndex=+e.target.value;draw()});metricInput.addEventListener('change',e=>{metric=e.target.value;draw()});regionInput.addEventListener('change',e=>{region=e.target.value;draw()});countryInput.addEventListener('change',e=>choose(e.target.value));playBtn.addEventListener('click',play);document.getElementById('clear-btn').addEventListener('click',()=>choose(''));document.getElementById('reset-btn').addEventListener('click',()=>{stop();yearIndex=years.length-1;metric='lifeExp';region='All';selected='';metricInput.value=metric;regionInput.value=region;countryInput.value='';draw()});
draw();
})();
