import { APIRequest, APIResponse } from '../../types/server';
import { supabaseServer } from '../../lib/supabase';
import SplitwiseClient from '../../lib/splitwise';

export default async function handler(req: APIRequest, res: APIResponse) {
    try {
        const sb = supabaseServer();

        const { user_id, property_name } = req.query || {};

        if (!user_id || !property_name) {
            res.statusCode = 400;
            return res.json({ error: "Missing user_id or property_name" });
        }

        // Create a Splitwise client (with your consumer key/secret)
        const splitwise = new SplitwiseClient(
            process.env.SPLITWISE_CONSUMER_KEY!,
            process.env.SPLITWISE_CONSUMER_SECRET!
        );

        // 1. REQUEST TOKEN
        const { oauth_token, oauth_token_secret } = await splitwise.getRequestToken();

        // 2. Save OAuth Request
        await sb
            .from("oauth_requests")
            .insert({
                user_id,
                property_name,
                request_token: oauth_token,
                request_token_secret: oauth_token_secret,
                created_at: new Date()
            });

        // 3. Build redirect URL
        const authorizeUrl = `https://secure.splitwise.com/authorize?oauth_token=${oauth_token}`;

        res.statusCode = 200;
        return res.json({ url: authorizeUrl });

    } catch (err: any) {
        console.error("AUTH ERROR:", err);
        res.statusCode = 500;
        return res.json({
            error: "Failed to start OAuth flow",
            details: err.message,
        });
    }
}
