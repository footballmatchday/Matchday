import fs from 'node:fs/promises';

const owner='footballmatchday', repo='Matchday';
const token=process.env.GITHUB_TOKEN;
if(!token) throw new Error('GITHUB_TOKEN is required');
const isoCodes='AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW'.split(' ');
const displayNames=new Intl.DisplayNames(['en'],{type:'region'});
const countries=isoCodes.map(code=>displayNames.of(code)).filter(name=>name&&name!=='Unknown Region');
countries.push('England','Scotland','Wales','Northern Ireland','USA','South Korea','North Korea','Russia','Türkiye','Czech Republic','Ivory Coast','DR Congo','Congo','Hong Kong','Macau','Kosovo');
const seen=new Set();
const candidates=countries.filter(name=>{const key=name.toLowerCase();if(seen.has(key))return false;seen.add(key);return true;});
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function getLeagues(country){
 const url='https://www.thesportsdb.com/api/v1/json/123/search_all_leagues.php?c='+encodeURIComponent(country)+'&s=Soccer';
 let last;
 for(let attempt=0;attempt<4;attempt++){
  try{
   const response=await fetch(url,{headers:{Accept:'application/json','User-Agent':'MATCHDAY-league-catalog/1.0'}});
   if(response.status===429||response.status>=500)throw new Error('HTTP '+response.status);
   if(!response.ok)throw new Error('HTTP '+response.status);
   const payload=await response.json();
   const rows=Array.isArray(payload.countries)?payload.countries:Array.isArray(payload.leagues)?payload.leagues:Array.isArray(payload.league)?payload.league:[];
   return rows.map(row=>({name:String(row.strLeague||row.name||'').trim()})).filter(row=>row.name);
  }catch(error){last=error;if(attempt<3)await sleep(5000*(attempt+1));}
 }
 throw last||new Error('Unknown API error');
}
const results=[];
const failures=[];
for(let i=0;i<candidates.length;i++){
 const country=candidates[i];
 try{
  const leagues=await getLeagues(country);
  if(leagues.length)results.push({name:country,leagues});
  console.log('['+(i+1)+'/'+candidates.length+'] '+country+': '+leagues.length+' leagues');
 }catch(error){failures.push({country,error:String(error)});console.error('FAILED '+country+': '+error);}
 if(i<candidates.length-1)await sleep(2200);
}
const output={generatedAt:new Date().toISOString(),source:'TheSportsDB',countryCandidates:candidates.length,failedCountries:failures,countries:results};
const json=JSON.stringify(output,null,2)+'\n';
await fs.mkdir('data',{recursive:true});
await fs.writeFile('data/league-catalog.json',json);
const api='https://api.github.com/repos/'+owner+'/'+repo+'/contents/data/league-catalog.json';
const headers={Authorization:'Bearer '+token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','User-Agent':'MATCHDAY-catalog-builder'};
const existing=await fetch(api,{headers});
if(!existing.ok)throw new Error('Could not read existing catalog file: '+existing.status+' '+await existing.text());
const file=await existing.json();
const update=await fetch(api,{method:'PUT',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify({message:'Update preloaded worldwide football league catalog',content:Buffer.from(json,'utf8').toString('base64'),sha:file.sha})});
if(!update.ok)throw new Error('Could not publish catalog: '+update.status+' '+await update.text());
console.log('Published '+results.length+' countries; '+results.reduce((n,x)=>n+x.leagues.length,0)+' leagues; '+failures.length+' failed country lookups.');
if(failures.length)console.warn('Some country lookups failed. The published file contains all successful countries.');
