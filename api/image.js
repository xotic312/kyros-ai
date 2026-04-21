export default async function handler(req,res){
  res.setHeader('Access-Control-Allow-Origin','*');
  if(req.method==='OPTIONS')return res.status(200).end();
  const prompt=req.query?.prompt||(req.body?.prompt)||'abstract art';
  const seed=req.query?.seed||(req.body?.seed)||Math.floor(Math.random()*99999);
  const url=`https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=768&height=512&seed=${seed}&nologo=true&model=flux`;
  return res.status(200).json({url,seed});
}
