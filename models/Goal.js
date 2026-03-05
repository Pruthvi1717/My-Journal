const mongoose = require('mongoose');

const goalSchema = new mongoose.Schema({
  text: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  type: {
    type: String,
    enum: ['daily', 'life'],
    default: 'daily'
  },
  done: {
    type: Boolean,
    default: false
  },
  progress: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  // For daily goals, reset every day
  lastCompletedDate: {
    type: Date,
    default: null
  },
  streak: {
    type: Number,
    default: 0
  }
}, { timestamps: true });

module.exports = mongoose.model('Goal', goalSchema);
