import OAuth from 'oauth-1.0a';
import crypto from 'crypto';
import { fetch } from 'undici';
import dotenv from 'dotenv';

dotenv.config();

export class SplitwiseClient {
    private oauth: OAuth;
    private baseUrl = 'https://secure.splitwise.com/api/v3.0';

    constructor() {
        const key = process.env.SPLITWISE_CONSUMER_KEY;
        const secret = process.env.SPLITWISE_CONSUMER_SECRET;

        if (!key || !secret) {
            throw new Error('Missing Splitwise config');
        }

        this.oauth = new OAuth({
            consumer: { key, secret },
            signature_method: 'HMAC-SHA1',
            hash_function(base_string, key) {
                return crypto
                    .createHmac('sha1', key)
                    .update(base_string)
                    .digest('base64');
            },
        });
    }

    async getRequestToken() {
        const url = `${this.baseUrl}/get_request_token`;
        const requestData = { url, method: 'POST' };
        const authHeader = this.oauth.toHeader(this.oauth.authorize(requestData));

        const response = await fetch(url, {
            method: 'POST',
            headers: { ...authHeader }
        });

        const text = await response.text();
        const params = new URLSearchParams(text);
        return {
            oauth_token: params.get('oauth_token')!,
            oauth_token_secret: params.get('oauth_token_secret')!
        };
    }

    async getAccessToken(token: string, secret: string, verifier: string) {
        const url = `${this.baseUrl}/get_access_token`;
        const requestData = { url, method: 'POST', data: { oauth_verifier: verifier } };
        const authHeader = this.oauth.toHeader(this.oauth.authorize(requestData, { key: token, secret }));

        const response = await fetch(url, {
            method: 'POST',
            headers: { ...authHeader, 'Content-Type': 'application/json' },
            body: JSON.stringify({ oauth_verifier: verifier })
        });

        const text = await response.text();
        const params = new URLSearchParams(text);
        return {
            access_token: params.get('oauth_token')!,
            access_token_secret: params.get('oauth_token_secret')!
        };
    }

    async getGroups(token: string, secret: string) {
        const url = `${this.baseUrl}/get_groups`;
        const requestData = { url, method: 'GET' };
        const authHeader = this.oauth.toHeader(this.oauth.authorize(requestData, { key: token, secret }));

        const response = await fetch(url, {
            method: 'GET',
            headers: { ...authHeader }
        });

        return (await response.json()) as any;
    }

    async getExpenses(token: string, secret: string) {
        const url = `${this.baseUrl}/get_expenses?limit=20`;
        const requestData = { url, method: 'GET' };
        const authHeader = this.oauth.toHeader(this.oauth.authorize(requestData, { key: token, secret }));

        const response = await fetch(url, {
            method: 'GET',
            headers: { ...authHeader }
        });

        return (await response.json()) as any;
    }
}
