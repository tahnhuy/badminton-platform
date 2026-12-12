import { Router } from 'express';
import { mediaController, mediaIdParamSchema } from '../../controllers/media/MediaController';
import { authenticate } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { privateMediaService } from '../../services/media/PrivateMediaService';
import { postImageAccessResolver } from '../../services/social/post-media-access';
import { reportEvidenceMediaAccessResolver } from '../../services/reports/report-evidence-access';
import { courtStandardEvidenceAccessResolver } from '../../services/facility/court-standard-media-access';
import { facilityImageAccessResolver } from '../../services/facility/facility-image-access';

// Private media is never served by express.static; each request re-checks access.
privateMediaService.registerResolver('post-image', postImageAccessResolver);
privateMediaService.registerResolver('report-evidence', reportEvidenceMediaAccessResolver);
privateMediaService.registerResolver('court-standard-evidence', courtStandardEvidenceAccessResolver);
privateMediaService.registerResolver('facility-image', facilityImageAccessResolver);

import { videoConfig } from '../../shared/config/video-config';

const router = Router();
router.use(authenticate);
router.get('/video-settings', async (_req, res, next) => { try { res.json({ data: await videoConfig.get() }); } catch (error) { next(error); } });
router.get('/:id/poster', validate({ params: mediaIdParamSchema }), mediaController.download);
router.get('/:id', validate({ params: mediaIdParamSchema }), mediaController.download);

export default router;
