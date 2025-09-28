import { HttpException, HttpStatus } from '@nestjs/common';
export async function generateUniqueCodeNo(
  prefix: string,
  repository: any,
  column = 'code_no',
  maxRetry = 3
): Promise<string> {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

  function generateRandomPart(length = 10) {
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  for (let attempt = 0; attempt < maxRetry; attempt++) {
    const code = prefix.toUpperCase() + generateRandomPart();
    const exists = await repository.findOne({ where: { [column]: code } });
    if (!exists) return code;
  }

  throw new Error(`Cannot generate unique code_no after ${maxRetry} attempts`);
}

export async function checkDisplayOrderUnique(attributes: Partial<{ display_order: number }>[], key: string) {
    const displayOrders = attributes.map((attribute) => attribute[key]);
    const uniqueDisplayOrders = new Set(displayOrders);

    if (displayOrders.length !== uniqueDisplayOrders.size) {
        throw new HttpException('Dữ liệu của các thuộc tính không được trùng lặp', HttpStatus.BAD_REQUEST);
    }

    return true;
}

export function checkUniqueProperties<T>(attributes: T[], keys: string[], message?: string) {
    for (const key of keys) {
        const values = attributes.map((attribute) => attribute[key]);
        const uniqueValues = new Set(values);

        if (values.length !== uniqueValues.size) {
            throw new HttpException(
                `Dữ liệu của các thuộc tính cho key "${key}" không được trùng lặp trong object ${message} `,
                HttpStatus.BAD_REQUEST,
            );
        }
    }

    return true;
}

