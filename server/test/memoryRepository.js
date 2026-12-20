// Test fixture only: never imported by the production server.
import mongoose from 'mongoose';

export function memoryRepository(initial = []) {
  const data = new Map(initial.map(item => [item._id, { ...item }]));
  return {
    list: async () => [...data.values()].reverse(),
    find: async id => data.get(id) || null,
    create: async input => {
      const record = { ...input, _id: new mongoose.Types.ObjectId().toString(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
      data.set(record._id, record);
      return record;
    },
    update: async (id, input) => {
      if (!data.has(id)) return null;
      const record = { ...data.get(id), ...input, updatedAt: new Date().toISOString() };
      data.set(id, record);
      return record;
    },
    remove: async id => {
      const record = data.get(id) || null;
      data.delete(id);
      return record;
    },
  };
}
