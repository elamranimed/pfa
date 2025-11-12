import User from "../models/User.js";
import { asyncHandler } from "../middleware/errorHandler.js";

// GET /api/users - Get all users (Admin only)
export const getUsers = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const query = {};

  // Only filter by isActive if explicitly requested
  if (req.query.isActive !== undefined) {
    query.isActive = req.query.isActive === "true";
  }

  if (req.query.role) {
    query.role = req.query.role;
  }

  if (req.query.search) {
    query.$or = [
      { firstName: { $regex: req.query.search, $options: "i" } },
      { lastName: { $regex: req.query.search, $options: "i" } },
      { email: { $regex: req.query.search, $options: "i" } },
    ];
  }

  const users = await User.find(query)
    .select("-password")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await User.countDocuments(query);

  res.status(200).json({
    success: true,
    data: {
      users,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
      },
    },
  });
});

// GET /api/users/:id - Get single user
export const getUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select("-password");

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "Utilisateur non trouvé",
    });
  }

  res.status(200).json({
    success: true,
    data: { user },
  });
});

// GET /api/users/doctors - Get all doctors
export const getDoctors = asyncHandler(async (req, res) => {
  const doctors = await User.find({ role: "Médecin", isActive: true })
    .select("-password")
    .sort({ lastName: 1 });

  res.status(200).json({
    success: true,
    data: { doctors },
  });
});

// PUT /api/users/:id - Update user (Admin only)
export const updateUser = asyncHandler(async (req, res) => {
  let user = await User.findById(req.params.id);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "Utilisateur non trouvé",
    });
  }

  const { password, ...updateData } = req.body;

  user = await User.findByIdAndUpdate(req.params.id, updateData, {
    new: true,
    runValidators: true,
  }).select("-password");

  res.status(200).json({
    success: true,
    message: "Utilisateur mis à jour avec succès",
    data: { user },
  });
});

// DELETE /api/users/:id - Soft delete user (Admin only)
export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "Utilisateur non trouvé",
    });
  }

  if (user._id.toString() === req.user._id.toString()) {
    return res.status(400).json({
      success: false,
      message: "Vous ne pouvez pas supprimer votre propre compte",
    });
  }

  user.isActive = false;
  await user.save();

  res.status(200).json({
    success: true,
    message: "Utilisateur supprimé avec succès",
  });
});

// PUT /api/users/:id/toggle-status - Toggle user active status (Admin only)
export const toggleUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "Utilisateur non trouvé",
    });
  }

  if (user._id.toString() === req.user._id.toString()) {
    return res.status(400).json({
      success: false,
      message: "Vous ne pouvez pas modifier votre propre statut",
    });
  }

  user.isActive = !user.isActive;
  await user.save();

  res.status(200).json({
    success: true,
    message: `Utilisateur ${
      user.isActive ? "activé" : "désactivé"
    } avec succès`,
    data: { user },
  });
});
