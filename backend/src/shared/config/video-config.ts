import { AppError } from '../../errors/AppError';
import { loadConfigValues } from './config-registry';

export interface VideoPolicy { enabled: boolean; maxMb: number; maxCount: number; maxMinutes: number }
export const videoConfig = {
  async get(): Promise<VideoPolicy> {
    const v = await loadConfigValues(['MEDIA_VIDEO_UPLOAD_ENABLED', 'MEDIA_VIDEO_MAX_MB', 'MEDIA_VIDEO_MAX_COUNT', 'MEDIA_VIDEO_MAX_MINUTES'] as const);
    return { enabled: v.MEDIA_VIDEO_UPLOAD_ENABLED, maxMb: v.MEDIA_VIDEO_MAX_MB, maxCount: v.MEDIA_VIDEO_MAX_COUNT, maxMinutes: v.MEDIA_VIDEO_MAX_MINUTES };
  },
  async assertAllowed(count: number) {
    const policy = await this.get();
    if (!policy.enabled) throw new AppError('MEDIA_VIDEO_DISABLED', 403, 'Admin đang tạm tắt gửi video. Bạn có thể bỏ video để tiếp tục gửi.');
    if (count > policy.maxCount) throw new AppError('MEDIA_VIDEO_LIMIT', 400, `Tối đa ${policy.maxCount} video mỗi lần gửi.`);
    return policy;
  },
};
