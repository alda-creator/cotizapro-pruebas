const STORAGE_KEY = "cotizapro.orders.v1";
const $ = (id) => document.getElementById(id);
const money = (value) => new Intl.NumberFormat("es-MX", {style:"currency",currency:"MXN"}).format(Number.isFinite(value) ? value : 0);
let orders = loadOrders();
let toastTimer;

function loadOrders(){
  try { const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); return Array.isArray(value) ? value : []; }
  catch { return []; }
}
function saveOrders(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(orders)); }
function notify(message){
  const el = $("toast"); el.textContent = message; el.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(()=>el.classList.remove("show"),2600);
}
function go(tab){
  document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id===`view-${tab}`));
  document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));
  if(tab==="pedidos") renderOrders();
  if(tab==="inicio") renderSummary();
  window.scrollTo({top:0,behavior:"smooth"});
}
document.querySelectorAll("[data-tab]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.tab)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.go)));

const fieldIds=["ingredients","decoration","packaging","labor","utilities","waste","markup","advance","servings"];
const number = id => Math.max(0, Number($(id).value)||0);
function calculate(){
  const base=["ingredients","decoration","packaging","labor","utilities"].reduce((sum,id)=>sum+number(id),0);
  const waste=base*Math.min(100,number("waste"))/100;
  const total=base+waste;
  const suggested=total*(1+number("markup")/100);
  const advance=number("advance");
  const servings=Math.max(1,number("servings"));
  $("base-cost").textContent=money(base);
  $("waste-cost").textContent=money(waste);
  $("total-cost").textContent=money(total);
  $("profit").textContent=money(suggested-total);
  $("suggested-price").textContent=money(suggested);
  $("unit-price").textContent=money(suggested/servings)+" por porción";
  $("balance").textContent=money(suggested-advance);
  $("advance-note").textContent="Anticipo: "+money(advance);
  return {base,waste,total,suggested,advance,balance:suggested-advance,servings};
}
fieldIds.forEach(id=>$(id).addEventListener("input",calculate));
function formData(){
  const c=calculate();
  return {name:$("product").value.trim(),servings:c.servings,ingredients:number("ingredients"),decoration:number("decoration"),packaging:number("packaging"),labor:number("labor"),utilities:number("utilities"),wastePercent:number("waste"),markupPercent:number("markup"),base:c.base,waste:c.waste,total:c.total,price:c.suggested,advance:c.advance,balance:c.balance,delivery:$("delivery").value,createdAt:new Date().toISOString(),status:"Pendiente"};
}
$("quote-form").addEventListener("submit",event=>{
  event.preventDefault();
  const data=formData();
  if(!data.name){notify("Escribe el nombre del producto.");return;}
  if(data.price<=0){notify("Agrega al menos un costo para calcular el pedido.");return;}
  if(data.advance>data.price){notify("El anticipo no puede superar el precio sugerido.");return;}
  if(orders.length>=5){notify("Llegaste al límite de 5 pedidos de esta versión de prueba.");return;}
  orders.unshift({id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),...data});
  try{saveOrders();}catch{orders.shift();notify("No se pudo guardar. Revisa el espacio disponible del dispositivo.");return;}
  renderSummary();notify("¡Pedido guardado! Ya está en tu lista.");go("pedidos");
});
function renderSummary(){
  $("stat-orders").textContent=orders.length;
  $("stat-pending").textContent=orders.filter(o=>o.status!=="Entregado").length;
}
function escapeHtml(text){return String(text).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function renderOrders(){
  $("orders-count").textContent=orders.length+" "+(orders.length===1?"pedido":"pedidos");
  $("orders-empty").hidden=orders.length>0;
  $("orders-list").innerHTML=orders.map(o=>`
    <article class="order-card">
      <div class="order-top"><div><h3>${escapeHtml(o.name)}</h3><p>${o.servings} porciones ${o.delivery?"· Entrega: "+escapeHtml(o.delivery):""}</p></div><strong class="order-price">${money(o.price)}</strong></div>
      <div class="order-bottom"><small>Anticipo: ${money(o.advance)} · Saldo: ${money(o.balance)}</small><div class="order-actions"><button class="text-button" data-share="${o.id}">Compartir</button><button class="text-button" data-status="${o.id}">${o.status==="Entregado"?"Reabrir":"Entregado"}</button></div></div>
    </article>`).join("");
  $("orders-list").querySelectorAll("[data-share]").forEach(b=>b.addEventListener("click",()=>shareOrder(orders.find(o=>o.id===b.dataset.share))));
  $("orders-list").querySelectorAll("[data-status]").forEach(b=>b.addEventListener("click",()=>{
    const order=orders.find(o=>o.id===b.dataset.status); if(!order)return;
    order.status=order.status==="Entregado"?"Pendiente":"Entregado";saveOrders();renderOrders();renderSummary();notify("Estado del pedido actualizado.");
  }));
}
function quoteText(o){
  return `🧁 COTIZACIÓN · COTIZAPRO\n\nPedido: ${o.name}\nCantidad: ${o.servings} porciones\nPrecio: ${money(o.price)}\nAnticipo: ${money(o.advance)}\nSaldo pendiente: ${money(o.balance)}${o.delivery?"\nFecha de entrega: "+o.delivery:""}\n\nGracias por tu preferencia.\nCotización generada con CotizaPro.`;
}
async function shareOrder(o){
  if(!o)return;const text=quoteText(o);
  if(navigator.share){try{await navigator.share({title:"Cotización · "+o.name,text});}catch(error){if(error.name!=="AbortError")notify("No se pudo abrir el menú para compartir.");}}
  else{try{await navigator.clipboard.writeText(text);notify("Cotización copiada. Ya puedes pegarla en WhatsApp.");}catch{notify("No fue posible copiar la cotización en este navegador.");}}
}
$("export-data").addEventListener("click",()=>{
  const blob=new Blob([JSON.stringify({app:"CotizaPro",version:"0.1",exportedAt:new Date().toISOString(),orders},null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="cotizapro-respaldo.json";a.click();URL.revokeObjectURL(url);notify("Respaldo preparado.");
});
calculate();renderSummary();
if("serviceWorker" in navigator && location.protocol.startsWith("http")){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));}
