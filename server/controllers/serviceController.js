const Service = require('../models/Service');

// GET /api/services
exports.getServices = async (req, res) => {
  try {
    const { activeOnly, category, search } = req.query;
    const filter = {};
    if (activeOnly === 'true') filter.isActive = true;
    if (category && category !== 'All') filter.category = category;
    if (search) {
      filter.name = { $regex: search.trim(), $options: 'i' };
    }

    const services = await Service.find(filter).sort({ category: 1, name: 1 });
    res.json(services);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch services', error: error.message });
  }
};

// POST /api/services
exports.createService = async (req, res) => {
  try {
    const { name, category, price, durationMinutes, commissionPercent, isActive } = req.body;
    if (!name || !category || price === undefined || durationMinutes === undefined || commissionPercent === undefined) {
      return res.status(400).json({ message: 'All service fields are required' });
    }

    const service = await Service.create({
      name: name.trim(),
      category: category.trim(),
      price: Number(price),
      durationMinutes: Number(durationMinutes),
      commissionPercent: Number(commissionPercent),
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });

    res.status(201).json(service);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create service', error: error.message });
  }
};

// PUT /api/services/:id
exports.updateService = async (req, res) => {
  try {
    const { name, category, price, durationMinutes, commissionPercent, isActive } = req.body;
    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    if (name !== undefined) service.name = name.trim();
    if (category !== undefined) service.category = category.trim();
    if (price !== undefined) service.price = Number(price);
    if (durationMinutes !== undefined) service.durationMinutes = Number(durationMinutes);
    if (commissionPercent !== undefined) service.commissionPercent = Number(commissionPercent);
    if (isActive !== undefined) service.isActive = Boolean(isActive);

    await service.save();
    res.json(service);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update service', error: error.message });
  }
};

// PATCH /api/services/:id/toggle
exports.toggleService = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }
    service.isActive = !service.isActive;
    await service.save();
    res.json(service);
  } catch (error) {
    res.status(500).json({ message: 'Failed to toggle service status', error: error.message });
  }
};
