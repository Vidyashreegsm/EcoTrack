const factors = {
  transport: [
    { value: "car", label: "Car travel", unit: "Distance (km)", factor: 0.192, emoji: "🚗" },
    { value: "bus", label: "Bus travel", unit: "Distance (km)", factor: 0.105, emoji: "🚌" },
    { value: "train", label: "Train travel", unit: "Distance (km)", factor: 0.041, emoji: "🚆" },
    { value: "bike", label: "Bicycle / walking", unit: "Distance (km)", factor: 0, emoji: "🚲" }
  ],
  energy: [
    { value: "electricity", label: "Electricity used", unit: "Energy (kWh)", factor: 0.70, emoji: "⚡" },
    { value: "lpg", label: "LPG used", unit: "Weight (kg)", factor: 3.0, emoji: "🔥" }
  ],
  food: [
    { value: "beef", label: "Beef meal", unit: "Number of meals", factor: 5.0, emoji: "🍔" },
    { value: "chicken", label: "Chicken meal", unit: "Number of meals", factor: 1.5, emoji: "🍗" },
    { value: "vegetarian", label: "Vegetarian meal", unit: "Number of meals", factor: 0.7, emoji: "🥗" },
    { value: "plant", label: "Plant-based meal", unit: "Number of meals", factor: 0.5, emoji: "🥑" }
  ],
  shopping: [
    { value: "clothing", label: "New clothing item", unit: "Number of items", factor: 10, emoji: "👕" },
    { value: "electronics", label: "Small electronic item", unit: "Number of items", factor: 35, emoji: "🎧" },
    { value: "book", label: "Book purchase", unit: "Number of items", factor: 1.5, emoji: "📚" }
  ]
};
const categoryNames = {transport:"Transport",energy:"Energy",food:"Food",shopping:"Shopping"};
const categoryEmoji = {transport:"🚲",energy:"⚡",food:"🥗",shopping:"🛍️"};
let activities = JSON.parse(localStorage.getItem("ecotrack-activities") || "[]");
let monthlyGoal = Number(localStorage.getItem("ecotrack-goal") || 100);
const $ = id => document.getElementById(id);
const today = new Date();
$("date").value = today.toISOString().slice(0,10);
$("monthLabel").textContent = today.toLocaleDateString(undefined,{month:"long",year:"numeric"});
function currentMonthItems(){const m=today.toISOString().slice(0,7);return activities.filter(a=>a.date.slice(0,7)===m)}
function selectedCategory(){return document.querySelector('input[name="category"]:checked').value}
function selectedFactor(){return factors[selectedCategory()].find(x=>x.value===$("activityType").value)}
function updateTypes(){
  const cat=selectedCategory();$("activityType").innerHTML=factors[cat].map(x=>`<option value="${x.value}">${x.label}</option>`).join("");
  $("quantityLabel").textContent=factors[cat][0].unit;updateEstimate();
  document.querySelectorAll(".category-option").forEach(el=>el.classList.toggle("selected",el.querySelector("input").checked));
}
function updateEstimate(){const f=selectedFactor();const q=Number($("quantity").value)||0;$("quantityLabel").textContent=f?.unit||"Quantity";$("estimate").textContent=`${(q*(f?.factor||0)).toFixed(2)} kg CO₂e`;}
document.querySelectorAll('input[name="category"]').forEach(el=>el.addEventListener("change",updateTypes));
$("activityType").addEventListener("change",updateEstimate);$("quantity").addEventListener("input",updateEstimate);
$("activityForm").addEventListener("submit",e=>{
 e.preventDefault();const f=selectedFactor(),q=Number($("quantity").value);
 if(!f||!q||q<=0)return;
 activities.unshift({id:crypto.randomUUID(),category:selectedCategory(),type:f.value,label:f.label,quantity:q,unit:f.unit.split(" ")[0],date:$("date").value,emissions:q*f.factor,emoji:f.emoji});
 persist();$("quantity").value="";updateEstimate();render();
});
function persist(){localStorage.setItem("ecotrack-activities",JSON.stringify(activities));}
function render(){
 const items=currentMonthItems(),total=items.reduce((s,a)=>s+a.emissions,0),avg=total/Math.max(1,today.getDate());
 $("totalStat").innerHTML=`${total.toFixed(1)} <small>kg</small>`;$("heroTotal").innerHTML=`${total.toFixed(1)} <small>kg CO₂e</small>`;
 $("countStat").textContent=items.length;$("averageStat").innerHTML=`${avg.toFixed(1)} <small>kg</small>`;$("goalStat").innerHTML=`${monthlyGoal} <small>kg</small>`;
 const pct=Math.min(100,total/monthlyGoal*100);$("goalProgressText").textContent=`${Math.round(pct)}%`;$("goalBar").style.width=pct+"%";$("goalUsed").textContent=`${total.toFixed(1)} kg used`;$("goalRemaining").textContent=`${Math.max(0,monthlyGoal-total).toFixed(1)} kg remaining`;
 $("encouragement").textContent=total>monthlyGoal?"You passed your target. Review your activity mix and set a realistic next goal.":pct>80?"You're getting close to your target. Keep making thoughtful choices!":"Every mindful choice is a step in the right direction. 🌱";
 renderBreakdown(items,total);renderList();
}
function renderBreakdown(items,total){
 $("breakdown").innerHTML=Object.keys(categoryNames).map(cat=>{const sum=items.filter(a=>a.category===cat).reduce((s,a)=>s+a.emissions,0),p=total?sum/total*100:0;return `<div class="breakdown-row"><span class="breakdown-label">${categoryEmoji[cat]} ${categoryNames[cat]}</span><div class="bar-track"><div class="bar-fill" style="width:${p}%"></div></div><span class="breakdown-value">${sum.toFixed(1)} kg</span></div>`}).join("");
}
function renderList(){
 const search=$("searchInput").value.toLowerCase(),filter=$("filterCategory").value;
 const shown=activities.filter(a=>(filter==="all"||a.category===filter)&&(a.label.toLowerCase().includes(search)||a.category.includes(search)));
 $("activityList").innerHTML=shown.length?shown.map(a=>`<div class="activity-item"><div class="activity-emoji">${a.emoji}</div><div class="activity-details"><strong>${escapeHtml(a.label)}</strong><small>${a.quantity} ${escapeHtml(a.unit)} · ${new Date(a.date+"T00:00:00").toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"})}</small></div><div class="activity-impact">${a.emissions.toFixed(2)} kg</div><button class="delete-btn" data-id="${a.id}" aria-label="Delete activity">×</button></div>`).join(""):`<div class="empty-state"><span>🌿</span><strong>No matching activities</strong><p>Try another search or add an activity.</p></div>`;
 document.querySelectorAll(".delete-btn").forEach(b=>b.addEventListener("click",()=>{activities=activities.filter(a=>a.id!==b.dataset.id);persist();render()}));
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
$("searchInput").addEventListener("input",renderList);$("filterCategory").addEventListener("change",renderList);
$("saveGoal").addEventListener("click",()=>{const v=Number($("goalInput").value);if(v>0){monthlyGoal=v;localStorage.setItem("ecotrack-goal",v);render()}});
$("goalInput").value=monthlyGoal;
$("exportBtn").addEventListener("click",()=>{
 const rows=[["Date","Category","Activity","Quantity","Unit","Estimated emissions (kg CO2e)"],...activities.map(a=>[a.date,a.category,a.label,a.quantity,a.unit,a.emissions.toFixed(3)])];
 const csv=rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(",")).join("\n");
 const blob=new Blob([csv],{type:"text/csv;charset=utf-8;"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="ecotrack-activity-log.csv";a.click();URL.revokeObjectURL(url);
});
$("themeBtn").addEventListener("click",()=>{document.body.classList.toggle("dark");$("themeBtn").textContent=document.body.classList.contains("dark")?"☀":"☾";localStorage.setItem("ecotrack-theme",document.body.classList.contains("dark")?"dark":"light")});
if(localStorage.getItem("ecotrack-theme")==="dark"){document.body.classList.add("dark");$("themeBtn").textContent="☀"}
updateTypes();render();