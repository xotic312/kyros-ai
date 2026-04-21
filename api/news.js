export default async function handler(req,res){
  res.setHeader('Access-Control-Allow-Origin','*');
  if(req.method==='OPTIONS')return res.status(200).end();
  const key=process.env.NEWS_API_KEY;
  if(!key)return res.status(200).json({articles:[],note:'Add NEWS_API_KEY for live headlines'});
  try{
    const r=await fetch(`https://newsapi.org/v2/top-headlines?category=business&language=en&pageSize=6&apiKey=${key}`,{signal:AbortSignal.timeout(6000)});
    const d=await r.json();
    return res.status(200).json({articles:(d.articles||[]).slice(0,6).map(a=>({title:a.title,source:a.source?.name,url:a.url}))});
  }catch(e){return res.status(200).json({articles:[],error:e.message});}
}
