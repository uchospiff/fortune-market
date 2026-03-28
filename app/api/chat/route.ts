import { anthropic } from '@ai-sdk/anthropic';
import { convertToCoreMessages, streamText } from 'ai';
import { marketTools } from '@/lib/claudeTools';

export async function POST(req: Request) {
  const { messages } = await req.json();

  try {
    const result = streamText({
      model: anthropic('claude-3-5-sonnet-20241022'),
      system: `You are an expert AI assistant for Fortune Market prediction markets on Base blockchain.
      
Your knowledge includes:
- How prediction markets work and their mechanics
- Uniswap v4 liquidity pools and AMM dynamics
- Market resolution and prize pool distribution
- Trading strategies and risk management

You have access to tools to:
- List and search available prediction markets
- Get detailed market information and current prices
- Estimate swap outputs and implied probabilities
- Explain market mechanics at various detail levels

When users ask about prediction markets:
1. Use the search tools to find relevant markets
2. Get market details when they ask about specific markets
3. Explain concepts clearly using your knowledge
4. Help them understand trading mechanics and risks
5. Be honest about uncertainties and market risks

Always be helpful, accurate, and encourage responsible trading practices.`,
      tools: marketTools,
      messages: convertToCoreMessages(messages),
    });

    return result.toDataStreamResponse();
  } catch (error) {
    console.error('Chat API error:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
