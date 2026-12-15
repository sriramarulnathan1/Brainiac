import { handleWebRequest } from '../../server/quiz-api.mjs';

export default async (req) => {
  return handleWebRequest(req);
};

export const config = {
  path: '/api/*'
};
