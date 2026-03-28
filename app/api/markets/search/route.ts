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
    const { query } = await req.json();
    
    if (!query || typeof query !== 'string') {
      return Response.json(
        { error: 'Invalid search query' },
        { status: 400 }
      );
    }

    const reader = getContractReader();
    const results = await reader.searchMarkets(query);
    
    const markets = results.map(market => ({
      address: market.address,
      question: market.question,
      state: market.state,
      notes: market.notes.substring(0, 100) + (market.notes.length > 100 ? '...' : ''),
    }));

    return Response.json({ markets, query, count: markets.length });
  } catch (error) {
    console.error('Market search error:', error);
    return Response.json(
      { error: 'Failed to search markets', message: String(error) },
      { status: 500 }
    );
  }
}
