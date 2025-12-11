import mongoose from 'mongoose';
const fileSchema = new mongoose.Schema({
  filename: String,
  path: String,
  size: Number,
  privacy: { type: String, enum:['public','private'], default: 'public' },
  uploaded_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  uploaded_at: { type: Date, default: Date.now },
  share_token: { type: String, default: null },
  share_expires_at: { type: Date, default: null },
  share_disabled: { type: Boolean, default: false },
  share_one_time: { type: Boolean, default: false },
  download_count: { type: Number, default: 0 }
});
export default mongoose.model('File', fileSchema);
