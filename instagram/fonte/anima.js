const $=s=>document.querySelector(s),cl=x=>Math.min(1,Math.max(0,x)),sai=x=>1-(1-x)**4,vai=x=>x<.5?4*x**3:1-(2-2*x)**3/2;
const p=(t,a,d,e=sai)=>e(cl((t-a)/d));
document.querySelectorAll('h1').forEach(h=>{const w=document.createTreeWalker(h,4),ns=[];while(w.nextNode())ns.push(w.currentNode);
 if(h.querySelector('i'))return;ns.forEach(n=>{const f=document.createDocumentFragment();n.data.split(' ').forEach((x,i)=>{if(i)f.append(' ');const s=document.createElement('span');s.textContent=x;s.className='w';f.append(s)});n.replaceWith(f)})});
const entra=(h,t,a)=>h.querySelectorAll('.w').forEach((w,i)=>{const k=p(t,a+i*.09,.55);w.style.transform=`translateY(${(1-k)*90}px)`;w.style.opacity=cl(k*1.6)});
const sobe=(e,t,a,y=80)=>{const k=p(t,a,.55);e.style.transform=`translateY(${(1-k)*y}px)`;e.style.opacity=cl(k*1.6)};
// cada cena sobe como uma folha por cima da anterior; C = [[seletor, segundo em que entra], ...]
const cenas=(C,t)=>C.forEach(([id,a],i)=>{const e=$(id),f=C[i+1]?C[i+1][1]+.7:99,k=i?p(t,a,.65,vai):1;e.style.visibility=t>=a&&t<f?'visible':'hidden';e.style.transform=`translateY(${(1-k)*1920}px)`;e.style.borderRadius=`${(1-k)*160}px ${(1-k)*160}px 0 0`});
const balao=(b,t,a)=>{const k=p(t,a,.45);b.style.opacity=cl(k*2);b.style.transform=`scale(${.7+.3*k})`;b.style.transformOrigin=b.classList.contains('n')?'100% 100%':'0 100%'};
