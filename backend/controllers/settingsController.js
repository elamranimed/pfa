import { asyncHandler } from "../middleware/errorHandler.js";
import Settings from "../models/Settings.js";

// GET /api/settings - Get cabinet settings
export const getSettings = asyncHandler(async (req, res) => {
  const settings = await Settings.getSettings();

  res.status(200).json({
    success: true,
    data: { settings },
  });
});

// PUT /api/settings - Update cabinet settings (Admin only)
export const updateSettings = asyncHandler(async (req, res) => {
  const { cabinetName, address, city, country, phone, email, website, logo } =
    req.body;

  let settings = await Settings.findOne();

  if (!settings) {
    settings = await Settings.create({
      cabinetName,
      address,
      city,
      country,
      phone,
      email,
      website,
      logo,
      updatedBy: req.user._id,
    });
  } else {
    settings.cabinetName = cabinetName || settings.cabinetName;
    settings.address = address || settings.address;
    settings.city = city || settings.city;
    settings.country = country || settings.country;
    settings.phone = phone || settings.phone;
    settings.email = email || settings.email;
    settings.website = website !== undefined ? website : settings.website;
    settings.logo = logo !== undefined ? logo : settings.logo;
    settings.updatedBy = req.user._id;

    await settings.save();
  }

  res.status(200).json({
    success: true,
    message: "Paramètres mis à jour avec succès",
    data: { settings },
  });
});
