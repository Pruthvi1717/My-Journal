const mongoose = require('mongoose');

const imageSchema = new mongoose.Schema({
  url:      { type: String, required: true },
  publicId: { type: String, default: '' },
  caption:  { type: String, default: '', maxlength: 300 },
  width:    { type: Number },
  height:   { type: Number }
}, { _id: false });

const memorySchema = new mongoose.Schema({
  emoji:  { type: String, default: '📌' },
  label:  { type: String, required: true, trim: true, maxlength: 100 },
  note:   { type: String, trim: true, maxlength: 1000, default: '' },
  color:  { type: String, default: '#e8dcc8' },
  image:  { type: imageSchema, default: null },
  tags:   [{ type: String, trim: true, maxlength: 30 }]
}, { timestamps: true });

module.exports = mongoose.model('Memory', memorySchema);