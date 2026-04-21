export default async function handler(req,res){
  res.setHeader('Access-Control-Allow-Origin','*');
  res.setHeader('Access-Control-Allow-Methods','POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers','Content-Type');
  if(req.method==='OPTIONS')return res.status(200).end();
  const key=process.env.ANTHROPIC_API_KEY;
  if(!key)return res.status(500).json({error:'ANTHROPIC_API_KEY not set in Vercel environment variables'});
  try{
    const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'Content-Type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01','anthropic-beta':'web-search-2025-03-05'},body:JSON.stringify(req.body)});
    return res.status(r.status).json(await r.json());
  }catch(e){return res.status(500).json({error:e.message});}
}
