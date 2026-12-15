import type { IncomingMessage, ServerResponse } from "node:http";

export function handleWebRequest(req: Request): Promise<Response>;
export function handleNodeRequest(req: IncomingMessage, res: ServerResponse): Promise<void>;
