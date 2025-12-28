# Wordle Solver & Practice Tool

A feature-rich Wordle game with multiple modes including a solver, practice mode, and challenge mode. Built with vanilla HTML, CSS, and JavaScript.

## Features

### Three Game Modes

#### Solver Mode

- Enter your Wordle guesses and get AI-powered word suggestions
- Click tiles to cycle through colors (gray → yellow → green)
- Get real-time suggestions based on your colored tiles
- Perfect for helping you win your daily Wordle!

#### Practice Mode

- Play unlimited Wordle games
- Two difficulty levels:
  - **Easy**: Common words with more vowels
  - **Hard**: Uncommon words with rare letters and complex patterns
- Great for improving your Wordle skills

#### Challenge Mode

- Speed-run style gameplay
- Start with 3 pre-filled clues that are similar to the target word
- Solve from row 4 onwards
- Continue through multiple rounds
- Test how many you can solve in a row!

## Features

- **Responsive Design**: Works on desktop, tablet, and mobile
- **Smart Keyboard Detection**: Automatically hides on-screen keyboard when physical keyboard is detected
- **Smooth Animations**
- **Touch-Friendly**: Optimized on-screen keyboard for mobile devices
- **Dark Theme**: Easy on the eyes with Wordle-inspired color scheme

## 📁 Project Structure

```
wordle-game/
├── index.html          # Main HTML structure
├── style.css           # All styling and animations
├── script.js           # Game logic and functionality
├── words.json          # Word list
└── README.md           # This file
```

## 🚀 Getting Started

### Prerequisites

- A modern web browser (Chrome, Firefox, Safari, Edge)
- Python 3 (for running local server)

### Installation

1. **Clone or download the project**

```bash
   git clone https://github.com/novodude/wordle-games
   cd wordle-game
```

2. **Run a local server**

```bash
   python3 -m http.server 8000
```

3. **Open in browser**
   - Navigate to `http://localhost:8000`

## 🎯 How to Play

### Solver Mode

1. Click "Solver" from the main menu
2. Type your Wordle guess
3. Press ENTER
4. Click each tile to cycle colors based on Wordle's response
5. View suggestions in the sidebar
6. Click a suggestion to auto-fill it

### Practice Mode

1. Click "Practice" from the main menu
2. Choose difficulty (Easy/Hard) from the sidebar
3. Type 5-letter words and press ENTER
4. Colors automatically show:
   - 🟩 Green: Correct letter in correct position
   - 🟨 Yellow: Correct letter in wrong position
   - ⬜ Gray: Letter not in word
5. Solve within 6 guesses!

### Challenge Mode

1. Click "Challenge Mode" from the main menu
2. Choose difficulty from the sidebar
3. You start with 3 pre-filled clues
4. Solve the word from row 4 onwards
5. Keep going for multiple rounds!

## Technical Details

### Technologies Used

- **HTML5**: Semantic structure
- **CSS3**: Flexbox, Grid, Animations, Media Queries
- **JavaScript (ES6+)**: Game logic, DOM manipulation
- **RemixIcon**: Icon library

### Browser Compatibility

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Mobile)

### Key Algorithms

**Word Similarity (Challenge Mode)**:

- Filters words sharing 2-3.5 letters with target
- Ensures clues are helpful but not obvious

**Solver Suggestions**:

- Filters word list based on green/yellow/gray tiles
- Shows top 10 possible words

**Difficulty Filtering**:

- Easy: Words with vowels, no rare letters (Q, X, Z)
- Hard: Words with rare letters, low vowels, double letters

## Troubleshooting

**Words not loading?**

- Check if `words.json` exists and is valid JSON
- Game will use fallback words automatically

**Keyboard not showing on mobile?**

- Tap the screen to trigger on-screen keyboard

**Sidebar not opening?**

- Click the hamburger menu (☰) in top-left corner

**Suggestions not updating?**

- Make sure you've clicked tiles to set colors in Solver mode
- Click "Refresh Suggestions" button

## License

This project is open source and available under the MIT License.

---

**Enjoy playing! 🎉**
