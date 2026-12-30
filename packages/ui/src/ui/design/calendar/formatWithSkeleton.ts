import { requireNativeModule } from "expo";

import { MODULE } from "../../../internal/native.ts";

type NativeFormat = {
  formatWithSkeleton(
    utcTimeMillis: number,
    skeleton: string,
    locale: string | null,
  ): string;
};

const native = requireNativeModule<NativeFormat>(MODULE);

/**
 * Formats a UTC timestamp with the fields of a skeleton, such as `"yMMMd"`, in the order the locale
 * uses.
 *
 * @param locale A BCP 47 tag, such as `"en-US"`. Defaults to the device's locale.
 */
export const formatWithSkeleton = (
  utcTimeMillis: number,
  skeleton: string,
  locale?: string,
): string => native.formatWithSkeleton(utcTimeMillis, skeleton, locale ?? null);
