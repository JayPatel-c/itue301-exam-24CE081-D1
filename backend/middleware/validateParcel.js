const CITY_REGEX = /^[a-zA-Z\s.-]{2,50}$/;

const validateParcel = (req, res, next) => {
  const { destinationCity, weightKg, serviceType } = req.body;

  if (typeof destinationCity !== 'string' || !CITY_REGEX.test(destinationCity.trim())) {
    return res.status(400).json({
      success: false,
      message: 'destinationCity must be 2–50 characters (letters, spaces, or hyphens)',
    });
  }

  if (typeof weightKg !== 'number' || !Number.isFinite(weightKg) || weightKg < 0.1 || weightKg > 30) {
    return res.status(400).json({
      success: false,
      message: 'weightKg must be a number between 0.1 and 30',
    });
  }

  const allowedServices = ['standard', 'express'];
  if (serviceType !== undefined && !allowedServices.includes(serviceType)) {
    return res.status(400).json({
      success: false,
      message: 'serviceType must be either standard or express',
    });
  }

  next();
};

module.exports = validateParcel;
