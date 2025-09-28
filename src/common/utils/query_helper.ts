// utils/queryHelpers.ts
import { SelectQueryBuilder, ObjectLiteral } from 'typeorm';

export function addDateRange<T extends ObjectLiteral>(
  qb: SelectQueryBuilder<T>,
  column: string,
  from?: string | Date,
  to?: string | Date
) {
  if (from && to) {
    qb.andWhere(`${column} BETWEEN :${column}_from AND :${column}_to`, {
      [`${column}_from`]: from,
      [`${column}_to`]: to,
    });
  } else if (from) {
    qb.andWhere(`${column} >= :${column}_from`, { [`${column}_from`]: from });
  } else if (to) {
    qb.andWhere(`${column} <= :${column}_to`, { [`${column}_to`]: to });
  }
}
