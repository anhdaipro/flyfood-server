import * as bcrypt from 'bcryptjs';

export class BcryptUtil {
  private static readonly saltRounds = 10;

  static async hash(plainText: string): Promise<string> {
    return bcrypt.hash(plainText, this.saltRounds);
  }

  static async compare(plainText: string, hashedText: string): Promise<boolean> {
    return bcrypt.compare(plainText, hashedText);
  }
}