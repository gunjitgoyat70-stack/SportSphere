import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Category name is required'],
      unique: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    subcategories: {
      type: [String],
      default: [],
    },
    image: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

export default mongoose.model('Category', categorySchema);
