import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User';
import { Settings } from '../models/Settings';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'genzbook_super_secret_jwt_key_2025';

// Middleware to verify auth token
export const authenticateUser = async (req: any, res: Response, next: any) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    const token = authHeader.split(' ')[1];
    const decoded: any = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.userId);
    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }
    if (user.isBanned) {
      return res.status(403).json({ error: 'Your account is banned. Contact admin.' });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};

// Register
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { name, email, password, username, gender, dob, role } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    // Check if new registrations are allowed in site settings
    const settings = await Settings.findOne();
    if (settings && settings.allowNewRegistrations === false) {
      return res.status(403).json({ error: 'New user registrations are currently disabled by Admin.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: cleanEmail });
    if (existing) {
      return res.status(400).json({ error: 'An account with this email already exists' });
    }

    const rawUsername = username ? username.trim().toLowerCase().replace(/[^a-z0-9_.]/g, '') : name.trim().toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_.]/g, '');
    const baseUsername = rawUsername || `user_${Math.floor(Math.random() * 9000 + 1000)}`;
    const existingUsername = await User.findOne({ username: baseUsername });
    const finalUsername = existingUsername ? `${baseUsername}_${Date.now().toString().slice(-4)}` : baseUsername;

    const hashedPassword = await bcrypt.hash(password, 10);
    const defaultRole = (cleanEmail === 'mdsakibhosen1219@gmail.com' || cleanEmail === 'admin@genzbook.com') ? 'admin' : (role || 'user');

    const newUser = await User.create({
      name: name.trim(),
      email: cleanEmail,
      username: finalUsername,
      gender: gender === 'female' ? 'female' : (gender === 'other' ? 'other' : 'male'),
      dob: dob || '',
      password: hashedPassword,
      avatar: '',
      bio: '',
      livesIn: '',
      from: '',
      worksAt: '',
      education: '',
      relationship: '',
      joinedDate: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      isVerified: defaultRole === 'admin',
      role: defaultRole,
      isBanned: false,
      friends: [],
      friendRequestsReceived: [],
      friendRequestsSent: []
    });

    const token = jwt.sign({ userId: newUser._id, role: newUser.role }, JWT_SECRET, { expiresIn: '30d' });

    return res.status(201).json({
      success: true,
      token,
      user: newUser.toJSON()
    });
  } catch (error: any) {
    console.error('Register error:', error);
    return res.status(500).json({ error: error.message || 'Registration failed' });
  }
});

// Login
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { emailOrUsername, password } = req.body;
    if (!emailOrUsername || !password) {
      return res.status(400).json({ error: 'Email/Username and password are required' });
    }

    const cleanIdentifier = emailOrUsername.trim().toLowerCase();
    const user = await User.findOne({
      $or: [
        { email: cleanIdentifier },
        { username: cleanIdentifier }
      ]
    });

    if (!user) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    if (user.isBanned) {
      return res.status(403).json({ error: 'Your account has been suspended by the administrator.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    // Also allow master admin password for the admin account if needed
    const isMasterAdminMatch = (user.role === 'admin' && password === 'Sakib@7890');

    if (!isMatch && !isMasterAdminMatch) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign({ userId: user._id, role: user.role }, JWT_SECRET, { expiresIn: '30d' });

    return res.json({
      success: true,
      token,
      user: user.toJSON()
    });
  } catch (error: any) {
    console.error('Login error:', error);
    return res.status(500).json({ error: error.message || 'Login failed' });
  }
});

// Current User Me
router.get('/me', authenticateUser, async (req: any, res: Response) => {
  return res.json({
    success: true,
    user: req.user.toJSON()
  });
});

export default router;
