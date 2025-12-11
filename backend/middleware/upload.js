import multer from 'multer';
import path from 'path';
const storage = multer.diskStorage({
  destination: function(req,file,cb){
    cb(null, 'uploads/');
  },
  filename: function(req,file,cb){
    const unique = Date.now() + '-' + file.originalname.replace(/\s+/g,'_');
    cb(null, unique);
  }
});
function fileFilter(req,file,cb){
  const allowed = ['application/pdf','video/mp4'];
  if(allowed.includes(file.mimetype)) cb(null,true);
  else cb(new Error('Unsupported file type'), false);
}
const upload = multer({ storage, limits: { fileSize: 20*1024*1024 }, fileFilter });
export default upload;
