// Measure only consecutive, actually requested frames. The tour deliberately
// suspends drawing at rest, so wall time between two gestures is not a frame.
export function summary(samples){
 const sorted=[...samples].sort((a,b)=>a-b)
 const pct=p=>sorted[Math.ceil(p*sorted.length)-1]
 return {median:pct(.5),p95:pct(.95),slow:sorted.filter(n=>n>50).length}
}
export function createMeter(canvas,dialog,quality){
 const button=document.querySelector('#measure')
 const status=document.querySelector('#measureStatus')
 const report=document.querySelector('#measureReport')
 const panel=document.querySelector('#motion')
 let samples=null,previous,elapsed,lastUpdate
 function pause(){previous=undefined}
 function finish(){
  if(!samples)return
  const fmt=v=>v.toFixed(1).replace('.',',')
  if(samples.length){
   const {median,p95,slow}=summary(samples)
   report.textContent=quality.selectedOptions[0].text+' · '+canvas.width+' × '+canvas.height+' · '+fmt(elapsed/1000)+' с\n'+
    'Медиана '+fmt(median)+' мс. В 95 % случаев интервал между кадрами не превышал '+fmt(p95)+' мс.\n'+
    'Дольше 50 мс — '+slow+' из '+samples.length+'.'
  }else report.textContent='Нет данных. Пройдите несколько шагов с включённым замером.'
  samples=null
  status.hidden=true
  button.textContent='Повторить замер'
 }
 function cancel(){
  if(!samples)return
  finish()
  report.textContent='Условия изменились. Запустите замер заново.'
 }
 button.onclick=()=>{
  if(samples){finish();return}
  samples=[];elapsed=0;lastUpdate=0;pause()
  status.hidden=false;status.textContent='Замер · 0 / 60 с'
  button.textContent='Завершить замер'
  report.textContent='Замер на паузе, пока открыт журнал. Продолжите прогулку или завершите замер.'
  dialog.close()
 }
 dialog.addEventListener('close',pause)
 document.addEventListener('visibilitychange',pause)
 window.addEventListener('resize',cancel)
 quality.addEventListener('change',cancel)
 return (time,active)=>{
  if(!samples)return
  if(!active||document.hidden){pause();return}
  if(previous!==undefined&&time>previous){
   const dt=time-previous
   samples.push(dt);elapsed+=dt
   if(elapsed>=60000){
    finish()
    panel.open=true
    status.textContent='Замер готов · См. журнал'
    status.hidden=false
    setTimeout(()=>{if(!samples)status.hidden=true},3500)
   }else if(elapsed-lastUpdate>=500){
    lastUpdate=elapsed
    const recent=samples.slice(-30)
    const fps=Math.round(1000*recent.length/recent.reduce((a,b)=>a+b))
    status.textContent=fps+' кадр/с · '+Math.floor(elapsed/1000)+' / 60 с'
   }
  }
  previous=time
 }
}
