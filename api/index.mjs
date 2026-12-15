import { handleNodeRequest } from '../server/quiz-api.mjs';

export default async function handler(req, res) {
  return handleNodeRequest(req, res);
}
