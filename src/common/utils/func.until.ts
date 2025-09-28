//SKU: category_code + product_code + số lượng biến thể i (nếu có) + company_id
import * as moment from 'moment';
import { Between, LessThanOrEqual, MoreThanOrEqual } from 'typeorm';

export abstract class FunctionUtil {
    static generateSKU(categoryCode: string, productCode: string, branchId: number, skuIndex?: number): string {
        /**
         * Nếu không truyền `skuIndex`, mặc định SKU sẽ không có số biến thể
         */
        const skuPart = skuIndex !== undefined ? `${skuIndex}` : '';
        const sku = `${categoryCode}${productCode}${skuPart}${branchId}`;
        return sku.trim();
    }

    static fromToDateCondition(from_date?: string, to_date?: string) {
        let condition: any;

        // Nếu cả từ ngày và đến ngày đều có
        if (from_date && to_date) {
            const fromDateFormatted = moment(from_date, 'DD/MM/YYYY').startOf('day').format('YYYY-MM-DD HH:mm:ss');
            const toDateFormatted = moment(to_date, 'DD/MM/YYYY').endOf('day').format('YYYY-MM-DD HH:mm:ss');
            condition = Between(fromDateFormatted, toDateFormatted); // Truy vấn từ from_date đến to_date
        }
        // Nếu chỉ có từ ngày (from_date)
        else if (from_date) {
            const fromDateFormatted = moment(from_date, 'DD/MM/YYYY').startOf('day').format('YYYY-MM-DD HH:mm:ss');
            condition = MoreThanOrEqual(fromDateFormatted); // Truy vấn từ from_date đến hiện tại
        }
        // Nếu chỉ có đến ngày (to_date)
        else if (to_date) {
            const toDateFormatted = moment(to_date, 'DD/MM/YYYY').endOf('day').format('YYYY-MM-DD HH:mm:ss');
            condition = LessThanOrEqual(toDateFormatted); // Truy vấn đến to_date
        }

        return condition;
    }

    static addDateConditionToQueryBuilder(
        qb: any,
        fieldName: string,
        fromDate?: string,
        toDate?: string,
        dateFormat: string = 'DD/MM/YYYY',
    ) {
        if (fromDate && toDate) {
            qb.andWhere(`${fieldName} BETWEEN :startDate AND :endDate`, {
                startDate: moment(fromDate, dateFormat).startOf('day').format('YYYY-MM-DD HH:mm:ss'),
                endDate: moment(toDate, dateFormat).endOf('day').format('YYYY-MM-DD HH:mm:ss'),
            });
        } else if (fromDate) {
            qb.andWhere(`${fieldName} >= :startDate`, {
                startDate: moment(fromDate, dateFormat).startOf('day').format('YYYY-MM-DD HH:mm:ss'),
            });
        } else if (toDate) {
            qb.andWhere(`${fieldName} <= :endDate`, {
                endDate: moment(toDate, dateFormat).endOf('day').format('YYYY-MM-DD HH:mm:ss'),
            });
        }
        return qb;
    }
}
