const jwt = require('jsonwebtoken');
const userModel = require('../models/user.model')


const handleSignup = async (req, res) => {
  try {
    const { username, email, provider = 'google' } = req.body;

    if (!username || !email) {
      return res.status(400).json({ message: 'Username and email are required' });
    }

    const existingUser = await userModel.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: 'User already exists' });
    }

    const token = jwt.sign(
      {
        email,
        username,
        provider
      },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    const newUser = new userModel({
      username,
      email,
      password: 'N/A',
      provider,
      token
    });

    const savedUser = await newUser.save();

    return res.status(201).json({
      message: 'Success',
      user: {
        id: savedUser._id,
        username: savedUser.username,
        email: savedUser.email,
        provider: savedUser.provider,
        token
      }
    });
  } catch (error) {
    console.error('Google signup failed:', error);
    return res.status(500).json({ message: 'Server error. Try again later' });
  }
};

module.exports = handleSignup;