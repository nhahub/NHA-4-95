const mongoose = require('mongoose');

const placeSchema = new mongoose.Schema({
  name:        { type: String, required: true, trim: true },
  category:    { type: String, required: true, trim: true, lowercase: true },
  description: { type: String, required: true, maxlength: 1000 },
  location:    { type: String, required: true },
  city:        { type: String, required: true },
  priceRange:  { type: String, required: true, enum: ['budget','mid','premium'] },
  images:      [{ type: String }],
  tags:        [{ type: String }],
  submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  submitterName: { type: String },
  approved:    { type: Boolean, default: false },
  isFeatured:  { type: Boolean, default: false },
  
  rating: {
    type: Number,
    default: 0,
    set: v => Math.round(v * 10) / 10,
  },
  reviewCount: { type: Number, default: 0 },
}, { timestamps: true });

placeSchema.index({ approved: 1, category: 1, priceRange: 1, city: 1 });
placeSchema.index({ approved: 1, isFeatured: -1, createdAt: -1 });

module.exports = mongoose.model('Place', placeSchema);
