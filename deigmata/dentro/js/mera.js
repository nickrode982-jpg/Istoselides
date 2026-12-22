/* the day: one slider moves the light, the clock and what is left in the window */
(()=>{const r=document.querySelector('#hour'),im=[...document.querySelectorAll('.light img')],ck=document.querySelector('#clock'),told=document.querySelector('#told'),ov=document.querySelector('#oven');
const SAY=[[7,'Ανοίγουμε. Ο φούρνος δουλεύει ήδη μια ώρα.'],[8,'Η ώρα που βιάζονται όλοι. Ο εσπρέσο βγαίνει σε μισό λεπτό.'],[9.5,'Ησυχάζει. Τα τραπέζια στο παράθυρο έχουν ήλιο.'],[10,'Δεύτερο ταψί κρουασάν, ζεστό.'],[11.5,'Ώρα για φίλτρου και για κέικ.'],[13,'Μεσημέρι. Βγαίνουν τοστ και φρέντο.'],[14.5,'Τελευταία παραγγελία. Σε λίγο ποτίζουμε τον φίκο.'],[15,'Κλείνουμε. Τα λέμε αύριο, αν δεν είναι Δευτέρα.']];
const GONE={krouasan:13,krouasans:12,koulouri:11.5,tyropita:14,tost:15,keik:15,milopita:15};
let had='';function set(){const h=+r.value,m=(h-7)/8;ck.textContent=`${Math.floor(h)}:${String(Math.round(h%1*60)).padStart(2,'0')}`;r.setAttribute('aria-valuetext',ck.textContent);told.textContent=SAY.filter(s=>s[0]<=h).pop()[1];
 im[1].style.opacity=Math.min(1,Math.max(0,m*2.4-.2));im[2].style.opacity=Math.max(0,m*2.2-1.2);
 const k=h>=15?'':FOOD.filter(f=>f.h<=h).map(f=>f.id+(h>=GONE[f.id]?'x':(h-f.h<.5||f.id=='krouasan'&&h>=10&&h<10.5)?'!':'')).join();if(k===had&&h<15)return;had=k;
 ov.innerHTML=h>=15?'<li><span>Άδεια. Αύριο το πρωί έχει φρέσκα.</span></li>':k.split(',').map(c=>{const f=FOOD.find(f=>f.id==c.replace(/[x!]$/,''));return`<li class="${c.endsWith('x')?'gone':''}"><span>${f.n}</span>${c.endsWith('!')?'<em>ζεστό</em>':c.endsWith('x')?'<span>τέλος</span>':''}<span>${money(f.p)}</span></li>`}).join('')}
r.oninput=set;const n=new Date,h=n.getHours()+n.getMinutes()/60;if(n.getDay()!=1&&h>7&&h<15)r.value=Math.round(h*4)/4;set()})();
