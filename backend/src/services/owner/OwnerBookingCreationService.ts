import type { z } from 'zod';
import { ownerCreateBookingBody } from '../../validation/owner';
import { ownerCourtRepository } from '../../repositories/owner/OwnerCourtRepository';
import { userRepository } from '../../repositories/user/UserRepository';
import { bookingService } from '../booking/booking.service';
import { ownerBookingReadService } from './OwnerBookingReadService';
import { ownerMissing } from './owner-errors';
import { AppError } from '../../errors/AppError';

export const ownerBookingCreationService = {
  async create(ownerId: number, courtId: number, input: z.infer<typeof ownerCreateBookingBody>) {
    if (!await ownerCourtRepository.find(ownerId, courtId)) ownerMissing('COURT');
    let playerId = ownerId;
    if (input.customerType === 'REGISTERED') {
      const customer = await userRepository.findUserByEmail(input.customerEmail);
      if (!customer || customer.role !== 'PLAYER' || customer.status !== 'ACTIVE' || customer.deletedAt) {
        throw new AppError('OWNER_BOOKING_CUSTOMER_INVALID', 400, 'Không tìm thấy tài khoản người chơi đang hoạt động với email này.');
      }
      playerId = customer.id;
    }
    const booking = await bookingService.createBooking(playerId, { courtId, bookingDate: input.bookingDate, startTime: input.startTime, durationMinutes: input.durationMinutes }, {
      ownerId,
      ...(input.customerType === 'GUEST' ? { guestName: input.guestName, guestPhone: input.guestPhone } : {}),
    });
    return ownerBookingReadService.detail(ownerId, booking.id);
  },
};
