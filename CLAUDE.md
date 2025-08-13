# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a browser-based 2D fighting game built with vanilla HTML5, CSS3, and JavaScript. The game features two players fighting on platforms with health bars, special attacks, particle effects, and enhanced visual animations.

## Development Commands

- `npm install` - Install dependencies (serves static files)
- `npm run dev` - Start development server on port 3000
- `npm start` - Start production server on port defined by PORT environment variable (default: 8080)

## Architecture

### Core Game Structure
- **Game Class** (`game.js:2-416`) - Main game loop, handles update/render cycles, combat system, and visual effects
- **Player Class** (`game.js:418-761`) - Player physics, input handling, combat states, and rendering
- **Particle Class** (`game.js:763-824`) - Visual effect system for hits, blocks, and jumps
- **ScreenEffect Class** (`game.js:826-852`) - Full-screen effects for victory conditions

### Game Systems

**Combat System** - Turn-based attacks with range checking, damage calculation, blocking mechanics, and special attacks that consume meter

**Physics Engine** - Custom gravity system, platform collision detection, knockback effects, and player movement boundaries

**Visual Effects** - Real-time particle generation, screen shake on impacts, animated health bars, and dynamic background elements

**Input System** - Dual player controls:
- Player 1: WASD movement, Space attack, Shift special, S block
- Player 2: Arrow keys movement, Enter attack, Right Shift special, Down arrow block

### File Structure
- `index.html` - Game container, UI elements, and canvas setup
- `game.js` - All game logic and classes
- `index.css` - Enhanced styling with animations and responsive design
- `package.json` - Dependencies and server scripts

## Game Features

**Dual Game Modes** - Single Player campaign and Multiplayer versus mode

**4-Level Campaign** - Forest, Cave, Sky, and Volcano levels with unique themes and challenges

**Enemy AI System** - Basic, Flying, Fast, and Tank enemies with different behaviors and difficulties

**Power-up System** - Health, Speed, Jump, and Attack boosts with temporary effects

**Fullscreen Support** - Toggle fullscreen mode for immersive gameplay

**Platform Fighting** - Multi-level platforms with collision detection and vertical gameplay elements

**Scrolling Camera** - Side-scrolling Mario-style camera that follows the player

**Level Progression** - Score system, lives system, and level completion rewards

**Visual Polish** - Animated backgrounds, particle effects, screen shake, level-specific themes, and smooth UI transitions

**Responsive Design** - Mobile-friendly controls display and adaptive canvas sizing

## Development Notes

- No build process required - runs directly in browser
- Uses Canvas 2D API for all rendering
- Game loop runs at 60fps using requestAnimationFrame
- All assets are code-generated (no external images/sounds)
- Game state managed through simple object properties
- No external dependencies beyond static file serving