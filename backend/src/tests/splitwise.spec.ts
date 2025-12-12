import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SplitwiseClient } from '../lib/splitwise.js';
import { fetch } from 'undici';

vi.mock('undici', () => ({
    fetch: vi.fn(),
}));

describe('SplitwiseClient', () => {
    let client: SplitwiseClient;

    beforeEach(() => {
        vi.clearAllMocks();
        process.env.SPLITWISE_CONSUMER_KEY = 'key';
        process.env.SPLITWISE_CONSUMER_SECRET = 'secret';
        client = new SplitwiseClient();
    });

    it('getRequestToken parses response correctly', async () => {
        (fetch as any).mockResolvedValue({
            text: async () => 'oauth_token=token&oauth_token_secret=secret'
        });

        const result = await client.getRequestToken();
        expect(result).toEqual({ oauth_token: 'token', oauth_token_secret: 'secret' });
        expect(fetch).toHaveBeenCalledWith(
            expect.stringContaining('get_request_token'),
            expect.objectContaining({ method: 'POST' })
        );
    });

    it('getAccessToken parses response correctly', async () => {
        (fetch as any).mockResolvedValue({
            text: async () => 'oauth_token=access&oauth_token_secret=access_secret'
        });

        const result = await client.getAccessToken('token', 'secret', 'verifier');
        expect(result).toEqual({ access_token: 'access', access_token_secret: 'access_secret' });
    });

    it('getExpenses returns json', async () => {
        const mockExpenses = { expenses: [] };
        (fetch as any).mockResolvedValue({
            json: async () => mockExpenses
        });

        const result = await client.getExpenses('token', 'secret');
        expect(result).toEqual(mockExpenses);
    });
});
