import crypto from 'crypto';
import File from '../models/File.js';
import DownloadLog from '../models/DownloadLog.js';
import fs from 'fs';
// helper
function computeExpiry(expiryKey){
  if(!expiryKey|| expiryKey==='never') return null;
  const now = new Date();
  if(expiryKey==='1h') now.setHours(now.getHours()+1);
  if(expiryKey==='24h' || expiryKey==='1d') now.setDate(now.getDate()+1);
  if(expiryKey==='7d') now.setDate(now.getDate()+7);
  return now;
}

export const uploadFile = async (req,res)=>{
  try{
    const { privacy } = req.body;
    if(!req.file) return res.status(400).json({ message: 'No file uploaded' });
    const file = new File({
      filename: req.file.filename,
      path: req.file.path,
      size: req.file.size,
      privacy: privacy === 'private' ? 'private' : 'public',
      uploaded_by: req.user.id,
      share_token: privacy === 'private' ? crypto.randomBytes(20).toString('hex') : null
    });
    await file.save();
    res.json({ message: 'File uploaded', file });
  }catch(err){ res.status(500).json({ message: err.message }); }
};

export const getPublicFiles = async (req,res)=>{
  try{
    const files = await File.find({ privacy: 'public' }).sort({ uploaded_at: -1 });
    res.json(files);
  }catch(err){ res.status(500).json({ message: err.message }); }
};

export const getMyFiles = async (req,res)=>{
  try{
    const files = await File.find({ uploaded_by: req.user.id }).sort({ uploaded_at: -1 });
    res.json(files);
  }catch(err){ res.status(500).json({ message: err.message }); }
};

export const deleteFile = async (req,res)=>{
  try{
    const file = await File.findById(req.params.id);
    if(!file) return res.status(404).json({ message: 'File not found' });
    if(file.uploaded_by.toString() !== req.user.id) return res.status(403).json({ message: 'Unauthorized' });
    if(fs.existsSync(file.path)) fs.unlinkSync(file.path);
    await DownloadLog.deleteMany({ file: file._id });
    await file.deleteOne();
    res.json({ message: 'File deleted' });
  }catch(err){ res.status(500).json({ message: err.message }); }
};

export const createOrUpdateShare = async (req,res)=>{
  try{
    const file = await File.findById(req.params.id);
    if(!file) return res.status(404).json({ message: 'File not found' });
    if(file.uploaded_by.toString()!== req.user.id) return res.status(403).json({ message: 'Unauthorized' });
    const { expiry='never', one_time=false } = req.body;
    if(file.privacy !== 'private') return res.status(400).json({ message: 'Only private files can have share links' });
    if(!file.share_token) file.share_token = crypto.randomBytes(20).toString('hex');
    file.share_expires_at = computeExpiry(expiry);
    file.share_one_time = !!one_time;
    file.share_disabled = false;
    await file.save();
    res.json({ share_url: `${process.env.APP_URL}/api/share/${file.share_token}`, share_token: file.share_token, expires_at: file.share_expires_at });
  }catch(err){ res.status(500).json({ message: err.message }); }
};

export const getShareLink = async (req,res)=>{
  try{
    const file = await File.findById(req.params.id);
    if(!file) return res.status(404).json({ message: 'File not found' });
    if(file.uploaded_by.toString()!== req.user.id) return res.status(403).json({ message: 'Unauthorized' });
    if(!file.share_token) return res.status(404).json({ message: 'No share link generated' });
    res.json({ share_url: `${process.env.APP_URL}/api/share/${file.share_token}`, share_token: file.share_token, expires_at: file.share_expires_at, disabled: file.share_disabled, one_time: file.share_one_time });
  }catch(err){ res.status(500).json({ message: err.message }); }
};

export const disableShare = async (req,res)=>{
  try{
    const file = await File.findById(req.params.id);
    if(!file) return res.status(404).json({ message: 'File not found' });
    if(file.uploaded_by.toString()!== req.user.id) return res.status(403).json({ message: 'Unauthorized' });
    file.share_disabled = true;
    await file.save();
    res.json({ message: 'Share link disabled' });
  }catch(err){ res.status(500).json({ message: err.message }); }
};

export const getAnalytics = async (req,res)=>{
  try{
    const file = await File.findById(req.params.id);
    if(!file) return res.status(404).json({ message: 'File not found' });
    if(file.uploaded_by.toString()!== req.user.id) return res.status(403).json({ message: 'Unauthorized' });
    const logs = await DownloadLog.find({ file: file._id }).sort({ timestamp: -1 }).limit(50);
    res.json({ download_count: file.download_count || 0, logs });
  }catch(err){ res.status(500).json({ message: err.message }); }
};

export const downloadSharedFile = async (req,res)=>{
  try{
    const token = req.params.token;
    const file = await File.findOne({ share_token: token });
    if(!file) return res.status(404).json({ message: 'Link invalid' });
    if(file.share_disabled) return res.status(403).json({ message: 'Link disabled' });
    if(file.share_expires_at && new Date() > new Date(file.share_expires_at)) return res.status(410).json({ message: 'Link expired' });
    if(!fs.existsSync(file.path)) return res.status(410).json({ message: 'File missing on server' });
    file.download_count = (file.download_count || 0) + 1;
    if(file.share_one_time){ file.share_disabled = true; }
    await file.save();
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    const ua = req.headers['user-agent'] || '';
    await DownloadLog.create({ file: file._id, ip, user_agent: ua });
    return res.download(file.path, file.filename);
  }catch(err){ res.status(500).json({ message: err.message }); }
};

// original download endpoint for owner or public (permission checks)
export const downloadFileById = async (req,res)=>{
  try{
    const file = await File.findById(req.params.id);
    if(!file) return res.status(404).json({ message: 'File not found' });
    // if private, only owner or valid token? here owner or shared token path
    if(file.privacy === 'private'){
      // require auth
      if(!req.user) return res.status(401).json({ message: 'Auth required' });
      if(file.uploaded_by.toString() !== req.user.id) return res.status(403).json({ message: 'Unauthorized' });
    }
    if(!fs.existsSync(file.path)) return res.status(410).json({ message: 'File missing on server' });
    return res.download(file.path, file.filename);
  }catch(err){ res.status(500).json({ message: err.message }); }
};
