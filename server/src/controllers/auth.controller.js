import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Task from '../models/Task.js';
import { buildDemoTasks } from '../utils/demoData.js';
import { HttpError } from '../middleware/error.js';

const DEMO_EMAIL = 'demo@taskflow.app';

function signToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });
}

/**
 * POST /api/auth/register
 */
export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      throw new HttpError(409, 'Email already registered');
    }

    const user = await User.create({ name, email, password });
    const token = signToken(user._id);

    res.status(201).json({ token, user });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/auth/login
 */
export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      throw new HttpError(401, 'Invalid email or password');
    }

    const token = signToken(user._id);
    res.json({ token, user });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/auth/demo
 */
export async function demoLogin(_req, res, next) {
  try {
    let user = await User.findOne({ email: DEMO_EMAIL });
    if (!user) {
      user = await User.create({
        name: 'Demo User',
        email: DEMO_EMAIL,
        password: 'DemoUser!2026',
      });
    }

    await Task.deleteMany({ owner: user._id });
    await Task.insertMany(buildDemoTasks(user._id));

    const token = signToken(user._id);
    res.json({ token, user });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/auth/me
 */
export function getMe(req, res) {
  res.json({ user: req.user });
}

/**
 * PUT /api/auth/me
 */
export async function updateMe(req, res, next) {
  try {
    const { name, password } = req.body;

    if (password !== undefined && req.user.email === DEMO_EMAIL) {
      throw new HttpError(403, 'Demo user cannot change its password');
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      throw new HttpError(404, 'User not found');
    }

    if (name !== undefined) {
      user.name = name;
    }
    if (password !== undefined) {
      user.password = password;
    }

    await user.save();
    res.json({ user });
  } catch (err) {
    next(err);
  }
}
