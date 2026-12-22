import mongoose from 'mongoose';
import { pick } from '../utils/pick.js';

// CRUD handlers for a model whose documents belong to one user (a userId field).
// Every query is filtered by req.userId from the verified token, so users can
// only ever see or change their own documents. Requests for someone else's
// document get the same 404 as a document that doesn't exist.
const makeOwnedCrud = (Model, fields) => {
  const notFound = (res) => res.status(404).json({ error: `${Model.modelName} not found` });
  const serverError = (res, err) => {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  };

  return {
    list: async (req, res) => {
      try {
        res.status(200).json(await Model.find({ userId: req.userId }));
      } catch (err) {
        serverError(res, err);
      }
    },

    create: async (req, res) => {
      try {
        const doc = await Model.create({ ...pick(req.body, fields), userId: req.userId });
        res.status(201).json(doc);
      } catch (err) {
        if (err instanceof mongoose.Error.ValidationError) {
          return res.status(400).json({ error: err.message });
        }
        serverError(res, err);
      }
    },

    update: async (req, res) => {
      if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
      try {
        const doc = await Model.findOneAndUpdate(
          { _id: req.params.id, userId: req.userId },
          { $set: pick(req.body, fields) },
          { new: true, runValidators: true },
        );
        doc ? res.status(200).json(doc) : notFound(res);
      } catch (err) {
        if (err instanceof mongoose.Error.ValidationError) {
          return res.status(400).json({ error: err.message });
        }
        serverError(res, err);
      }
    },

    toggle: async (req, res) => {
      if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
      if (typeof req.body?.completed !== 'boolean') {
        return res.status(400).json({ error: '"completed" must be true or false' });
      }
      try {
        const doc = await Model.findOneAndUpdate(
          { _id: req.params.id, userId: req.userId },
          { $set: { completed: req.body.completed } },
          { new: true },
        );
        doc ? res.status(200).json(doc) : notFound(res);
      } catch (err) {
        serverError(res, err);
      }
    },

    remove: async (req, res) => {
      if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
      try {
        const doc = await Model.findOneAndDelete({ _id: req.params.id, userId: req.userId });
        doc ? res.status(204).end() : notFound(res);
      } catch (err) {
        serverError(res, err);
      }
    },
  };
};

export default makeOwnedCrud;
