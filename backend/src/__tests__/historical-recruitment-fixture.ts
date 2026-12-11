import { AppError } from '../errors/AppError';
import { matchmakingRequestService } from '../services/matchmaking/MatchmakingRequestService';
import { createMatchmakingRequestBodySchema } from '../validation/matchmaking';

/** Creates historical v1 data through the old service, never through a production route. */
export async function createHistoricalRecruitment(actorId: number, input: unknown): Promise<{ status: number; body: any }> {
  const parsed = createMatchmakingRequestBodySchema.safeParse(input);
  if (!parsed.success) return { status: 400, body: { error: { code: 'VALIDATION_FAILED' } } };
  try {
    const data = await matchmakingRequestService.createRequest(actorId, parsed.data);
    return { status: 201, body: { data: JSON.parse(JSON.stringify(data)) } };
  } catch (e) {
    if (e instanceof AppError) return { status: e.statusCode, body: { error: { code: e.code, message: e.message } } };
    throw e;
  }
}
