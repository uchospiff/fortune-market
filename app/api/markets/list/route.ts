import { ContractReader } from '@/lib/contractReader';

const getContractReader = () => {
  const rpcUrl = process.env.BASE_RPC_URL || 'https://mainnet.base.org';
  const factoryAddress = process.env.MARKET_FACTORY_ADDRESS || '';
  
  if (!factoryAddress) {
    throw new Error('MARKET_FACTORY_ADDRESS not configured');
  }

  return new ContractReader(rpcUrl, factoryAddress);
};

export async function POST(req: Request) {
  try {
    const { limit = 10 } = await req.json();
    
    const reader = getContractReader();
    const allMarkets = await reader.getAllMarketData();
    
    const markets = allMarkets.slice(0, limit).map(market => ({
      address: market.address,
      question: market.question,
      state: market.state,
      notes: market.notes.substring(0, 100) + (market.notes.length > 100 ? '...' : ''),
    }));

    return Response.json({ markets, total: allMarkets.length });
  } catch (error) {
    console.error('Markets list error:', error);
    return Response.json(
      { error: 'Failed to fetch markets', message: String(error) },
      { status: 500 }
    );
  }
}
