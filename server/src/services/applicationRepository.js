import Application from '../models/Application.js';

// Production storage uses MongoDB through Mongoose. The API depends on this small
// repository interface, allowing isolated API tests without a database process.
export const applicationRepository = {
  list: () => Application.find().sort({ createdAt: -1 }).lean(),
  find: id => Application.findById(id).lean(),
  create: data => Application.create(data),
  update: (id, data) => Application.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true }),
  remove: id => Application.findByIdAndDelete(id),
};
