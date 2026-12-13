import type { Request, Response, NextFunction } from 'express';
import { recruitmentFeeService } from '../../services/matchmaking/RecruitmentFeeService';
import { recruitmentBillService } from '../../services/matchmaking/RecruitmentBillService';
import { UnauthorizedError } from '../../errors/AppError';

class RecruitmentFeeController {
  retryRefund = async (req: Request, res: Response, next: NextFunction) => {
    try { res.json({ data: await recruitmentFeeService.retryRefund(this.actor(req), Number(req.params.id), Number(req.params.operationId), req.body) }); } catch (e) { next(e); }
  };
  saveBill = async (req: Request, res: Response, next: NextFunction) => {
    try { res.json({ data: await recruitmentBillService.save(this.actor(req), Number(req.params.id), req.body) }); } catch (e) { next(e); }
  };
  finalizeBill = async (req: Request, res: Response, next: NextFunction) => {
    try { res.json({ data: await recruitmentBillService.finalize(this.actor(req), Number(req.params.id), req.body) }); } catch (e) { next(e); }
  };
  receiveEarnings = async (req: Request, res: Response, next: NextFunction) => {
    try { res.json({ data: await recruitmentFeeService.receiveEarnings(this.actor(req), Number(req.params.id), req.body) }); } catch (e) { next(e); }
  };
  private actor(req: Request) { if (!req.user) throw new UnauthorizedError(); return req.user.id; }
  read = async (req: Request, res: Response, next: NextFunction) => {
    try { res.json({ data: await recruitmentFeeService.read(this.actor(req), Number(req.params.id)) }); } catch (e) { next(e); }
  };
  pay = async (req: Request, res: Response, next: NextFunction) => {
    try { res.json({ data: await recruitmentFeeService.charge(this.actor(req), Number(req.params.id), Number(req.params.shareId), 'WALLET', req.body) }); } catch (e) { next(e); }
  };
  receipt = async (req: Request, res: Response, next: NextFunction) => {
    try { res.json({ data: await recruitmentFeeService.charge(this.actor(req), Number(req.params.id), Number(req.params.shareId), 'DIRECT', req.body) }); } catch (e) { next(e); }
  };
  confirmRefund = async (req: Request, res: Response, next: NextFunction) => {
    try { res.json({ data: await recruitmentFeeService.confirmRefund(this.actor(req), Number(req.params.id), Number(req.params.operationId), req.body) }); } catch (e) { next(e); }
  };
}
export const recruitmentFeeController = new RecruitmentFeeController();
