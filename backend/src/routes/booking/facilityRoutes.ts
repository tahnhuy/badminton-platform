import { Router } from 'express';
import { facilityController } from '../../controllers/booking/FacilityController';
import { courtIdParamSchema, facilityAvailabilityQuerySchema, facilityDetailQuerySchema, facilitySearchQuerySchema } from '../../validation/booking';
import { validate } from '../../middleware/validate.middleware';

const router = Router();

// Public facility-paged court search (Tech Design §9.1a).
router.get('/', validate({ query: facilitySearchQuerySchema }), facilityController.searchFacilities);

// Read-only, non-sensitive limits shared by all facility forms. Must precede /:id.
router.get('/image-policy', facilityController.getImagePolicy);

router.get(
  '/:id',
  validate({ params: courtIdParamSchema, query: facilityDetailQuerySchema }),
  facilityController.getFacility
);

// Plan 20: schedule of every court of the facility on one day (facility page).
router.get(
  '/:id/availability',
  validate({ params: courtIdParamSchema, query: facilityAvailabilityQuerySchema }),
  facilityController.getFacilityAvailability
);

export default router;
