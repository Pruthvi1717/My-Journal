const mongoose = require('mongoose');

const entrySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  title: { type: String, required: true, trim: true, maxlength: 200 },
  body:  { type: String, required: true, trim: true },
  mood:  {
    type: String,
    enum: ['Happy','Calm','Sad','Frustrated','Excited','Tired','Neutral','Anxious','Grateful','Proud'],
    default: 'Neutral'
  },
  moodEmoji:  { type: String, default: '📝' },
  tag:        { type: String, trim: true, lowercase: true, default: 'personal', maxlength: 50 },
  words:      { type: Number, default: 0 },
  isFavorite: { type: Boolean, default: false },

  // Images stored in Cloudinary
  images: [{
    url:      { type: String, required: true },
    publicId: { type: String },
    caption:  { type: String, default: '' },
    width:    Number,
    height:   Number
  }],

  // AI analysis block
  aiAnalysis: {
    sentiment:      String,
    sentimentScore: Number,
    emotions:       [{ label: String, score: Number }],
    themes:         [String],
    keyInsights:    [String],
    suggestion:     String,
    affirmation:    String,
    energyLevel:    String,
    analyzedAt:     Date
  },

  weekSummary: { type: String, default: null }

}, { timestamps: true });

entrySchema.pre('save', function(next) {
  if (this.isModified('body')) {
    this.words = this.body.trim() ? this.body.trim().split(/\s+/).length : 0;
  }
  next();
});

entrySchema.index({ title: 'text', body: 'text', tag: 'text' });
entrySchema.index({ createdAt: -1 });
entrySchema.index({ mood: 1 });

module.exports = mongoose.model('Entry', entrySchema);
