import mongoose from 'mongoose';
const downloadLogSchema = new mongoose.Schema({
  file: { type: mongoose.Schema.Types.ObjectId, ref: 'File' },
  ip: String,
  user_agent: String,
  timestamp: { type: Date, default: Date.now }
});
export default mongoose.model('DownloadLog', downloadLogSchema);
