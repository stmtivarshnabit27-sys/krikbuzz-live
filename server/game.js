export const bucket = n => n <= 5 ? '0-5' : n <= 10 ? '6-10' : '11+';
export const nextBucket = b => ({'0-5':'6-10','6-10':'11+','11+':'0-5'})[b];
export const overs = n => `${Math.floor(n/6)}.${n%6}`;
export function initial(){return {innings:1, legal:0,runs:0,wickets:0,overRuns:0,seq:0,bat:0,bats:{},bowl:0,teams:['Mumbai Meteors','Chennai Chargers'],history:[]};}
export function delivery(old, outcome){
 const s=structuredClone(old); const innings=s.innings, over=Math.floor(s.legal/6)+1;
 const names=[['A. Sharma','R. Mehta','V. Iyer','S. Patel','K. Rao'],['D. Singh','P. Kumar','N. Shah','M. Das','T. Gill']];
 const bowlers=[['J. Jadeja','D. Chahar','R. Khan'],['A. Bumrah','H. Pandya','M. Siraj']];
 const batter=names[innings-1][s.bat%5], bowler=bowlers[innings-1][Math.floor(s.legal/6)%3];
 const runs=outcome==='W'?0:Number(outcome), wicket=outcome==='W';
 s.seq++; s.runs+=runs; s.overRuns+=runs; s.legal++; if(wicket){s.wickets++;s.bat++;}
 s.bats[batter]=(s.bats[batter]||0)+runs;
 const b={seq:s.seq,innings,over,legal:true,ball:(s.legal-1)%6+1,runs,wicket,batter,bowler,score:s.runs,wickets:s.wickets,legalBalls:s.legal,overs:overs(s.legal),rate:Number((s.runs*6/s.legal).toFixed(2)),commentary:`${bowler} to ${batter}: ${wicket?'Wicket!':runs===4?'Four runs!':runs===6?'Six runs!':`${runs} run${runs===1?'':'s'}.`}`};
 let completed=null, ended=false;
 if(s.legal%6===0){completed={innings,over,runs:s.overRuns};s.overRuns=0;}
 if(s.legal===120 || s.wickets===10){ended=true; s.history.push({innings,runs:s.runs,wickets:s.wickets,legal:s.legal,bats:s.bats}); const history=s.history.slice(-2);const seq=s.seq;const i=innings===1?2:1;Object.assign(s,initial(),{seq,innings:i,history});}
 return {state:s,ball:b,completed,ended};
}
