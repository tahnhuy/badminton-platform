import { Request, Response, NextFunction } from 'express';
import { parsePayload } from '../../validation/social';
import { uploadedImages } from '../../middleware/private-image-upload.middleware';
import { z } from 'zod';
import { adminFacilityService, AdminFacilityService } from '../../services/admin/AdminFacilityService';
import { UnauthorizedError } from '../../errors/AppError';
import {
  listFacilitiesQuerySchema,
  facilityIdParamSchema,
  courtParamsSchema,
  updateFacilityStatusBodySchema,
  createFacilityBodySchema,
  facilityExtrasBodySchema,
  updateCourtProfileBodySchema,
} from '../../validation/admin';

export {
  listFacilitiesQuerySchema,
  facilityIdParamSchema,
  courtParamsSchema,
  updateFacilityStatusBodySchema,
  createFacilityBodySchema,
  updateCourtProfileBodySchema,
};

export class AdminFacilityController {
  constructor(private readonly facilityService: AdminFacilityService = adminFacilityService) {}

  private getActorId(req: Request): number {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required', 'AUTH_SESSION_INVALID');
    }
    return req.user.id;
  }

  listFacilities = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const query = req.query as unknown as z.infer<typeof listFacilitiesQuerySchema>;
      const result = await this.facilityService.listFacilities(query);

      res.status(200).json({
        data: result,
      });
    } catch (err) {
      next(err);
    }
  };

  getFacilityById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params as unknown as z.infer<typeof facilityIdParamSchema>;
      const facility = await this.facilityService.getFacilityById(id);

      res.status(200).json({
        data: facility,
      });
    } catch (err) {
      next(err);
    }
  };

  updateStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const actorId = this.getActorId(req);
      const { id } = req.params as unknown as z.infer<typeof facilityIdParamSchema>;
      const { status, reason, note } = req.body as z.infer<typeof updateFacilityStatusBodySchema>;

      const updated = await this.facilityService.updateFacilityStatus(id, status, {
        actorId,
        reasonCode: reason,
        note,
      });

      res.status(200).json({
        data: updated,
        message: `Cơ sở đã được chuyển sang trạng thái ${status}`,
      });
    } catch (err) {
      next(err);
    }
  };

  softDelete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const actorId = this.getActorId(req);
      const { id } = req.params as unknown as z.infer<typeof facilityIdParamSchema>;

      await this.facilityService.deleteFacility(id, actorId);

      res.status(204).send();
    } catch (err) {
      next(err);
    }
  };

  updateCourtStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const actorId = this.getActorId(req);
      const { facilityId, courtId } = req.params as unknown as z.infer<typeof courtParamsSchema>;
      const { status } = req.body as z.infer<typeof updateFacilityStatusBodySchema>;

      const updated = await this.facilityService.updateCourtStatus(facilityId, courtId, status, actorId);

      res.status(200).json({
        data: updated,
        message: `Sân đã được chuyển sang trạng thái ${status}`,
      });
    } catch (err) {
      next(err);
    }
  };

  updateCourtProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const actorId = this.getActorId(req);
      const { facilityId, courtId } = req.params as unknown as z.infer<typeof courtParamsSchema>;
      const body = req.body as z.infer<typeof updateCourtProfileBodySchema>;

      const updated = await this.facilityService.updateCourtProfile(
        actorId,
        facilityId,
        courtId,
        body,
        body.reason
      );

      res.status(200).json({ data: updated });
    } catch (err) {
      next(err);
    }
  };

  courtProfileHistory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { facilityId, courtId } = req.params as unknown as z.infer<typeof courtParamsSchema>;
      const { page, limit } = req.query as unknown as { page: number; limit: number };
      res.status(200).json(await this.facilityService.courtProfileHistory(facilityId, courtId, page, limit));
    } catch (err) {
      next(err);
    }
  };

  deleteCourt = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const actorId = this.getActorId(req);
      const { facilityId, courtId } = req.params as unknown as z.infer<typeof courtParamsSchema>;

      await this.facilityService.deleteCourt(facilityId, courtId, actorId);

      res.status(204).send();
    } catch (err) {
      next(err);
    }
  };

  createFacility = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const adminId = this.getActorId(req);
      // Multipart (plan 20): `payload` JSON + `images` within the configured count limits.
      const body = parsePayload(createFacilityBodySchema, req.body);
      const created = await this.facilityService.createFacility(body, uploadedImages(req), adminId);

      res.status(201).json({
        data: created,
        message: 'Khởi tạo cơ sở và cụm sân thành công',
      });
    } catch (err) {
      next(err);
    }
  };

  updateExtras = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      this.getActorId(req);
      const body = req.body as z.infer<typeof facilityExtrasBodySchema>;
      res.json({ data: await this.facilityService.updateExtras(Number(req.params.id), body) });
    } catch (err) {
      next(err);
    }
  };
}

export const adminFacilityController = new AdminFacilityController();
