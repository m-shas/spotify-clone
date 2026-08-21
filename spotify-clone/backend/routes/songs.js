const express = require('express');
const multer = require('multer');
const path = require('path');
const Song = require('../models/Song');
const ffmpeg = require('fluent-ffmpeg');
const ffmpegStatic = require('ffmpeg-static');

const router = express.Router();

// Configure multer storage to preserve file extensions
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/')
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

// Get all songs
router.get('/', async (req, res) => {
  try {
    const songs = await Song.find();
    res.json(songs);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch songs' });
  }
});

// Upload a song
router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    const { title, artist } = req.body;
    if (!req.file) {
      return res.status(400).json({ error: 'Please upload a file' });
    }
    const filePath = req.file.path.replace(/\\/g, '/'); // Normalize path for all OSes

    // Estimate duration or set a default
    let duration = 180; // fallback default 3 minutes
    
    // Save song details to MongoDB
    const newSong = new Song({ title, artist, duration, filePath });
    await newSong.save();

    res.status(201).json({ message: 'Song uploaded successfully', song: newSong });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to upload song' });
  }
});

// Cut a song
router.post('/cut', async (req, res) => {
  const { songId, startTime, endTime } = req.body;

  try {
    const song = await Song.findById(songId);
    if (!song) return res.status(404).json({ error: 'Song not found' });

    const ext = path.extname(song.filePath) || '.mp3';
    const filename = `edited-${Date.now()}${ext}`;
    const outputPath = `uploads/${filename}`;
    
    ffmpeg(song.filePath)
      .setFfmpegPath(ffmpegStatic)
      .inputOption(`-ss ${startTime}`)
      .outputOption(`-to ${endTime}`)
      .output(outputPath)
      .on('end', async () => {
        // Save the new cut song details as well!
        const cutSong = new Song({
          title: `${song.title} (Cut)`,
          artist: song.artist,
          duration: parseFloat(endTime) - parseFloat(startTime),
          filePath: outputPath
        });
        await cutSong.save();
        res.json({ message: 'Song cut successfully', song: cutSong });
      })
      .on('error', (err) => {
        console.error(err);
        res.status(500).json({ error: 'Failed to cut song' });
      })
      .run();
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;