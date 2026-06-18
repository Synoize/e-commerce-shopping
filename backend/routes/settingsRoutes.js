import express from 'express';
import Settings from '../models/Settings.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Get the current global theme
router.get('/theme', async (req, res) => {
  try {
    let themeSetting = await Settings.findOne({ key: 'colorTheme' });
    if (!themeSetting) {
      // Create default setting if it doesn't exist
      themeSetting = await Settings.create({ key: 'colorTheme', value: 'indigo' });
    }
    res.json({ theme: themeSetting.value });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving theme' });
  }
});

// Update the global theme (admin only)
router.put('/theme', protect, admin, async (req, res) => {
  const { theme } = req.body;
  if (!theme) {
    return res.status(400).json({ message: 'Theme value is required' });
  }
  
  try {
    let themeSetting = await Settings.findOne({ key: 'colorTheme' });
    if (!themeSetting) {
      themeSetting = new Settings({ key: 'colorTheme', value: theme });
    } else {
      themeSetting.value = theme;
    }
    await themeSetting.save();
    res.json({ message: 'Theme updated successfully', theme: themeSetting.value });
  } catch (error) {
    res.status(500).json({ message: 'Error updating theme' });
  }
});

export default router;
