import mongoose from 'mongoose';
import { Application, STATUSES } from '../models/Application.js';

const SORTS = {
  newest: { appliedOn: -1, createdAt: -1 },
  oldest: { appliedOn: 1, createdAt: 1 },
  company: { company: 1 },
  updated: { updatedAt: -1 },
};

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Turn the query string into a Mongo filter. */
function buildFilter({ status, q }) {
  const filter = {};
  if (status && status !== 'all') {
    if (!STATUSES.includes(status)) {
      const error = new Error(`Unknown status filter: ${status}`);
      error.status = 400;
      throw error;
    }
    filter.status = status;
  }
  if (q && q.trim()) {
    const rx = new RegExp(escapeRegex(q.trim()), 'i');
    filter.$or = [{ company: rx }, { role: rx }, { location: rx }, { notes: rx }];
  }
  return filter;
}

async function findOr404(id) {
  if (!mongoose.isValidObjectId(id)) {
    const error = new Error(`Invalid application id: ${id}`);
    error.status = 400;
    throw error;
  }
  const doc = await Application.findById(id);
  if (!doc) {
    const error = new Error('Application not found');
    error.status = 404;
    throw error;
  }
  return doc;
}

export async function listApplications(req, res) {
  const { status, q, sort } = req.query;
  const limit = Math.min(Number(req.query.limit) || 100, 200);

  const applications = await Application.find(buildFilter({ status, q }))
    .sort(SORTS[sort] || SORTS.newest)
    .limit(limit);

  res.json({ count: applications.length, applications });
}

export async function getApplication(req, res) {
  const application = await findOr404(req.params.id);
  res.json({ application });
}

export async function createApplication(req, res) {
  const application = await Application.create(req.body);
  res.status(201).json({ application });
}

export async function updateApplication(req, res) {
  const application = await findOr404(req.params.id);
  // Only fields the client sent are touched; everything else keeps its value.
  Object.assign(application, req.body);
  await application.save();
  res.json({ application });
}

export async function deleteApplication(req, res) {
  const application = await findOr404(req.params.id);
  await application.deleteOne();
  res.status(204).send();
}

export async function getStats(_req, res) {
  const grouped = await Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);

  const byStatus = Object.fromEntries(STATUSES.map((status) => [status, 0]));
  for (const row of grouped) {
    if (row._id in byStatus) byStatus[row._id] = row.count;
  }

  const total = Object.values(byStatus).reduce((sum, n) => sum + n, 0);
  const responded = byStatus.interview + byStatus.offer + byStatus.rejected;
  const active = byStatus.wishlist + byStatus.applied + byStatus.interview;

  const weekAhead = new Date();
  weekAhead.setDate(weekAhead.getDate() + 7);

  const dueNextSteps = await Application.find({
    nextStepOn: { $ne: null, $lte: weekAhead },
    status: { $nin: ['rejected', 'offer'] },
  })
    .sort({ nextStepOn: 1 })
    .limit(5)
    .select('company role nextStep nextStepOn status');

  res.json({
    total,
    active,
    byStatus,
    responded,
    // Percentage of applications that produced any reply at all.
    responseRate: total === 0 ? 0 : Math.round((responded / total) * 100),
    dueNextSteps,
  });
}
