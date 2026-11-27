const mongoose = require('mongoose');

const salonSettingsSchema = new mongoose.Schema(
  {
    salonName: {
      type: String,
      required: true,
      default: 'Lumina Luxe Salon & Studio',
    },
    address: {
      type: String,
      default: '42 Linking Road, Bandra West, Mumbai 400050',
    },
    phone: {
      type: String,
      default: '+91 98200 12345',
    },
    currencySymbol: {
      type: String,
      default: '₹',
    },
    defaultTaxPercent: {
      type: Number,
      default: 18,
      min: 0,
      max: 100,
    },
    staticQrImage: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SalonSettings', salonSettingsSchema);
