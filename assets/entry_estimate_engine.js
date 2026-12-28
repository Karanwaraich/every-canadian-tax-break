/* 2026 basic tax brackets. Sources are linked beside the calculator. Rates are percentages.
   Includes basic personal credits, B.C. tax reduction and Ontario surtax, basic tax reduction and health premium. Ontario LIFT can be modelled when employment and family income are supplied. */
((context)=>{
  const brackets={
    Federal:[[0,14],[58523,20.5],[117045,26],[181440,29],[258482,33]],
    Alberta:[[0,8],[61200,10],[154259,12],[185111,13],[246813,14],[370220,15]],
    'British Columbia':[[0,5.6],[50363,7.7],[100728,10.5],[115648,12.29],[140430,14.7],[190405,16.8],[265545,20.5]],
    Manitoba:[[0,10.8],[47000,12.75],[100000,17.4]],
    'New Brunswick':[[0,9.4],[52333,14],[104666,16],[193861,19.5]],
    'Newfoundland and Labrador':[[0,8.7],[44678,14.5],[89354,15.8],[159528,17.8],[223340,19.8],[285319,20.8],[570638,21.3],[1141275,21.8]],
    'Northwest Territories':[[0,5.9],[53003,8.6],[106009,12.2],[172346,14.05]],
    'Nova Scotia':[[0,8.79],[30995,14.95],[61991,16.67],[97417,17.5],[157124,21]],
    Nunavut:[[0,4],[55801,7],[111602,9],[181439,11.5]],
    Ontario:[[0,5.05],[53891,9.15],[107785,11.16],[150000,12.16],[220000,13.16]],
    'Prince Edward Island':[[0,9.5],[33928,13.47],[65820,16.6],[106890,17.62],[142520,19],[200000,20]],
    Quebec:[[0,14],[54345,19],[108680,24],[132245,25.75]],
    Saskatchewan:[[0,10.5],[54532,12.5],[155805,14.5]],
    Yukon:[[0,6.4],[58523,9],[117045,10.9],[181440,12.8],[500000,15]]
  };
  function tax(n,rows){
    return rows.reduce((total,[low,rate],i)=>total+Math.max(0,Math.min(n,rows[i+1]?.[0]??Infinity)-low)*rate/100,0);
  }
  // Full-year, ordinary resident. For bracket examples taxable and net income are assumed equal.
  const personal={Alberta:22769,'British Columbia':13216,'New Brunswick':13664,'Newfoundland and Labrador':13094,'Northwest Territories':18198,'Nova Scotia':11932,Nunavut:19659,Ontario:12989,'Prince Edward Island':15000,Quebec:18952,Saskatchewan:20381};
  const parameters={federalPersonal:{max:16452,min:14829,start:181440,end:258482},manitobaPersonal:{max:15780,start:200000,end:400000},quebecAbatement:.165,
    ontario:{surtax:[[5818,.2],[7446,.36]],baseReduction:300,healthBands:[[20000,0,.06,300],[36000,300,.06,450],[48000,450,.25,600],[72000,600,.25,750],[200000,750,.25,900]],lift:{cap:875,employmentRate:.0505,phaseOut:.05,individualFloor:32500,familyFloor:65000}},bcReduction:{max:690,start:25570,phaseOut:.0356}};
  function basic(region,net){
    if(region==='Federal'||region==='Yukon'){const {max,min,start,end}=parameters.federalPersonal;return max-(max-min)*Math.min(1,Math.max(0,(net-start)/(end-start)));}
    if(region==='Manitoba'){const {max,start,end}=parameters.manitobaPersonal;return max*(1-Math.min(1,Math.max(0,(net-start)/(end-start))));}
    return personal[region];
  }
  function beforeOtherCredits(region,taxable,net=taxable){
    return Math.max(0,tax(taxable,brackets[region])-basic(region,net)*brackets[region][0][1]/100);
  }
  // Ontario T4127 (2026), Ontario 2026 Fall Statement and B.C. Budget 2026.
  // Apply health premium only AFTER non-refundable credits and tax reduction.
  function ontarioHealth(y){
    const bands=parameters.ontario.healthBands;
    const row=bands.filter(([t])=>y>t).pop();
    return row?Math.min(row[3],row[1]+row[2]*(y-row[0])):0;
  }
  function taxes(region,y,ont={}){
    if(!Number.isFinite(y)||y<0||y>200000001||(region&&!Object.hasOwn(brackets,region)))return null;
    const federal=beforeOtherCredits('Federal',y)*(region==='Quebec'?1-parameters.quebecAbatement:1);
    let provincial=region&&region!=='Federal'?beforeOtherCredits(region,y):0;
    let surtax=0,health=0,reduction=0,lift=0;
    if(region==='Ontario'){
      surtax=parameters.ontario.surtax.reduce((v,[t,r])=>v+r*Math.max(0,provincial-t),0);
      provincial+=surtax;
      reduction=Math.max(0,Math.min(provincial,2*parameters.ontario.baseReduction-provincial));
      provincial-=reduction;
      if(ont.employment!==undefined){
        if(!Number.isFinite(ont.employment)||ont.employment<0||ont.employment>1e8||
           !Number.isFinite(ont.otherFamily)||ont.otherFamily<0||ont.otherFamily>1e8)return null;
        const l=parameters.ontario.lift,limit=Math.min(l.cap,l.employmentRate*ont.employment)-l.phaseOut*Math.max(0,y-l.individualFloor,y+ont.otherFamily-l.familyFloor);
        lift=Math.min(provincial,Math.max(0,limit));
        provincial-=lift;
      }
      health=ontarioHealth(y);provincial+=health;
    }else if(region==='British Columbia'){
      const r=parameters.bcReduction;reduction=Math.min(provincial,Math.max(0,r.max-r.phaseOut*Math.max(0,y-r.start)));
      provincial-=reduction;
    }
    return {federal,provincial,total:federal+provincial,surtax,health,reduction,lift};
  }
  function calc(mode,region,a,n=0,remaining=null,ont={}){
    if(!Number.isFinite(a)||!Number.isFinite(n)||a<0||n<0||Math.max(a,n)>1e8||region&&!Object.hasOwn(brackets,region)||remaining!==null&&(!Number.isFinite(remaining)||remaining<0||remaining>1e8))return null;
    const qc=region==='Quebec'?1-parameters.quebecAbatement:1, bill=y=>taxes(region,y,ont)?.total;
    if(mode==='deduct'){const value=bill(n)-bill(Math.max(0,n-a));return Number.isFinite(value)?{value,used:Math.min(n,a)}:null;}
    if(mode==='interest'){const value=bill(n+a)-bill(n);return Number.isFinite(value)?{value}:null;}
    const avail=remaining??Infinity;
    if(mode==='medical'){
      const threshold=Math.min(2890,n*.03),credit=Math.max(0,a-threshold)*.14,used=Math.min(credit,avail,beforeOtherCredits('Federal',n));
      return {value:used*qc,threshold,credit,used};
    }
    const caps={credit:Infinity,home:10000,access:20000,adoption:19972,pension:2000};
    if(!Object.hasOwn(caps,mode))return null;
    return {value:Math.min(Math.min(a,caps[mode])*.14,avail)*qc,used:Math.min(a,caps[mode])};
  }
  // Protect decimal display ties from floating-point multiplication (all public amounts are non-negative).
  function rounded(v,places=2){const n=10**places;return Math.round((v+Number.EPSILON*Math.max(1,Math.abs(v)))*n)/n;}
  const api=Object.freeze({calc,rounded,taxes,rates:{year:2026,brackets,personal,parameters},regions:Object.freeze(Object.keys(brackets))});context.ECTBEstimate=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
