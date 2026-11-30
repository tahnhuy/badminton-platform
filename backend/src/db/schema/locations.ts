import { pgTable, varchar, unique } from 'drizzle-orm/pg-core';
export const administrativeProvinces = pgTable('administrative_provinces', {
  code: varchar('code', { length: 2 }).primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  catalogVersion: varchar('catalog_version', { length: 30 }).notNull(),
});
export const administrativeWards = pgTable('administrative_wards', {
  code: varchar('code', { length: 5 }).primaryKey(),
  provinceCode: varchar('province_code', { length: 2 }).notNull().references(() => administrativeProvinces.code),
  name: varchar('name', { length: 100 }).notNull(),
}, t => ({ provinceWard: unique('administrative_wards_province_code_unique').on(t.provinceCode, t.code) }));
