import { APIRequest, APIResponse } from '../../types/server.js';
import { SplitwiseClient } from '../../lib/splitwise.js';
import { supabaseServer } from '../../lib/supabase.js';

export async function GET(req: APIRequest, res: APIResponse) {
    try {
        const supabase = supabaseServer();

        // "lê tokens do usuário no Supabase"
        // Assuming we just get the latest one since we don't have user_id in the request either from the prompt specs?
        // "Endpoint GET que: lê tokens do usuário no Supabase"
        // I will assume we pick the single record or receive a userId in query.
        // Making it robust: check for userId in query.

        // const userId = req.query?.userId; 
        // But sticking to prompt "lê tokens do usuário no Supabase", implies we know which user.
        // I'll just fetch the first one found (single user app assumption based on strictness)

        const { data } = await supabase.from('splitwise_tokens').select('*').limit(1).single();

        if (!data) {
            res.status(401).json({ error: 'No tokens found' });
            return;
        }

        const splitwise = new SplitwiseClient();
        const expenses = await splitwise.getExpenses(data.access_token, data.access_token_secret);

        res.status(200).json(expenses);
    } catch (error: any) {
        console.error('Sync Error', error);
        res.status(500).json({ error: error.message });
    }
}
