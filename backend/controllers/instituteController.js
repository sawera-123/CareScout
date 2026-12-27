const Institute = require('../models/Institute');

exports.getInstitutes = async (req, res) => {
  try {
    const { q, city, area, type, maxFee, minFee, facility, ageGroup, verifiedOnly, sort } = req.query;
    const filter = {};
    if (city) filter.city = new RegExp(city, 'i');
    if (area) filter.area = new RegExp(area, 'i');
    if (type) filter.instituteType = type;
    if (maxFee) filter.minFee = { ...(filter.minFee || {}), $lte: Number(maxFee) };
    if (minFee) filter.maxFee = { $gte: Number(minFee) };
    if (verifiedOnly === 'true') filter.verificationStatus = 'Approved';

    let sortObj = { averageRating: -1, createdAt: -1 };
    if (sort === 'fee_low') sortObj = { minFee: 1 };
    else if (sort === 'fee_high') sortObj = { minFee: -1 };

    let institutes = await Institute.find(filter).sort(sortObj);
    if (q) {
      const regex = new RegExp(q, 'i');
      institutes = institutes.filter(
        (i) =>
          regex.test(i.instituteName) ||
          regex.test(i.area) ||
          regex.test(i.description) ||
          i.facilities.some((f) => regex.test(f))
      );
    }
    if (facility) {
      const reqFacilities = facility.split(',').map((f) => f.trim().toLowerCase()).filter(Boolean);
      institutes = institutes.filter((i) =>
        reqFacilities.every((rf) => i.facilities.some((f) => f.toLowerCase().includes(rf)))
      );
    }
    if (ageGroup) {
      const agRegex = new RegExp(ageGroup, 'i');
      institutes = institutes.filter((i) => i.ageGroups.some((a) => agRegex.test(a)));
    }
    res.json({ institutes });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getMyInstituteProfile = async (req, res) => {
  try {
    let institute = await Institute.findOne({ user: req.user._id });
    if (!institute) {
      institute = await Institute.create({
        user: req.user._id, instituteName: req.user.fullName, city: req.user.city,
        area: req.user.area, address: req.user.address, phone: req.user.phone, email: req.user.email,
      });
    }
    res.json({ institute });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateMyInstitute = async (req, res) => {
  try {
    const institute = await Institute.findOneAndUpdate(
      { user: req.user._id }, { $set: req.body }, { new: true, upsert: true }
    );
    res.json({ message: 'Institute profile updated', institute });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
