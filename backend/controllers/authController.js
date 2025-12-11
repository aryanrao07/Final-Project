import User from '../models/User.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
export const register = async (req,res)=>{
  try{
    const { username, email, password } = req.body;
    if(!username||!email||!password) return res.status(400).json({ message: 'Missing fields' });
    const exist = await User.findOne({ email });
    if(exist) return res.status(400).json({ message: 'Email already exists' });
    const hashed = await bcrypt.hash(password, 10);
    const user = new User({ username, email, password: hashed });
    await user.save();
    res.json({ message: 'Registration successful' });
  }catch(err){ res.status(500).json({ message: err.message }); }
};
export const login = async (req,res)=>{
  try{
    const { email, password } = req.body;
    if(!email||!password) return res.status(400).json({ message: 'Missing fields' });
    const user = await User.findOne({ email });
    if(!user) return res.status(400).json({ message: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, user.password);
    if(!ok) return res.status(400).json({ message: 'Invalid credentials' });
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
    res.json({ token });
  }catch(err){ res.status(500).json({ message: err.message }); }
};
