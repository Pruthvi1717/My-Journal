/**
 * Seed script — populates MongoDB with demo data
 * Run: node scripts/seed.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const Entry    = require('../models/Entry');
const Goal     = require('../models/Goal');
const Memory   = require('../models/Memory');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/myjournal';

const sampleEntries = [
  {
    title: 'First day of my new journey',
    body: "Today I decided to start keeping a journal. It feels strange at first, putting words to all these thoughts swirling around in my head. But I think it'll be good for me. The morning light through my window was beautiful — amber and soft. I had coffee, sat with my thoughts, and felt something settle in me. This is the beginning.",
    mood: 'Happy', moodEmoji: '😊', tag: 'beginnings'
  },
  {
    title: 'A quiet Tuesday',
    body: "Not much happened today, but I noticed so much. The way the rain sounded against the glass. How my afternoon tea cooled too fast. A message from an old friend I hadn't heard from in months. It's funny how on the 'nothing' days, you end up noticing everything.",
    mood: 'Calm', moodEmoji: '😌', tag: 'gratitude'
  },
  {
    title: 'Feeling overwhelmed',
    body: "There's too much on my plate right now. Work has piled up, I'm not sleeping well, and I feel like I'm running on empty. I know this is temporary — it always is — but right now it doesn't feel that way. Writing this down helps a little. Reminder to self: breathe. Take it one hour at a time.",
    mood: 'Frustrated', moodEmoji: '😤', tag: 'work'
  },
  {
    title: 'Weekend adventure',
    body: "Went hiking with friends today. We took the long trail, the one nobody bothers with because it's twice as steep. Halfway up I wanted to give up. But then we broke through the treeline and the view just — stopped everything. All that effort, all that discomfort, and then: this. I want to remember this feeling when things get hard.",
    mood: 'Excited', moodEmoji: '🤩', tag: 'adventure'
  },
  {
    title: 'Reflecting on the year so far',
    body: "Hard to believe how much has changed since January. I've moved, changed jobs, lost a friendship and gained two others. I've read 9 books. I've made mistakes I'm still learning from. But mostly, I think I'm becoming more myself. Slowly, awkwardly, but genuinely. That has to count for something.",
    mood: 'Happy', moodEmoji: '😊', tag: 'reflection'
  }
];

const sampleGoals = [
  { text: 'Write in journal', type: 'daily', done: false },
  { text: 'Drink 8 glasses of water', type: 'daily', done: false },
  { text: 'Exercise 30 minutes', type: 'daily', done: false },
  { text: 'Read 24 books this year', type: 'life', progress: 38 },
  { text: 'Travel to 3 new places', type: 'life', progress: 33 },
  { text: 'Learn a new skill', type: 'life', progress: 55 }
];

// Updated to match the new Memory schema:
// { emoji, label, note, color, image: { url, publicId, caption, width, height }, tags }
const sampleMemories = [
  {
    emoji: '🌅',
    label: 'Sunrise Hike',
    note:  'Woke up at 4 AM and drove an hour just to catch this. Every second of lost sleep was worth it.',
    color: '#e8e4ce',
    image: null,
    tags:  ['nature', 'adventure']
  },
  {
    emoji: '☕',
    label: 'Morning Coffee Ritual',
    note:  'That perfect cup on a slow Sunday — no phone, no plans, just the steam rising and silence.',
    color: '#e8dcc8',
    image: null,
    tags:  ['routine', 'peace']
  },
  {
    emoji: '📚',
    label: 'My Reading Nook',
    note:  'Finally set up the corner by the window with the cushion and the lamp. This is my favourite place in the world right now.',
    color: '#d4dce8',
    image: null,
    tags:  ['books', 'home']
  },
  {
    emoji: '🌿',
    label: 'Garden Walk After Rain',
    note:  'Everything smelled incredible. Found a snail on the garden gate and just watched it for five whole minutes.',
    color: '#d4e8d0',
    image: null,
    tags:  ['nature', 'gratitude']
  },
  {
    emoji: '🎵',
    label: 'Late Night Music Session',
    note:  'Stayed up until 2 AM rediscovering old playlists. Some songs carry entire years inside them.',
    color: '#dcd8e8',
    image: null,
    tags:  ['music', 'nostalgia']
  },
  {
    emoji: '🍕',
    label: 'Pizza Friday with Friends',
    note:  'Four of us crammed around a tiny table, laughing too loud. The best kind of ordinary evening.',
    color: '#e4d4d0',
    image: null,
    tags:  ['friends', 'food']
  },
  {
    emoji: '🎂',
    label: 'Surprise Birthday Moment',
    note:  "Didn't expect anyone to remember, but they all did. Sometimes people show up exactly when you need them to.",
    color: '#e8d4e0',
    image: null,
    tags:  ['celebration', 'gratitude']
  },
  {
    emoji: '✈️',
    label: 'First Solo Trip',
    note:  'Nervous at the airport, elated by landing. Proved to myself I could do it alone — and loved every minute.',
    color: '#d8e8e4',
    image: null,
    tags:  ['travel', 'growth']
  }
];

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Promise.all([Entry.deleteMany(), Goal.deleteMany(), Memory.deleteMany()]);
    console.log('🗑  Cleared existing data');

    // Insert sample data
    const entries  = await Entry.insertMany(sampleEntries);
    const goals    = await Goal.insertMany(sampleGoals);
    const memories = await Memory.insertMany(sampleMemories);

    console.log(`✅ Seeded ${entries.length} entries`);
    console.log(`✅ Seeded ${goals.length} goals`);
    console.log(`✅ Seeded ${memories.length} memories`);
    console.log('\n🎉 Database seeded successfully! Run `npm start` to launch.');
  } catch (err) {
    console.error('❌ Seed error:', err.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seed();