import mongoose, { Model } from 'mongoose';
import { IUserFields } from '../types';
import bcrypt from 'bcrypt';
import { hash, randomUUID } from 'crypto';

interface IUserMethods {
  checkPassword(value: string): Promise<boolean>;
  generateToken(): void;
}

type IUserModel = Model<IUserFields, {}, IUserMethods>;

const SALT_WORK_FACTORY = 10;

const Schema = mongoose.Schema;

const userSchema = new Schema<IUserFields, IUserModel, IUserMethods>({
  username: {
    type: String,
    required: true,
    validate: {
      validator: async function (value: string) {
        const user = await mongoose.models.User.findOne({
          username: value,
          _id: { $ne: this._id },
        });
        return !user;
      },
      message: 'username is already exists',
    },
  },
  password: {
    type: String,
    required: true,
  },
  token: {
    type: String,
    required: true,
  },
});

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(SALT_WORK_FACTORY);
  const hash = await bcrypt.hash(this.password, salt);
  this.password = hash;
  next();
});

userSchema.set('toJSON', {
  transform: (_doc, ret: Partial<IUserFields>, options) => {
    delete ret.password;
    return ret;
  },
});

userSchema.methods.checkPassword = async function (password: string) {
  return bcrypt.compare(password, this.password);
};

userSchema.methods.generateToken = async function () {
  this.token = randomUUID();
};

export const User = mongoose.model<IUserFields, IUserModel>('User', userSchema);
