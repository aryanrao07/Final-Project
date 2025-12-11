import express from 'express';
import upload from '../middleware/upload.js';
import auth from '../middleware/auth.js';
import {
  uploadFile,
  getPublicFiles,
  getMyFiles,
  deleteFile,
  createOrUpdateShare,
  getShareLink,
  disableShare,
  downloadSharedFile,
  getAnalytics,
  downloadFileById
} from '../controllers/fileController.js';
const router = express.Router();
router.post('/upload', auth, upload.single('file'), uploadFile);
router.get('/public-files', getPublicFiles);
router.get('/my-files', auth, getMyFiles);
router.delete('/files/:id', auth, deleteFile);
// share endpoints
router.post('/files/:id/share', auth, createOrUpdateShare);
router.get('/files/:id/share', auth, getShareLink);
router.post('/files/:id/share/disable', auth, disableShare);
router.get('/files/:id/analytics', auth, getAnalytics);
// public share download by token
router.get('/share/:token', downloadSharedFile);
// direct download (with auth if private)
router.get('/files/:id/download', auth, downloadFileById);
export default router;
