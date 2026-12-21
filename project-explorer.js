(() => {
  'use strict';
  const retail = {
    margin: {title:'Profit margin by category', values:[14,7,13.7], labels:['14.0%','7.0%','13.7%'], insight:'Furniture has the lowest margin, at 7.0%; technology is at 14.0%. The overall margin is 11.62%.'},
    sales: {title:'Sales by category', values:[4744691,4110884,3787330], labels:['4.74M','4.11M','3.79M'], insight:'Technology leads sales at 4,744,691, followed by Furniture (4,110,884) and Office Supplies (3,787,330). Currency is unspecified.'},
    profit: {title:'Profit by category', values:[663778.73318,286782.25380,518473.83430], labels:['663,779','286,782','518,474'], insight:'Technology produces the greatest profit. Furniture produces less profit than Office Supplies despite higher sales. Figures rounded to whole units.'}
  };
  const revenue = {
    actual:{title:'Average days in stage',values:[27.4,37.5,47.8],labels:['27.4 d','37.5 d','47.8 d'],insight:'Negotiation has the highest average duration, while Proposal exceeds its benchmark by 108.5%.'},
    excess:{title:'Days above configured benchmark',values:[6.4,19.5,22.8],labels:['6.4 d','19.5 d','22.8 d'],insight:'The configured stage benchmarks are 21, 18 and 25 days respectively. Negotiation has the greatest absolute excess; Proposal has the greatest percentage excess.'}
  };
  const picker=document.querySelector('.metric-picker');
  if(picker){
    const chart=picker.closest('.case-chart'), buttons=[...picker.querySelectorAll('button')], rows=[...chart.querySelectorAll('.chart-line')];
    const data=document.getElementById('retail-insight')?retail:revenue;
    const insight=chart.querySelector('[aria-live]');
    const update=key=>{
      const metric=data[key]; if(!metric||rows.length!==metric.values.length)return;
      const max=Math.max(...metric.values);
      chart.querySelector('h3').textContent=metric.title;
      rows.forEach((row,i)=>{row.querySelector('i').style.width=metric.values[i]/max*100+'%';row.querySelector('strong').textContent=metric.labels[i];});
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.metric===key)));
      insight.textContent=metric.insight;
    };
    buttons.forEach(b=>b.addEventListener('click',()=>update(b.dataset.metric)));
    picker.hidden=false;
  }
  const aircraft=document.getElementById('aircraft'), ltv=document.getElementById('ltv');
  if(aircraft&&ltv){
    const refresh=()=>{
      const price=Number(aircraft.value), ratio=Number(ltv.value), debt=price*ratio/100;
      document.getElementById('ltv-value').textContent=ratio+'%';
      document.getElementById('debt-bar').style.width=ratio+'%';
      document.getElementById('debt-value').textContent='$'+debt.toFixed(2)+'M';
      document.getElementById('equity-value').textContent='$'+(price-debt).toFixed(2)+'M';
    };
    aircraft.addEventListener('change',refresh);ltv.addEventListener('input',refresh);
    document.querySelector('.capital-controls').hidden=false;refresh();
  }
})();
