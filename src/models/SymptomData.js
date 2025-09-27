import mongoose from 'mongoose';

const SymptomDataSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  symptoms: [{
    name: {
      type: String,
      required: true,
    },
    severity: {
      type: Number,
      min: 1,
      max: 10,
      required: true,
    },
    duration: {
      type: String,
      enum: ['less than 1 day', '1-3 days', '3-7 days', '1-2 weeks', 'more than 2 weeks'],
      required: true,
    },
  }],
  overallSeverity: {
    type: Number,
    min: 1,
    max: 10,
    required: true,
  },
  analysis: {
    possibleConditions: [{
      name: String,
      probability: Number,
      description: String,
    }],
    recommendations: [String],
    urgencyLevel: {
      type: String,
      enum: ['low', 'medium', 'high', 'emergency'],
      required: true,
    },
    aiInsight: String,
  },
  status: {
    type: String,
    enum: ['pending', 'analyzed', 'resolved'],
    default: 'pending',
  },
  notes: {
    type: String,
    maxlength: [500, 'Notes cannot be more than 500 characters'],
  },
  followUpDate: {
    type: Date,
  },
}, {
  timestamps: true,
});

// Index for faster queries
SymptomDataSchema.index({ userId: 1, createdAt: -1 });
SymptomDataSchema.index({ status: 1 });

export default mongoose.models.SymptomData || mongoose.model('SymptomData', SymptomDataSchema);