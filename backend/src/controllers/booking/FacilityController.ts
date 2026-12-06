import { facilityImageConfig } from '../../shared/config/facility-image-config';
import { Request, Response, NextFunction } from 'express';
import { bookingService, BookingService } from '../../services/booking/booking.service';
import { CourtSearchQuery, FacilityDetailQuery, FacilityAvailabilityQuery } from '../../validation/booking';

export class FacilityController {
  constructor(private readonly service: BookingService = bookingService) {}

  getImagePolicy = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try { res.set('Cache-Control', 'no-store').json({ data: await facilityImageConfig.get() }); }
    catch (error) { next(error); }
  };

  searchFacilities = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const query = req.query as unknown as CourtSearchQuery;
      const result = await this.service.searchFacilities(query);
      res.status(200).json({ data: result.items, meta: result.meta });
    } catch (err) {
      next(err);
    }
  };

  getFacility = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params as unknown as { id: number };
      const query = req.query as unknown as FacilityDetailQuery;
      const result = await this.service.getFacilityDetail(id, query.date);
      res.status(200).json({ data: result });
    } catch (err) {
      next(err);
    }
  };

  /** Plan 20: every court of the facility on one day. */
  getFacilityAvailability = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params as unknown as { id: number };
      const query = req.query as unknown as FacilityAvailabilityQuery;
      res.status(200).json({ data: await this.service.getFacilityAvailability(id, query.date, query.durationMinutes) });
    } catch (err) {
      next(err);
    }
  };
}

export const facilityController = new FacilityController();
