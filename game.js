const $=id=>document.getElementById(id);
const state={coins:270,mood:"Feeling cute",look:"City Chic",outfit:0,goals:{outfit:false,zuri:false,girls:false}};
const outfits=[
 ["City Chic","Leopard corset · cargo denim"],
 ["Brunch Babe","Pink satin · tailored trousers"],
 ["Soft Glam","Cream knit · wide-leg jeans"],
 ["Night Out","Burgundy mini · gold heels"]
];
const panels={
 home:["Home",`<div class="chat"><b>KitKat 💕</b>Welcome to my little world! Let's make today a good one.</div><p>Choose what to do next. Your choices will shape the day.</p><button class="action" data-action="plan">Start today's plan</button>`],
 wardrobe:["Wardrobe",`<p>Pick a look for today's plans.</p><div class="option-grid">${outfits.map((o,i)=>`<button class="option ${i===state.outfit?'selected':''}" data-outfit="${i}">👗 ${o[0]}<small>${o[1]}</small></button>`).join("")}</div>`],
 phone:["Phone",`<div class="chat"><b>Mia 💗</b>Girls! Brunch at 1? I found the cutest place.</div><div class="chat"><b>Lexi ✨</b>Shopping first. I need a new outfit!</div><div class="chat"><b>KitKat</b>Count me in. Let me get ready 💕</div><button class="action" data-action="reply">Reply: “On my way!”</button>`],
 girls:["The Girls",`<div class="chat"><b>Mia · The planner</b>Brunch at 1. Don't be late!</div><div class="chat"><b>Lexi · The trendsetter</b>Meet me at the boutique after.</div><div class="chat"><b>Amara · The creative</b>Photo stop after shopping? 📸</div><button class="action" data-action="message">Send the girls a message</button>`],
 journal:["Journal",`<p><b>Day 01 — A fresh start</b></p><p>Today is about getting dressed, checking on Zuri and making plans with the girls.</p><p>Current look: <b id="journalLook">${state.look}</b></p>`],
 shop:["Style Shop",`<p>Spend coins to unlock little luxuries.</p><div class="option-grid"><button class="option" data-buy="bag">👜 Mini shoulder bag<small>80 coins</small></button><button class="option" data-buy="shoes">👠 Statement heels<small>120 coins</small></button><button class="option" data-buy="jewels">✨ Gold jewellery<small>60 coins</small></button><button class="option" data-buy="hair">💇🏽‍♀️ Sleek hairstyle<small>100 coins</small></button></div>`],
 goals:["Today's Goals",`<p>Complete your daily goals to build your style reputation.</p><div class="chat">✓ Choose an outfit</div><div class="chat">✓ Check on Zuri</div><div class="chat">✓ Message the girls</div>`],
 settings:["Settings",`<p>KitKat Glam Life · Alpha 1</p><p>Progress is saved in this browser on this device.</p><button class="action" data-action="reset">Reset local progress</button>`]
};
function showToast(t){$("toast").textContent=t;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),1700)}
function update(){ $("coins").textContent=state.coins;$("mood").textContent=state.mood;$("look").textContent=state.look;
 ["outfit","zuri","girls"].forEach(k=>$("goal"+k[0].toUpperCase()+k.slice(1)).checked=state.goals[k]);
 const n=Object.values(state.goals).filter(Boolean).length;$("progressText").textContent=`${n} of 3 goals complete`;$("progressBar").style.width=(n/3*100)+"%";
 try{localStorage.setItem("kitkat-alpha",JSON.stringify(state))}catch(e){}
}
function openPanel(key){const p=panels[key]||panels.home;$("panelTitle").textContent=p[0];$("panelContent").innerHTML=p[1];$("backdrop").classList.add("open");document.querySelectorAll(".navbtn").forEach(b=>b.classList.toggle("active",b.dataset.panel===key))}
function closePanel(){$("backdrop").classList.remove("open")}
document.querySelectorAll(".navbtn").forEach(b=>b.addEventListener("click",()=>openPanel(b.dataset.panel)));
$("close").onclick=closePanel;$("backdrop").addEventListener("click",e=>{if(e.target===$("backdrop"))closePanel()});
$("settings").onclick=()=>openPanel("settings");
$("wardrobeHotspot").onclick=()=>openPanel("wardrobe");
$("petZuri").onclick=()=>{state.goals.zuri=true;state.coins+=10;state.mood="Loved up 💗";update();showToast("Zuri purrs and earns you 10 coins! 🐾")};
$("goOut").onclick=()=>{if(!state.goals.outfit){showToast("Choose your outfit first!");openPanel("wardrobe")}else{showToast("Brunch unlocked! The girls are waiting ✨");state.mood="Excited";update()}};
$("panelContent").addEventListener("click",e=>{
 const outfit=e.target.closest("[data-outfit]");if(outfit){state.outfit=Number(outfit.dataset.outfit);state.look=outfits[state.outfit][0];state.goals.outfit=true;update();openPanel("wardrobe");showToast("Look selected: "+state.look);return}
 const action=e.target.closest("[data-action]")?.dataset.action;
 if(action==="reply"||action==="message"){state.goals.girls=true;state.mood="Social butterfly";update();showToast("Message sent to the girls 💕");openPanel("girls")}
 if(action==="plan"){closePanel();openPanel("goals")}
 if(action==="reset"){state.coins=270;state.mood="Feeling cute";state.look="City Chic";state.outfit=0;state.goals={outfit:false,zuri:false,girls:false};update();closePanel();showToast("Progress reset")}
 const buy=e.target.closest("[data-buy]")?.dataset.buy;
 if(buy){const prices={bag:80,shoes:120,jewels:60,hair:100};if(state.coins>=prices[buy]){state.coins-=prices[buy];update();showToast("Added to your style collection!")}else showToast("Not enough coins yet")}
});
try{const saved=JSON.parse(localStorage.getItem("kitkat-alpha"));if(saved)Object.assign(state,saved)}catch(e){}
update();
