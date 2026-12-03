import { z } from 'zod';
import { FACILITY_AMENITIES } from '@/shared/constants/facility-amenities';
import type { CourtSearchParams, FacilitySort } from '../types/booking';

/** Facilities per results page (the API pages by facility; max 50). */
export const FACILITY_PAGE_SIZE = 10;

/** Search state kept in the URL so back, reload and shared links restore the same results. */
export interface CourtSearchState {
  name: string;
  city: string;
  district: string;
  ward: string;
  date: string;
  from: string;
  to: string;
  /** Plan 20: amenity codes the facility must all have (catalogue order). */
  amenities: string[];
  /** Plan 20: '' keeps the default (lowest price first). */
  sort: '' | Exclude<FacilitySort, 'price_asc'>;
  page: number;
}

const AMENITY_CODES: string[] = FACILITY_AMENITIES.map(item => item.code);
const SORTS = ['price_desc', 'name'] as const;
/** Known amenity codes from a comma list, deduplicated, in catalogue order. */
export const readAmenities = (value: string | null) => {
  const picked = (value ?? '').split(',').map(code => code.trim());
  return AMENITY_CODES.filter(code => picked.includes(code));
};

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const text = (value: string | null) => (value ?? '').trim().slice(0, 100);

/** Reads and sanitizes URL params; invalid or past values fall back to defaults instead of erroring. */
export function readCourtSearch(params: URLSearchParams, today: string): CourtSearchState {
  const date = params.get('date') ?? '';
  const from = params.get('from') ?? '';
  const to = params.get('to') ?? '';
  const page = Number(params.get('page'));
  const validWindow = TIME.test(from) && TIME.test(to) && from < to;
  return {
    name: text(params.get('name')),
    city: text(params.get('city')),
    district: text(params.get('district')),
    ward: text(params.get('ward')),
    date: DATE.test(date) && date >= today ? date : today,
    from: validWindow ? from : '',
    to: validWindow ? to : '',
    amenities: readAmenities(params.get('amenities')),
    sort: (SORTS as readonly string[]).includes(params.get('sort') ?? '') ? params.get('sort') as CourtSearchState['sort'] : '',
    page: Number.isSafeInteger(page) && page >= 1 ? page : 1,
  };
}

/** Writes the state onto a copy of `base`, keeping unrelated params such as `matchId`. Defaults are omitted. */
export function writeCourtSearch(state: CourtSearchState, base: URLSearchParams, today: string): URLSearchParams {
  const next = new URLSearchParams(base);
  const set = (key: string, value: string) => (value ? next.set(key, value) : next.delete(key));
  set('name', state.name.trim());
  set('city', state.city.trim());
  set('district', state.district.trim());
  set('ward', state.ward.trim());
  set('date', state.date && state.date !== today ? state.date : '');
  set('from', state.from);
  set('to', state.to);
  set('amenities', state.amenities.join(','));
  set('sort', state.sort);
  set('page', state.page > 1 ? String(state.page) : '');
  return next;
}

export function toCourtSearchParams(state: CourtSearchState): CourtSearchParams {
  const hasWindow = Boolean(state.from && state.to);
  return {
    name: state.name || undefined,
    city: state.city || undefined,
    district: state.district || undefined,
    ward: state.ward || undefined,
    date: state.date,
    startTime: hasWindow ? state.from : undefined,
    endTime: hasWindow ? state.to : undefined,
    amenities: state.amenities.length ? state.amenities : undefined,
    sort: state.sort || undefined,
    page: state.page,
    limit: FACILITY_PAGE_SIZE,
  };
}

/** Filter form: area is optional; a time window needs both ends, and the end must follow the start. */
export function courtFilterSchema(today: string) {
  return z.object({
    name: z.string().trim().max(100, 'Tối đa 100 ký tự.'),
    city: z.string().trim().max(100, 'Tối đa 100 ký tự.'),
    district: z.string().trim().max(100, 'Tối đa 100 ký tự.'),
    ward: z.string(),
    date: z.string().regex(DATE, 'Vui lòng chọn ngày chơi.').refine(value => value >= today, 'Không thể chọn ngày đã qua.'),
    from: z.string(),
    to: z.string(),
  }).superRefine((values, ctx) => {
    if (values.from && !values.to) ctx.addIssue({ code: 'custom', path: ['to'], message: 'Chọn cả giờ kết thúc.' });
    if (values.to && !values.from) ctx.addIssue({ code: 'custom', path: ['from'], message: 'Chọn cả giờ bắt đầu.' });
    if (values.from && values.to && values.from >= values.to) ctx.addIssue({ code: 'custom', path: ['to'], message: 'Giờ kết thúc phải sau giờ bắt đầu.' });
  });
}
export type CourtFilterValues = z.infer<ReturnType<typeof courtFilterSchema>>;
