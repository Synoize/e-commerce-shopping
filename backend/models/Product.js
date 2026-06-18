import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
  name: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true },
  user: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' }
}, {
  timestamps: true
});

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  price: { type: Number, required: true, default: 0 },
  category: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'Category' },
  images: [{ type: String, required: true }],
  stock: { type: Number, required: true, default: 0 },
  isBestSeller: { type: Boolean, default: false },
  isFeatured: { type: Boolean, default: false },
  ratings: { type: Number, default: 0 },
  numReviews: { type: Number, default: 0 },
  reviews: [reviewSchema]
}, {
  timestamps: true
});

// Calculate rating automatically on product save when reviews are modified
productSchema.pre('save', function(next) {
  if (this.reviews && this.reviews.length > 0) {
    this.numReviews = this.reviews.length;
    this.ratings = this.reviews.reduce((acc, item) => item.rating + acc, 0) / this.reviews.length;
  } else {
    this.ratings = 0;
    this.numReviews = 0;
  }
  next();
});

const Product = mongoose.model('Product', productSchema);
export default Product;
