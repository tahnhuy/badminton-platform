import { configDefinitions, loadConfigValues } from './config-registry';

export interface FacilityImagePolicy { enabled: boolean; min: number; max: number }

/** Runtime submission limits; existing images and previously submitted reviews are unaffected. */
export const facilityImageConfig = {
  async get(): Promise<FacilityImagePolicy> {
    const values = await loadConfigValues(['FACILITY_IMAGE_UPLOAD_ENABLED', 'FACILITY_IMAGE_MIN_COUNT', 'FACILITY_IMAGE_MAX_COUNT'] as const);
    const enabled = values.FACILITY_IMAGE_UPLOAD_ENABLED;
    const min = values.FACILITY_IMAGE_MIN_COUNT;
    const max = values.FACILITY_IMAGE_MAX_COUNT;
    // Management rejects this combination; tolerate historical/direct DB corruption consistently.
    return min <= max ? { enabled, min, max } : {
      enabled,
      min: configDefinitions.FACILITY_IMAGE_MIN_COUNT.defaultValue,
      max: configDefinitions.FACILITY_IMAGE_MAX_COUNT.defaultValue,
    };
  },
};
