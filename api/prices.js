export default async function handler(req,res){
  res.setHeader('Access-Control-Allow-Origin','*');
  if(req.method==='OPTIONS')return res.status(200).end();
  const FH=process.env.FINNHUB_API_KEY;
  const results={};
  const yf=async syms=>{
    try{
      const r=await fetch(`https://query1.finance.yahoo.com/v7/finance/quote?symbols=${syms.join(',')}&fields=regularMarketPrice,regularMarketChange,regularMarketChangePercent,regularMarketDayHigh,regularMarketDayLow,regularMarketPreviousClose`,{headers:{'User-Agent':'Mozilla/5.0','Accept':'application/json'},signal:AbortSignal.timeout(8000)});
      if(!r.ok)return;
      const d=await r.json();
      (d?.quoteResponse?.result||[]).forEach(q=>{
        if(!q.regularMarketPrice)return;
        const k=q.symbol.replace('-USD','');
        results[k]={price:q.regularMarketPrice,change:q.regularMarketChange||0,pct:q.regularMarketChangePercent||0,high:q.regularMarketDayHigh||q.regularMarketPrice,low:q.regularMarketDayLow||q.regularMarketPrice,prev:q.regularMarketPreviousClose||q.regularMarketPrice,src:'yahoo'};
      });
    }catch(e){}
  };
  if(FH){
    const stocks=['SPY','QQQ','IWM','NVDA','TSLA','AAPL','MSFT','META','AMZN','GOOGL','AMD','COIN','NFLX','GLD','GDX'];
    const crypto=[['BINANCE:BTCUSDT','BTC'],['BINANCE:ETHUSDT','ETH'],['BINANCE:SOLUSDT','SOL']];
    await Promise.all([
      ...stocks.map(async s=>{try{const r=await fetch(`https://finnhub.io/api/v1/quote?symbol=${s}&token=${FH}`,{signal:AbortSignal.timeout(5000)});const d=await r.json();if(d.c>0)results[s]={price:d.c,change:d.d||0,pct:d.dp||0,high:d.h,low:d.l,prev:d.pc,src:'finnhub'};}catch(e){}}),
      ...crypto.map(async([fh,k])=>{try{const r=await fetch(`https://finnhub.io/api/v1/quote?symbol=${fh}&token=${FH}`,{signal:AbortSignal.timeout(5000)});const d=await r.json();if(d.c>0)results[k]={price:d.c,change:d.d||0,pct:d.dp||0,high:d.h,low:d.l,prev:d.pc,src:'finnhub'};}catch(e){}}),
    ]);
  }
  await yf(['NQ=F','ES=F','YM=F','RTY=F',...(!results.BTC?['BTC-USD','ETH-USD','SOL-USD']:[]),...(!FH?['SPY','QQQ','NVDA','TSLA','AAPL','MSFT','META','AMZN','GOOGL','AMD','COIN']:[] )]);
  return res.status(200).json({data:results,ts:Date.now()});
}
