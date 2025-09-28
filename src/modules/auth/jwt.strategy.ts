import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: 'flyfood-secret-key',  // Thay bằng env
    });
  }

  async validate(payload: any) {
    return { 
      user_id: payload.user_id, 
      username: payload.username, 
      role_id: payload.role_id, 
      company_id: payload.company_id 
    };
  }
}