import { describe, expect, it } from 'vitest';
import { myBookingsQuerySchema } from '../validation/booking';
import { listRequestsQuerySchema } from '../validation/matchmaking';

for (const [name, schema] of [['bookings', myBookingsQuerySchema], ['matchmaking', listRequestsQuerySchema]] as const) {
  describe(`${name} date and sort query validation`, () => {
    it('accepts a leap day, inclusive ranges and open-ended ranges', () => {
      for (const query of [
        { dateFrom: '2032-02-29', dateTo: '2032-02-29' },
        { dateFrom: '2030-12-01' },
        { dateTo: '2030-12-31' },
      ]) expect(schema.safeParse(query).success).toBe(true);
    });
    it.each([
      { dateFrom: '2030-02-29' },
      { dateTo: '2030-02-30' },
      { dateFrom: '2030-13-01' },
      { dateFrom: '12/12/2030' },
      { dateFrom: '2030-12-31', dateTo: '2030-12-01' },
      { sort: 'unsupported' },
    ])('rejects invalid query %j', query => {
      expect(schema.safeParse(query).success).toBe(false);
    });
    it.each(['created_desc', 'created_asc', 'play_asc', 'play_desc'])('accepts sort %s', sort => {
      expect(schema.parse({ sort }).sort).toBe(sort);
    });
  });
}

it('keeps each endpoint default and booking-only amount sorts', () => {
  expect(myBookingsQuerySchema.parse({}).sort).toBe('created_desc');
  expect(listRequestsQuerySchema.parse({}).sort).toBe('default');
  for (const sort of ['amount_asc', 'amount_desc']) {
    expect(myBookingsQuerySchema.parse({ sort }).sort).toBe(sort);
    expect(listRequestsQuerySchema.safeParse({ sort }).success).toBe(false);
  }
  expect(myBookingsQuerySchema.parse({ location: '  Hồ Chí Minh  ' }).location).toBe('Hồ Chí Minh');
  expect(myBookingsQuerySchema.safeParse({ location: 'x'.repeat(121) }).success).toBe(false);
});
