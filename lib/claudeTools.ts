import { tool } from 'ai';
import { z } from 'zod';

// Tool definitions for Claude to use
export const marketTools = {
  getMarkets: tool({
    description: 'Get a list of all available prediction markets',
    parameters: z.object({
      limit: z.number().optional().describe('Maximum number of markets to return'),
    }),
    execute: async ({ limit }) => {
      const response = await fetch('/api/markets/list', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ limit: limit || 10 }),
      });
      return response.json();
    },
  }),

  getMarketDetails: tool({
    description: 'Get detailed information about a specific market',
    parameters: z.object({
      marketAddress: z.string().describe('The Ethereum address of the market contract'),
    }),
    execute: async ({ marketAddress }) => {
      const response = await fetch('/api/markets/details', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ marketAddress }),
      });
      return response.json();
    },
  }),

  searchMarkets: tool({
    description: 'Search for prediction markets by question or description',
    parameters: z.object({
      query: z.string().describe('Search query for market question or description'),
    }),
    execute: async ({ query }) => {
      const response = await fetch('/api/markets/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      });
      return response.json();
    },
  }),

  getMarketPrice: tool({
    description: 'Get the current price and implied probability of a market outcome',
    parameters: z.object({
      marketAddress: z.string().describe('The market contract address'),
      outcome: z.enum(['yes', 'no']).describe('Which outcome to get the price for'),
    }),
    execute: async ({ marketAddress, outcome }) => {
      const response = await fetch('/api/markets/price', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ marketAddress, outcome }),
      });
      return response.json();
    },
  }),

  estimateSwap: tool({
    description: 'Estimate the output amount when swapping tokens in a market',
    parameters: z.object({
      marketAddress: z.string().describe('The market contract address'),
      tokenIn: z.enum(['usdc', 'yes', 'no']).describe('Input token type'),
      amountIn: z.string().describe('Amount of input tokens (in smallest units)'),
      outcome: z.enum(['yes', 'no']).optional().describe('Target outcome (required if tokenIn is USDC)'),
    }),
    execute: async ({ marketAddress, tokenIn, amountIn, outcome }) => {
      const response = await fetch('/api/markets/swap-estimate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ marketAddress, tokenIn, amountIn, outcome }),
      });
      return response.json();
    },
  }),

  explainMarketMechanics: tool({
    description: 'Get an explanation of how prediction markets work',
    parameters: z.object({
      detailLevel: z.enum(['basic', 'intermediate', 'advanced']).optional().describe('Level of detail'),
    }),
    execute: async ({ detailLevel = 'intermediate' }) => {
      const explanations = {
        basic: `Prediction markets let people bet on the outcomes of future events.
- You buy YES tokens if you think the event will happen
- You buy NO tokens if you think it won't
- When the event is resolved, winning tokens can be redeemed for USDC
- The price reflects what people think the probability is`,

        intermediate: `Prediction markets are AMM-based betting systems built on Uniswap v4.
- Each market has two outcome tokens: YES and NO
- These trade in separate Uniswap v4 pools against USDC
- The price of YES tokens implies the probability (e.g., YES at 0.60 USDC = 60% chance)
- When an event resolves, the winning token holders get their share of the prize pool
- The prize pool is funded by trading fees and losing side USDC (protocol takes half)`,

        advanced: `Fortune Market is a Uniswap v4 hook-based prediction market system.
- Each market deploys two independent Uniswap v4 pools: YES/USDC and NO/USDC
- Liquidity is provided as single-sided positions in outcome tokens
- The hook intercepts swaps to collect fees separately for each pool
- At resolution:
  * YES fees go 100% to prize pool if YES wins, 50/50 protocol/prize if NO wins
  * NO fees follow the opposite logic
  * Losing side inventory tokens are burned
  * Winners claim their proportional share of the prize pool
- This creates a trustless, fully on-chain prediction market system`,
      };

      return {
        explanation: explanations[detailLevel],
        detailLevel,
      };
    },
  }),
};

export const tools = Object.values(marketTools);
