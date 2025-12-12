export interface APIRequest {
    method: string;
    query?: Record<string, string>;
    body?: any;
    headers: Record<string, string>;
}

export interface APIResponse {
    status: (code: number) => APIResponse;
    json: (data: any) => void;
}
