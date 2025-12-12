import type { APIRequest, APIResponse } from "../../types/server";
import { SplitwiseClient } from "../../lib/splitwise";
import { supabaseServer } from "../../lib/supabase";

export default async function handler(req: APIRequest, res: APIResponse) {
    if (req.method !== "GET") {
        res.statusCode = 405;
        return res.json({ error: "Method not allowed" });
    }

    try {
        const property = req.query?.property as string;
        const userId = req.query?.userId as string;

        if (!property || !userId) {
            res.statusCode = 400;
            return res.json({ error: "Missing property or userId" });
        }

        const client = new SplitwiseClient();

        // Request Token
        const { oauth_token, oauth_token_secret } =
            await client.getRequestToken();

        // Save request to DB
        const sb = supabaseServer();
        await sb.from("oauth_requests").insert({
            request_token: oauth_token,
            request_token_secret: oauth_token_secret,
            property_name: property,
            user_id: userId,
            created_at: new Date()
        });

        // Redirect user to Splitwise
        const redirectUrl =
            `https://secure.splitwise.com/authorize?oauth_token=${oauth_token}`;

        res.statusCode = 200;
        return res.json({
            authorize_url: redirectUrl
        });

    } catch (err: any) {
        console.error("Auth Error:", err);
        res.statusCode = 500;
        return res.json({ error: "Failed to start OAuth flow", details: err.message });
    }
}
