import Product from '../models/Product.js';
import Category from '../models/Category.js';
import User from '../models/User.js';
import { productSchema } from '../utils/zodSchemas.js';

// --- CATEGORY CONTROLLERS ---

// @desc    Get all categories
// @route   GET /api/products/categories
// @access  Public
export const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find({});
    res.json(categories);
  } catch (error) {
    next(error);
  }
};

// @desc    Create category
// @route   POST /api/products/categories
// @access  Private/Admin
export const createCategory = async (req, res, next) => {
  try {
    const { name, description, image } = req.body;
    if (!name || !description || !image) {
      return res.status(400).json({ message: 'All category fields are required' });
    }

    const categoryExists = await Category.findOne({ name });
    if (categoryExists) {
      return res.status(400).json({ message: 'Category already exists' });
    }

    const category = await Category.create({ name, description, image });
    res.status(201).json(category);
  } catch (error) {
    next(error);
  }
};

// @desc    Update category
// @route   PUT /api/products/categories/:id
// @access  Private/Admin
export const updateCategory = async (req, res, next) => {
  try {
    const { name, description, image } = req.body;
    const category = await Category.findById(req.params.id);

    if (category) {
      category.name = name || category.name;
      category.description = description || category.description;
      category.image = image || category.image;

      const updatedCategory = await category.save();
      res.json(updatedCategory);
    } else {
      res.status(404).json({ message: 'Category not found' });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Delete category
// @route   DELETE /api/products/categories/:id
// @access  Private/Admin
export const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    // Check if any product belongs to this category
    const productsCount = await Product.countDocuments({ category: req.params.id });
    if (productsCount > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete category. There are products associated with it.' 
      });
    }

    await Category.deleteOne({ _id: req.params.id });
    res.json({ message: 'Category removed successfully' });
  } catch (error) {
    next(error);
  }
};

// --- PRODUCT CONTROLLERS ---

// @desc    Get all products with filters and sorting
// @route   GET /api/products
// @access  Public
export const getProducts = async (req, res, next) => {
  try {
    const { 
      category, 
      search, 
      minPrice, 
      maxPrice, 
      rating, 
      isBestSeller, 
      isFeatured,
      sort,
      page,
      limit
    } = req.query;

    const query = {};

    // Filter by Category IDs (comma separated or single)
    if (category) {
      const categoriesArray = category.split(',');
      query.category = { $in: categoriesArray };
    }

    // Keyword Search
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Filter by Price Range
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // Filter by Rating
    if (rating) {
      query.ratings = { $gte: Number(rating) };
    }

    // Best Seller & Featured
    if (isBestSeller === 'true') {
      query.isBestSeller = true;
    }
    if (isFeatured === 'true') {
      query.isFeatured = true;
    }

    // Sorting
    let sortOptions = { createdAt: -1 }; // Default: Newest first
    if (sort) {
      if (sort === 'priceAsc') sortOptions = { price: 1 };
      else if (sort === 'priceDesc') sortOptions = { price: -1 };
      else if (sort === 'ratingDesc') sortOptions = { ratings: -1 };
      else if (sort === 'oldest') sortOptions = { createdAt: 1 };
    }

    const totalProducts = await Product.countDocuments(query);

    if (page) {
      const currentPage = Number(page) || 1;
      const currentLimit = Number(limit) || 14;
      const skip = (currentPage - 1) * currentLimit;

      const products = await Product.find(query)
        .populate('category', 'name')
        .sort(sortOptions)
        .skip(skip)
        .limit(currentLimit);

      res.json({
        products,
        page: currentPage,
        pages: Math.ceil(totalProducts / currentLimit),
        totalProducts
      });
    } else {
      const products = await Product.find(query)
        .populate('category', 'name')
        .sort(sortOptions);

      res.json({
        products,
        page: 1,
        pages: 1,
        totalProducts
      });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get single product details
// @route   GET /api/products/:id
// @access  Public
export const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate('category', 'name');
    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Create product
// @route   POST /api/products
// @access  Private/Admin
export const createProduct = async (req, res, next) => {
  try {
    const parsed = productSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ 
        message: 'Product validation failed', 
        errors: parsed.error.flatten().fieldErrors 
      });
    }

    const { name, description, price, category, images, stock, isBestSeller, isFeatured } = parsed.data;

    // Check category validity
    const cat = await Category.findById(category);
    if (!cat) {
      return res.status(400).json({ message: 'Invalid Category ID' });
    }

    const product = await Product.create({
      name,
      description,
      price,
      category,
      images,
      stock,
      isBestSeller,
      isFeatured
    });

    res.status(201).json(product);
  } catch (error) {
    next(error);
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private/Admin
export const updateProduct = async (req, res, next) => {
  try {
    const parsed = productSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ 
        message: 'Product validation failed', 
        errors: parsed.error.flatten().fieldErrors 
      });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (req.body.category) {
      const cat = await Category.findById(req.body.category);
      if (!cat) return res.status(400).json({ message: 'Invalid Category ID' });
    }

    // Update keys
    Object.keys(req.body).forEach(key => {
      product[key] = req.body[key];
    });

    const updatedProduct = await product.save();
    res.json(updatedProduct);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private/Admin
export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    await Product.deleteOne({ _id: req.params.id });
    res.json({ message: 'Product removed successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Add review to product
// @route   POST /api/products/:id/reviews
// @access  Private
export const createProductReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const rate = Number(rating);

    if (!rate || rate < 1 || rate > 5 || !comment) {
      return res.status(400).json({ message: 'Rating (1-5) and comment are required' });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Check if user already reviewed
    const alreadyReviewed = product.reviews.find(
      r => r.user.toString() === req.user._id.toString()
    );

    if (alreadyReviewed) {
      return res.status(400).json({ message: 'Product already reviewed by you' });
    }

    const review = {
      name: req.user.name,
      rating: rate,
      comment,
      user: req.user._id
    };

    product.reviews.push(review);
    // Rating is automatically calculated in model pre-save hook
    await product.save();

    res.status(201).json({ message: 'Review added successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle product in wishlist
// @route   POST /api/products/:id/wishlist
// @access  Private
export const toggleWishlist = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const prodId = product._id.toString();
    const index = user.wishlist.findIndex(id => id.toString() === prodId);

    if (index >= 0) {
      user.wishlist.splice(index, 1);
      await user.save();
      res.json({ message: 'Product removed from wishlist', wishlist: user.wishlist });
    } else {
      user.wishlist.push(product._id);
      await user.save();
      res.json({ message: 'Product added to wishlist', wishlist: user.wishlist });
    }
  } catch (error) {
    next(error);
  }
};
