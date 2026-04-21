export default async function handler(req,res){
  res.setHeader('Access-Control-Allow-Origin','*');
  if(req.method==='OPTIONS')return res.status(200).end();
  const key=process.env.OPENWEATHER_API_KEY;
  const city=req.query?.city||'Dallas,TX,US';
  if(!key)return res.status(200).json({temp:75,feels:75,desc:'Add OPENWEATHER_API_KEY for live weather',city:'Dallas',humidity:50,wind:5,mock:true});
  try{
    const r=await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${key}&units=imperial`,{signal:AbortSignal.timeout(6000)});
    const d=await r.json();
    return res.status(200).json({temp:Math.round(d.main?.temp||75),feels:Math.round(d.main?.feels_like||75),desc:d.weather?.[0]?.description||'Clear',city:d.name||city,humidity:d.main?.humidity||50,wind:Math.round(d.wind?.speed||0),icon:d.weather?.[0]?.icon});
  }catch(e){return res.status(200).json({temp:75,desc:'Weather unavailable',city,error:e.message});}
}
