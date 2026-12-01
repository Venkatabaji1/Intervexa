import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password_hash: { type: String, required: true },
    created_at: { type: Date, default: Date.now },
  },
  { collection: 'users', versionKey: false }
);

userSchema.methods.toSafeJSON = function () {
  const obj = this.toObject();
  obj.id = String(obj._id);
  obj._id = String(obj._id);
  delete obj.password_hash;
  return obj;
};

export const User = mongoose.model('User', userSchema);
export default User;
