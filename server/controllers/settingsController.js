const SalonSettings = require('../models/SalonSettings');
const { generateDummyQrDataUrl } = require('../utils/qrGenerator');

// GET /api/settings
exports.getSettings = async (req, res) => {
  try {
    let settings = await SalonSettings.findOne();
    if (!settings) {
      settings = await SalonSettings.create({
        salonName: 'Lumina Luxe Salon & Studio',
        address: '42 Linking Road, Bandra West, Mumbai 400050',
        phone: '+91 98200 12345',
        currencySymbol: '₹',
        defaultTaxPercent: 18,
        staticQrImage: generateDummyQrDataUrl(),
      });
    }
    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch salon settings', error: error.message });
  }
};

// PUT /api/settings (Admin)
exports.updateSettings = async (req, res) => {
  try {
    const { salonName, address, phone, currencySymbol, defaultTaxPercent, staticQrImage } = req.body;
    let settings = await SalonSettings.findOne();
    if (!settings) {
      settings = new SalonSettings();
    }

    if (salonName !== undefined) settings.salonName = salonName.trim();
    if (address !== undefined) settings.address = address.trim();
    if (phone !== undefined) settings.phone = phone.trim();
    if (currencySymbol !== undefined) settings.currencySymbol = currencySymbol.trim() || '₹';
    if (defaultTaxPercent !== undefined) settings.defaultTaxPercent = Math.max(0, Number(defaultTaxPercent) || 0);
    if (staticQrImage !== undefined) settings.staticQrImage = staticQrImage;

    await settings.save();
    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update salon settings', error: error.message });
  }
};
