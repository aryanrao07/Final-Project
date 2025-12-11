import jwt from 'jsonwebtoken';
export default function(req,res,next){
  const header = req.headers['authorization'] || req.headers['Authorization'];
  if(!header) return res.status(401).json({ message: 'No token provided' });
  const token = header.startsWith('Bearer ') ? header.split(' ')[1] : header;
  try{
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: decoded.id };
    next();
  }catch(err){
    res.status(401).json({ message: 'Invalid token' });
  }
}
