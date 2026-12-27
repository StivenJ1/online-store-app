import { API_URL } from "./env.mock";

type Reply = [status: number, body: unknown];

export const fakeApi = (routes: Record<string, Reply>) =>
    jest.fn(async (url: string, init?: RequestInit) => {
        const key = `${init?.method ?? 'GET'} ${url.replace(API_URL, '')}`;
        const [status, body] = routes[key] ?? [404, null];
        return { ok: status < 400, status, json: async () => body } as Response;
    });