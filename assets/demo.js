(function(){
  const $=s=>document.querySelector(s), view=$('#view'), toast=$('#toast');
  let flow='rider', step=1, extra=null, pay='card', women=false, picked=0, timer;
  const PAY={cash:'cash',card:'card',wallet:'wallet'};

  // What each button on a screen does: [text on the button, action]. An action is a step
  // number, "flow:step", a screen name, a function, or a message to show.
  const NOPE='Not part of this demo';
  const LINKS={
    'Main':[['I need a ride','rider:2'],['I drive to campus','driver:2'],['عربي','Rides-ar'],['Log in',NOPE]],
    'details':[['Send me a code','+']], 'ddetails':[['Send me a code','+']],
    'code':[['Confirm','+'],['Send a new code','A new code is on its way']],
    'Home-pin':[['Confirm my home','+']],
    'Rides':[['Ahmed · Engineering','+'],['Hana · Arts','Open the 7:30 ride to continue'],['Karim · Medicine','Open the 7:30 ride to continue'],['My bookings','rider:8'],['Account',NOPE]],
    'Booking':[['Book my seat','+']],
    'booked':[['See my bookings','+'],['Add an emergency contact','Your contact would get the trip link and SOS alerts']],
    'bookings':[['Share trip','Live trip link copied'],['Cancel seat','Free to cancel until 5:30 AM'],['Tomorrow, 7:30 AM','+'],['Rides','rider:5'],['Account',NOPE]],
    'Trip':[['SOS','rider:10'],['Share live trip with family','Live trip link copied'],['On campus','rider:11'],['Picked up','rider:11']],
    'sos':[['I am safe now','rider:9']],
    'arrived':[['Send rating',()=>{say('Thanks. That is the whole rider flow');}],['Report a problem','You would get a case number to follow']],
    'Driver-verify':[['Continue','+'],['Car registration','The camera would open here']],
    'car':[['Save and post a ride','+']],
    'Driver-post':[['Post my ride','+']],
    'Driver-wallet':[['Request withdrawal','You can withdraw up to 3 times a week'],['Post a ride','driver:7'],['My rides','driver:9'],['Tomorrow, 7:30 AM','driver:9']],
    'start':[['Start trip','+'],['Post a ride','driver:7'],['Wallet','driver:8']],
    'driving':[['SOS','An alert would go to your contact and an admin'],['Sara did not show up','Sara would be marked as a no-show']],
    'done':[['Go to my wallet',()=>{say('That is the whole driver flow');}]],
    'Rides-ar':[]
  };

  function say(t){toast.textContent=t;toast.classList.add('on');clearTimeout(timer);timer=setTimeout(()=>toast.classList.remove('on'),2200);}
  function run(a){
    if(typeof a==='function')return a();
    if(a==='+')return go(flow,step+1);
    if(/^(rider|driver):\d+$/.test(a)){const p=a.split(':');return go(p[0],+p[1]);}
    if(window.SCREENS[a]){extra=a;return draw(18);}
    say(a);
  }
  function go(f,n){location.hash=f+'/'+n;}

  const norm=e=>e.textContent.replace(/\s+/g,' ').trim();
  // The clickable box for a text: the link or button around it, or the largest box that holds only that text.
  function target(root,text){
    let best=null;
    root.querySelectorAll('*').forEach(e=>{if(e.closest('svg'))return;const t=norm(e);if(t===text||(!best&&t.startsWith(text)))best=(best&&norm(best)===text&&t!==text)?best:(best||e);});
    if(!best)return null;
    let deep=[...root.querySelectorAll('*')].filter(e=>!e.closest('svg')&&norm(e)===text).pop()||[...root.querySelectorAll('b,span,p')].filter(e=>norm(e).startsWith(text)).pop();
    if(!deep)deep=best;
    const act=deep.closest('a,button'); if(act&&root.contains(act))return act;
    while(deep.parentElement&&deep.parentElement!==root&&norm(deep.parentElement)===norm(deep))deep=deep.parentElement;
    return deep;
  }
  function bind(el,fn,label){el.dataset.act=1;if(!/^(BUTTON)$/.test(el.tagName)){el.setAttribute('role','button');el.tabIndex=0;}if(label)el.setAttribute('aria-label',label);
    el.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();fn();});
    el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fn();}});}

  const HOOKS={
    Booking(r){
      const b=[...r.querySelectorAll('[role=radio]')], note=[...r.querySelectorAll('p')].find(p=>/charged after|Pay Ahmed/.test(p.textContent));
      const paint=()=>{b.forEach(x=>{const on=norm(x).toLowerCase()===pay;x.setAttribute('aria-checked',on);x.style.background=on?'#1A1A1A':'#fff';x.style.color=on?'#C6F135':'#1A1A1A';x.querySelector('svg').setAttribute('stroke',on?'#C6F135':'#1A1A1A');});
        note.lastChild.textContent=(pay==='cash'?'Pay Ahmed in cash':pay==='card'?'Card charged after the trip':'Wallet charged after the trip')+' · free cancellation until 5:30 AM';};
      b.forEach(x=>bind(x,()=>{pay=norm(x).toLowerCase();paint();}));paint();
    },
    'Driver-post'(r){
      const b=[...r.querySelectorAll('[aria-label="Ride type"] [role=radio]')];
      const paint=()=>b.forEach((x,i)=>{const on=(i===1)===women;x.setAttribute('aria-checked',on);x.style.background=on?(i?'#FF8DC7':'#C4B5FD'):'#fff';x.style.boxShadow=on?'3px 3px 0 #1A1A1A':'none';});
      b.forEach((x,i)=>bind(x,()=>{women=i===1;paint();if(women)say('Only women can book this ride. The driver can be a man or a woman');}));paint();
    },
    arrived(r){stars(r);}, done(r){stars(r);},
    driving(r){
      const third=women?'Nour':'Omar', names=['Sara','Mona',third], where=names.map(n=>'Waiting for '+n);
      const rows=names.map(n=>[...r.querySelectorAll('b')].find(b=>norm(b)===n).closest('div'));
      const h=r.querySelector('h1'), p=h.previousElementSibling, no=[...r.querySelectorAll('u')].pop(), tag=[...r.querySelectorAll('span')].find(s=>norm(s)==='Sara, at her home'), end=target(r,'End trip at campus');
      const mk=(t,css)=>{const s=document.createElement('span');s.textContent=t;s.style.cssText='border-radius:99px;font-weight:700;white-space:nowrap;flex:none;'+css;return s;};
      const paint=()=>{rows.forEach((row,i)=>{row.lastElementChild.remove();
          if(i<picked)row.append(mk('✓ Picked up','background:#C6F135;border:2px solid #1A1A1A;padding:3px 11px;font-size:12px'));
          else if(i===picked){const s=mk('Mark picked up','background:#1A1A1A;color:#C6F135;padding:9px 14px;font-size:13px');bind(s,()=>{picked++;toast.classList.remove('on');paint();});row.append(s);}
          else row.append(mk('Next','background:#fff;border:2px solid #1A1A1A;padding:3px 11px;font-size:12px'));});
        const all=picked>2; h.textContent=all?'Everyone is in':where[picked]; p.textContent=all?'3 of 3 picked up · on the way to campus':'Pickup '+(picked+1)+' of 3 · you have arrived';
        no.parentElement.style.visibility=all?'hidden':'visible'; if(!all)no.textContent=names[picked]+' did not show up';
        tag.textContent=all?'On the way':['Sara, at her home','Mona, Maadi Metro',third+(women?', at her home':', at his home')][picked];
        end.style.background=all?'#1A1A1A':'#dcdcd3'; end.style.color=all?'#C6F135':'#4a4a4a';};
      bind(end,()=>picked>2?go('driver',11):say('Pick up all three riders first')); bind(no,()=>say(names[Math.min(picked,2)]+' would be marked as a no-show')); paint();
    }
  };
  function stars(r){const s=[...r.querySelectorAll('svg')].filter(x=>x.getAttribute('stroke-width')==='1.6');let n=5;
    const paint=()=>s.forEach((x,i)=>x.setAttribute('fill',i<n?'#C6F135':'#fff'));
    s.forEach((x,i)=>bind(x,()=>{n=i+1;paint();},(i+1)+' stars'));}
  // Carry the chosen payment method into the later rider screens.
  function payText(h){if(pay==='card')return h;const cap=pay[0].toUpperCase()+pay.slice(1);
    return h.replace(/Price now · card/g,'Price now · '+pay).replace(/Paid by card/g,pay==='cash'?'Paid in cash':'Paid by '+pay).replace('· card, charged after the trip',pay==='cash'?'· pay Ahmed in cash':'· '+pay+', charged after the trip');}

  function draw(dx){
    const list=window.FLOWS[flow], key=extra||list[step-1][0];
    const rider=flow==='rider'; let h=window.SCREENS[key]; if(rider)h=payText(h);else if(women)h=h.replace(/Omar/g,'Nour').replace(/At his home/g,'At her home').replace(/>O</g,'>N<');
    view.innerHTML='<div class="in" style="--dx:'+dx+'px">'+h+'</div>'; toast.classList.remove('on');
    const r=view.firstChild.firstElementChild;
    (LINKS[key]||[]).forEach(([t,a])=>{if(key==='driving'&&/no.show|did not/.test(t))return;const el=target(r,t);if(el)bind(el,()=>run(a));else console.warn('No button',key,t);});
    if(HOOKS[key])HOOKS[key](r);
    const back=[...r.querySelectorAll('svg')].find(s=>/M19 12H5M11 6l-6 6 6 6/.test(s.innerHTML)); if(back&&key!=='Rides-ar')bind(back.parentElement,()=>extra?(extra=null,draw(-18)):step>1&&go(flow,step-1),'Back');
    r.querySelectorAll('a:not([data-act]),button:not([data-act])').forEach(e=>bind(e,()=>say(key==='Rides-ar'?'Every screen also works in Arabic':NOPE)));
    document.querySelectorAll('[data-flow]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.flow===flow));
    $('#steps').innerHTML=''; list.forEach((s,i)=>{const li=document.createElement('li'),b=document.createElement('button');b.type='button';b.textContent=s[1];if(!extra&&i===step-1)b.setAttribute('aria-current','step');b.onclick=()=>{extra=null;i+1===step?draw(0):go(flow,i+1);};li.append(b);$('#steps').append(li);});
    $('#where').textContent=extra?'Rides, in Arabic':step+' of '+list.length+' · '+list[step-1][1];
    $('#prev').disabled=!extra&&step===1; $('#next').disabled=!extra&&step===list.length;
  }
  function read(){const m=location.hash.match(/^#(rider|driver)\/(\d+)$/), old=step, of=flow; extra=null;
    if(m){flow=m[1];step=Math.min(Math.max(+m[2],1),window.FLOWS[flow].length);}else{flow='rider';step=1;}
    if(flow!==of||step<2)picked=0; if(flow==='driver'&&step<10)picked=0; if(step===1){pay='card';women=false;}
    draw(step<old&&flow===of?-18:18);}
  function fit(){const small=innerWidth<=820, h=small?innerHeight-122:innerHeight-170, w=small?innerWidth-48:390;
    document.documentElement.style.setProperty('--k',Math.max(.5,Math.min(1,h/860,w/390)).toFixed(4));}
  $('#prev').onclick=()=>{if(extra){extra=null;draw(-18);}else go(flow,step-1);}; $('#next').onclick=()=>{if(extra){extra=null;draw(18);}else go(flow,step+1);};
  document.querySelectorAll('[data-flow]').forEach(b=>b.onclick=()=>{extra=null;flow===b.dataset.flow&&step===1?draw(0):go(b.dataset.flow,1);});
  addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('#view'))return;if(e.key==='ArrowRight'&&!$('#next').disabled)$('#next').click();if(e.key==='ArrowLeft'&&!$('#prev').disabled)$('#prev').click();});
  addEventListener('hashchange',read); addEventListener('resize',fit); fit(); read();
})();
