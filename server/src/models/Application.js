import mongoose from 'mongoose';

/** The only statuses the app accepts. Anything else is a 400. */
export const STATUSES = ['wishlist', 'applied', 'interview', 'offer', 'rejected'];
export const WORK_MODES = ['remote', 'hybrid', 'onsite'];
export const SOURCES = ['linkedin', 'wellfound', 'referral', 'company-site', 'other'];

const httpUrl = {
  validator(value) {
    if (!value) return true; // optional field
    try {
      const parsed = new URL(value);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
      return false;
    }
  },
  message: 'Job link must be a full http:// or https:// URL',
};

const applicationSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: [true, 'Company is required'],
      trim: true,
      maxlength: [80, 'Company must be 80 characters or fewer'],
    },
    role: {
      type: String,
      required: [true, 'Role is required'],
      trim: true,
      maxlength: [120, 'Role must be 120 characters or fewer'],
    },
    status: {
      type: String,
      enum: { values: STATUSES, message: `Status must be one of: ${STATUSES.join(', ')}` },
      default: 'applied',
      index: true,
    },
    workMode: {
      type: String,
      enum: { values: WORK_MODES, message: `Work mode must be one of: ${WORK_MODES.join(', ')}` },
      default: 'remote',
    },
    source: {
      type: String,
      enum: { values: SOURCES, message: `Source must be one of: ${SOURCES.join(', ')}` },
      default: 'other',
    },
    location: { type: String, trim: true, maxlength: [80, 'Location must be 80 characters or fewer'], default: '' },
    salary: { type: String, trim: true, maxlength: [40, 'Salary must be 40 characters or fewer'], default: '' },
    appliedOn: { type: Date, default: Date.now },
    jobUrl: { type: String, trim: true, default: '', validate: httpUrl },
    contactName: { type: String, trim: true, maxlength: [80, 'Contact name must be 80 characters or fewer'], default: '' },
    contactEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
      validate: {
        validator: (value) => !value || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value),
        message: 'Contact email is not a valid email address',
      },
    },
    nextStep: { type: String, trim: true, maxlength: [140, 'Next step must be 140 characters or fewer'], default: '' },
    nextStepOn: { type: Date, default: null },
    notes: { type: String, trim: true, maxlength: [1000, 'Notes must be 1000 characters or fewer'], default: '' },
  },
  {
    timestamps: true,
    toJSON: {
      versionKey: false,
      transform(_doc, ret) {
        ret.id = String(ret._id);
        delete ret._id;
        return ret;
      },
    },
  }
);

// Speeds up the two reads the UI makes most often: filtered lists and sorted lists.
applicationSchema.index({ status: 1, appliedOn: -1 });

export const Application = mongoose.model('Application', applicationSchema);
