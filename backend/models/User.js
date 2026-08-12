const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  phone: { type: String, trim: true },
  isAdmin: { type: Boolean, default: false },
  addresses: [{
    label: String,
    street: String,
    city: String,
    zipCode: String,
    isDefault: Boolean
  }],
  createdAt: { type: Date, default: Date.now }
});

userSchema.methods.toSafeObject = function() {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    phone: this.phone,
    isAdmin: this.isAdmin,
    addresses: this.addresses,
    createdAt: this.createdAt
  };
};


userSchema.pre('save', async function() {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
