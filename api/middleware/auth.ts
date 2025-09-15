import { NextFunction, Request, Response } from 'express';
import { HydratedDocument } from 'mongoose';
import { IUserFields } from '../types';
import { User } from '../models/User';

export interface RequestWithUser extends Request {
  user: HydratedDocument<IUserFields>;
}

export const auth = async (expressReq: Request, res: Response, next: NextFunction) => {
  const req = expressReq as RequestWithUser;
  const token = req.get('Authorization');

  if (!token) {
    return res.status(400).send({
      error: 'Token is not provided',
    });
  }

  const user = await User.findOne({ token });
  if (!user) {
    return res.status(400).send({
      error: 'UNAUTHORIZED',
    });
  }

  req.user = user;
  next();
};
