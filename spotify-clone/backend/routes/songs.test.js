const request = require('supertest');
const express = require('express');
const songRoutes = require('./songs');
const Song = require('../models/Song');

// Mock Mongoose model queries
jest.mock('../models/Song');

const app = express();
app.use(express.json());
app.use('/api/songs', songRoutes);

describe('Songs API routes', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('GET /api/songs should return all songs', async () => {
    const mockSongs = [
      { _id: '1', title: 'Song 1', artist: 'Artist 1', duration: 180, filePath: 'uploads/1.mp3' },
      { _id: '2', title: 'Song 2', artist: 'Artist 2', duration: 200, filePath: 'uploads/2.mp3' },
    ];
    Song.find.mockResolvedValue(mockSongs);

    const res = await request(app).get('/api/songs');
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual(mockSongs);
    expect(Song.find).toHaveBeenCalledTimes(1);
  });
});
