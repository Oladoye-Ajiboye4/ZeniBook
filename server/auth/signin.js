const jwt = require('jsonwebtoken');
const userModel = require('../models/user.model')


const handleSignin = async (req, res) => {
  try {
    const { username, email, provider = 'google' } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    const user = await userModel.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const token = jwt.sign(
      {
        email,
        username: username || user.username,
        provider
      },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.status(200).json({
      message: 'Success',
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        provider,
        token
      }
    });
  } catch (error) {
    console.error('Google signin failed:', error);
    return res.status(500).json({ message: 'Server error. Try again later' });
  }
};

module.exports = handleSignin;