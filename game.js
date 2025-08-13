// Enhanced Browser Fighting Game with improved visuals and mechanics
class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.width = this.canvas.width;
        this.height = this.canvas.height;
        
        // Game state
        this.gameState = 'menu'; // 'menu', 'playing', 'paused', 'gameOver'
        this.isPaused = false;
        this.gameMode = 'multiplayer'; // 'singleplayer', 'multiplayer'
        this.round = 1;
        this.gameTime = 99;
        this.backgroundOffset = 0;
        this.shakeIntensity = 0;
        this.shakeDecay = 0.9;
        
        // Single player mode
        this.playerScore = 0;
        this.playerLives = 3;
        this.currentLevel = 1;
        this.maxLevel = 8;
        this.aiDifficulty = 1; // 1-5 difficulty levels
        this.comboCount = 0;
        this.comboTimer = 0;
        this.maxCombo = 0;

        // Arcade Mode specific
        this.arcadeWave = 1;
        this.arcadeTimer = 0;
        this.arcadeEnemies = [];
        this.arcadeSpawnTimer = 0;
        this.arcadeSpawnRate = 3000;
        this.arcadeMaxEnemies = 3;
        this.arcadePowerUps = [];

        // Scrolling Mode specific
        this.scrollingOffset = 0;
        this.scrollingSpeed = 50;
        this.scrollingDistance = 0;
        this.scrollingGoal = 5000;
        this.scrollingObstacles = [];
        this.scrollingEnemies = [];
        this.scrollingPlatforms = [];
        
        // Level definitions
        this.levels = [
            { name: "Forest Clearing", theme: "forest", enemies: 1, difficulty: 1 },
            { name: "Dark Forest", theme: "forest", enemies: 2, difficulty: 1 },
            { name: "Cave Entrance", theme: "cave", enemies: 1, difficulty: 2 },
            { name: "Deep Cave", theme: "cave", enemies: 2, difficulty: 2 },
            { name: "Sky Platform", theme: "sky", enemies: 1, difficulty: 3 },
            { name: "Cloud Castle", theme: "sky", enemies: 2, difficulty: 3 },
            { name: "Volcano Base", theme: "volcano", enemies: 1, difficulty: 4 },
            { name: "Volcano Peak", theme: "volcano", enemies: 2, difficulty: 4 }
        ];
        
        this.enemiesRemaining = 0;
        
        // Visual effects
        this.particles = [];
        this.screenEffects = [];
        
        // Platform setup with improved design
        this.platforms = [
            { x: 0, y: 550, width: 800, height: 50, type: 'ground' },
            { x: 150, y: 450, width: 150, height: 20, type: 'platform' },
            { x: 500, y: 450, width: 150, height: 20, type: 'platform' },
            { x: 325, y: 350, width: 150, height: 20, type: 'platform' },
        ];

        // Power-ups
        this.powerUps = [];
        
        // Initialize players with enhanced stats
        this.player1 = new Player(200, 500, '#ff4444', 'player1');
        this.player2 = new Player(600, 500, '#4444ff', 'player2');
        
        // Controls
        this.keys = {};
        this.setupControls();
        
        // Game loop
        this.lastTime = 0;
        this.gameLoop = this.gameLoop.bind(this);
        requestAnimationFrame(this.gameLoop);
        
        // UI elements
        this.player1HealthBar = document.getElementById('player1-health');
        this.player2HealthBar = document.getElementById('player2-health');
        this.gameMessage = document.getElementById('game-message');
        this.modeSelection = document.getElementById('mode-selection');
        this.player2Info = document.getElementById('player2-info');
        this.scoreInfo = document.getElementById('score-info');
        this.playerScoreElement = document.getElementById('player-score');
        this.playerLivesElement = document.getElementById('player-lives');
        this.player2Controls = document.getElementById('player2-controls');
        this.aiInfo = document.getElementById('ai-info');
        this.player1NameEl = document.getElementById('player1-name');
        this.player2NameEl = document.getElementById('player2-name');
        this.waveInfo = document.getElementById('wave-info');
        this.waveNumber = document.getElementById('wave-number');
        this.timerInfo = document.getElementById('timer-info');
        this.gameTimer = document.getElementById('game-timer');
        this.player1NameEl = document.getElementById('player1-name');
        this.player2NameEl = document.getElementById('player2-name');
        
        // Sound effects (Web Audio API)
        this.audioContext = null;
        this.soundEnabled = true;
        this.initAudio();
        
        // Performance optimization
        this.lastRenderTime = 0;
        this.fpsTarget = 60;
        this.frameSkip = 0;
        this.performanceMode = 'normal'; // 'normal', 'high'
        
        // Settings menu
        this.settingsMenu = document.getElementById('settings-menu');
        this.soundToggleBtn = document.getElementById('sound-toggle');
        this.performanceToggleBtn = document.getElementById('performance-toggle');
        
        // Initialize in menu state
        this.showModeSelection();

        // Character selection state
        this.availableCharacters = [];
        this.selectedCharacterP1 = null;
        this.selectedCharacterP2 = null;
        this.characterSprites = {}; // name -> HTMLImageElement
        this.characterSelectionEl = document.getElementById('character-selection');
        this.p1GridEl = document.getElementById('p1-grid');
        this.p2GridEl = document.getElementById('p2-grid');
        this.characterSelectTitle = document.getElementById('character-select-title');

        this.loadAvailableCharacters();
    }
    
    initAudio() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.log('Web Audio API not supported');
            this.soundEnabled = false;
        }
    }
    
    playSound(frequency, duration = 0.1, type = 'sine', volume = 0.3) {
        if (!this.soundEnabled || !this.audioContext) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.frequency.value = frequency;
        oscillator.type = type;
        
        gainNode.gain.setValueAtTime(volume, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration);
    }
    
    // New Arcade Mode
    startArcadeMode() {
        this.gameMode = 'arcade';
        this.playerScore = 0;
        this.playerLives = 5;
        this.arcadeWave = 1;
        this.arcadeTimer = 0;
        this.arcadeEnemies = [];
        this.arcadePowerUps = [];
        this.arcadeSpawnTimer = 0;
        this.arcadeSpawnRate = 3000;
        this.arcadeMaxEnemies = 3;
        this.hideModeSelection();
        this.openCharacterSelection();
    }

    // New Scrolling Adventure Mode
    startScrollingMode() {
        this.gameMode = 'scrolling';
        this.playerScore = 0;
        this.playerLives = 3;
        this.scrollingOffset = 0;
        this.scrollingDistance = 0;
        this.scrollingGoal = 10000;
        this.scrollingObstacles = [];
        this.scrollingEnemies = [];
        this.scrollingPlatforms = [];
        this.generateScrollingLevel();
        this.hideModeSelection();
        this.openCharacterSelection();
    }

    generateScrollingLevel() {
        for (let i = 0; i < 50; i++) {
            const x = 800 + (i * 300) + Math.random() * 200;
            const y = 350 + Math.random() * 150;
            const width = 100 + Math.random() * 100;
            this.scrollingPlatforms.push({ x, y, width, height: 20, type: 'platform' });
        }
        for (let i = 0; i < 30; i++) {
            const x = 1000 + (i * 400) + Math.random() * 200;
            const enemy = new Enemy(x, 450, ['basic', 'fast', 'flying'][Math.floor(Math.random() * 3)]);
            this.scrollingEnemies.push(enemy);
        }
        for (let i = 0; i < 15; i++) {
            const x = 900 + (i * 600) + Math.random() * 300;
            const y = 300 + Math.random() * 200;
            const types = ['health', 'speed', 'jump', 'attack'];
            const powerUp = new PowerUp(x, y, types[Math.floor(Math.random() * types.length)]);
            this.arcadePowerUps.push(powerUp);
        }
    }
    startSinglePlayer() {
        this.gameMode = 'singleplayer';
        this.playerScore = 0;
        this.playerLives = 3;
        this.currentLevel = 1;
        this.hideModeSelection();
        this.openCharacterSelection();
    }
    
    startMultiplayer() {
        this.gameMode = 'multiplayer';
        this.hideModeSelection();
        this.openCharacterSelection();
    }
    
    showModeSelection() {
        this.modeSelection.style.display = 'block';
        this.gameState = 'menu';
    }
    
    hideModeSelection() {
        this.modeSelection.style.display = 'none';
    }

    openCharacterSelection() {
        if (!this.availableCharacters || this.availableCharacters.length === 0) {
            this.loadAvailableCharacters();
        }
        // Reset selections
        this.selectedCharacterP1 = null;
        this.selectedCharacterP2 = null;
        // Title per mode
        if (this.gameMode === 'singleplayer' || this.gameMode === 'arcade' || this.gameMode === 'scrolling') {
            this.characterSelectTitle.textContent = 'Select Your Fighter';
        } else {
            this.characterSelectTitle.textContent = 'Select Player 1 and Player 2';
        }
        this.renderCharacterGrid();
        this.characterSelectionEl.style.display = 'block';
    }

    closeCharacterSelection() {
        this.characterSelectionEl.style.display = 'none';
    }
    
    showSinglePlayerUI() {
        this.player2Info.style.display = 'none';
        this.scoreInfo.style.display = 'block';
        this.player2Controls.style.display = 'none';
        this.aiInfo.style.display = 'block';
        this.updateScore();
    }
    
    showMultiplayerUI() {
        this.player2Info.style.display = 'flex';
        this.scoreInfo.style.display = 'none';
        this.player2Controls.style.display = 'block';
        this.aiInfo.style.display = 'none';
        
        // Reset round display for multiplayer
        const roundInfo = document.getElementById('round-info');
        if (roundInfo) {
            roundInfo.textContent = 'Round 1';
        }
    }
    
    updateScore() {
        if (this.playerScoreElement) {
            this.playerScoreElement.textContent = this.playerScore;
        }
        if (this.playerLivesElement) {
            this.playerLivesElement.textContent = this.playerLives;
        }
    }
    
    // Fullscreen functionality
    toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => {
                console.log(`Error attempting to enable fullscreen: ${err.message}`);
            });
        } else {
            document.exitFullscreen();
        }
    }
    
    // Settings functionality
    toggleSettings() {
        const isVisible = this.settingsMenu.style.display !== 'none';
        this.settingsMenu.style.display = isVisible ? 'none' : 'block';
    }

    // Character discovery: read from Sprites directory
    loadAvailableCharacters() {
        // Since we're running in the browser without fs, list is embedded here.
        // Keep this in sync with files under `Sprites/`.
        const spriteFiles = [
            'berus.png','elonsprite.png','goku.png','ichicgo.png','kenpachi.png','madara.png','trump.png','tusli.png'
        ];
        this.availableCharacters = spriteFiles.map(f => ({
            name: f.replace(/\.png$/i, ''),
            src: `Sprites/${f}`
        }));
        // Preload images
        this.availableCharacters.forEach(({ name, src }) => {
            const img = new Image();
            img.src = src;
            this.characterSprites[name] = img;
        });
    }

    renderCharacterGrid() {
        const makeCard = (characterName, src, onClick, selectedName) => {
            const wrapper = document.createElement('div');
            wrapper.className = 'character-card' + (selectedName === characterName ? ' selected' : '');
            wrapper.onclick = onClick;

            const img = document.createElement('img');
            img.alt = characterName;
            img.src = src;
            wrapper.appendChild(img);

            const label = document.createElement('div');
            label.className = 'character-name';
            label.textContent = characterName;
            wrapper.appendChild(label);

            return wrapper;
        };

        // Clear grids
        this.p1GridEl.innerHTML = '';
        this.p2GridEl.innerHTML = '';

        this.availableCharacters.forEach(({ name, src }) => {
            const p1Card = makeCard(name, src, () => {
                this.selectedCharacterP1 = name;
                this.renderCharacterGrid();
            }, this.selectedCharacterP1);
            this.p1GridEl.appendChild(p1Card);

            if (this.gameMode === 'multiplayer') {
                const p2Card = makeCard(name, src, () => {
                    this.selectedCharacterP2 = name;
                    this.renderCharacterGrid();
                }, this.selectedCharacterP2);
                this.p2GridEl.appendChild(p2Card);
            } else {
                // Hide P2 panel in single player
                this.p2GridEl.parentElement.style.display = 'none';
            }
        });

        if (this.gameMode === 'multiplayer') {
            this.p2GridEl.parentElement.style.display = '';
        }
    }

    confirmCharacterSelection() {
        if (!this.selectedCharacterP1) return;
        if (this.gameMode === 'multiplayer' && !this.selectedCharacterP2) return;

        // Apply selection: attach sprite and name to players
        this.player1.characterName = this.selectedCharacterP1;
        this.player1.spriteImg = this.characterSprites[this.selectedCharacterP1] || null;
        if (this.player1NameEl) this.player1NameEl.textContent = this.player1.characterName || 'Player 1';

        if (this.gameMode === 'multiplayer') {
            this.player2.characterName = this.selectedCharacterP2;
            this.player2.spriteImg = this.characterSprites[this.selectedCharacterP2] || null;
            if (this.player2NameEl) this.player2NameEl.textContent = this.player2.characterName || 'Player 2';
        } else {
            // For single player, enemy can be random sprite different from P1
            const enemyChoices = this.availableCharacters.map(c => c.name).filter(n => n !== this.selectedCharacterP1);
            const enemyPick = enemyChoices[Math.floor(Math.random() * enemyChoices.length)];
            this.player2.characterName = enemyPick;
            this.player2.spriteImg = this.characterSprites[enemyPick] || null;
            if (this.player2NameEl) this.player2NameEl.textContent = this.player2.characterName || 'AI';
        }

        // Start the proper flow
        this.closeCharacterSelection();
        if (this.gameMode === 'singleplayer') {
            this.showSinglePlayerUI();
            this.gameState = 'playing';
            this.startLevel();
        } else if (this.gameMode === 'arcade') {
            this.showSinglePlayerUI();
            this.gameState = 'playing';
            this.startArcadeWave();
        } else if (this.gameMode === 'scrolling') {
            this.showSinglePlayerUI();
            this.gameState = 'playing';
            this.resetPlayers();
            this.player1.x = 100;
        } else {
            this.showMultiplayerUI();
            this.gameState = 'playing';
            this.resetPlayers();
        }
    }
    
    toggleSound() {
        this.soundEnabled = !this.soundEnabled;
        this.soundToggleBtn.textContent = this.soundEnabled ? 'ON' : 'OFF';
        this.soundToggleBtn.className = this.soundEnabled ? 'toggle-btn' : 'toggle-btn off';
    }
    
    togglePerformanceMode() {
        if (this.performanceMode === 'normal') {
            this.performanceMode = 'high';
            this.fpsTarget = 30; // Lower FPS for better performance
            this.performanceToggleBtn.textContent = 'High Performance';
        } else {
            this.performanceMode = 'normal';
            this.fpsTarget = 60; // Normal FPS
            this.performanceToggleBtn.textContent = 'Normal';
        }
    }
    
    // Pause functionality
    togglePause() {
        if (this.gameState === 'playing' || this.gameState === 'paused') {
            this.isPaused = !this.isPaused;
            this.gameState = this.isPaused ? 'paused' : 'playing';
        }
    }
    
    resetPlayers() {
        this.player1.reset(200, 500);
        this.player2.reset(600, 500);
        this.particles = [];
        this.screenEffects = [];
        this.shakeIntensity = 0;
    }
    
    setupControls() {
        window.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            
            // Pause functionality
            if (e.code === 'Escape' && (this.gameState === 'playing' || this.gameState === 'paused')) {
                this.togglePause();
                e.preventDefault();
            }
            
            // Resume from pause
            if (e.code === 'Space' && this.isPaused) {
                this.togglePause();
                e.preventDefault();
            }
            
            if (e.code === 'Space' || e.code === 'Enter' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
                e.preventDefault();
            }
        });
        
        window.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });
    }
    
    gameLoop(currentTime) {
        const deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;
        
        // Performance optimization - frame rate limiting
        const targetFrameTime = 1000 / this.fpsTarget;
        if (currentTime - this.lastRenderTime < targetFrameTime) {
            this.frameSkip++;
            if (this.frameSkip < 3) { // Allow up to 3 frame skips
                requestAnimationFrame(this.gameLoop);
                return;
            }
        }
        this.frameSkip = 0;
        this.lastRenderTime = currentTime;
        
        if (this.gameState === 'playing' && !this.isPaused) {
            this.update(deltaTime);
        }
        this.render();
        
        requestAnimationFrame(this.gameLoop);
    }
    
    update(deltaTime) {
        // Update players
        this.player1.update(deltaTime, this.keys, this.platforms, null);
        
        if (this.gameMode === 'multiplayer') {
            this.player2.update(deltaTime, this.keys, this.platforms, this.player1);
        } else {
            // Simple AI for single player
            this.updateAI(deltaTime);
        }
        
        // Handle combat
        this.handleCombat();
        
        // Update visual effects
        this.updateParticles(deltaTime);
        this.updateScreenEffects(deltaTime);
        this.updateCamera(deltaTime);
        
        // Update combo timer
        if (this.comboTimer > 0) {
            this.comboTimer -= deltaTime;
            if (this.comboTimer <= 0) {
                this.comboCount = 0;
            }
        }
        
        // Check for game over
        this.checkGameOver();
        
        // Update UI
        this.updateUI();
        
        // Update scrolling distance
        const scrollSpeed = this.scrollingSpeed / 1000;
        this.scrollingDistance += scrollSpeed * deltaTime;
        
        // Update player with scrolling constraints
        this.player1.update(deltaTime, this.keys, this.scrollingPlatforms, null);
        
        // Keep player in scrolling bounds
        const playerScreenX = this.player1.x - this.scrollingOffset;
        if (playerScreenX < 50) {
            this.player1.x = this.scrollingOffset + 50;
            this.player1.takeDamage(1); // Take damage if falling behind
        }
        if (playerScreenX > 600) {
            this.player1.x = this.scrollingOffset + 600;
        }
        
        // Update scrolling platforms
        this.scrollingPlatforms = this.scrollingPlatforms.filter(platform => {
            platform.x -= scrollSpeed * deltaTime;
            return platform.x + platform.width > 0;
        });
    }
    
    updateAI(deltaTime) {
        // Enhanced AI behavior based on difficulty
        const player2 = this.player2;
        const player1 = this.player1;
        const distance = Math.abs(player2.x - player1.x);
        const heightDiff = player1.y - player2.y;
        
        // Reset AI input
        const aiKeys = {};
        
        // AI decision making based on difficulty with better scaling
        const reactionTime = Math.max(50, 400 - (this.aiDifficulty * 60));
        const attackChance = Math.min(0.08, this.aiDifficulty * 0.015); // Better scaling
        const blockChance = Math.min(0.06, this.aiDifficulty * 0.012);
        const counterAttackChance = Math.min(0.4, this.aiDifficulty * 0.08);
        
        // Smart movement AI
        if (distance > 100) {
            // Move towards player aggressively
            if (player2.x < player1.x) {
                aiKeys.ArrowRight = true;
            } else {
                aiKeys.ArrowLeft = true;
            }
        } else if (distance < 30 && player2.health < 30) {
            // Defensive retreat when low health
            if (player2.x < player1.x) {
                aiKeys.ArrowLeft = true;
            } else {
                aiKeys.ArrowRight = true;
            }
        } else if (distance > 60 && distance < 100) {
            // Optimal fighting range - stay here
            // Occasional movement to avoid predictability
            if (Math.random() < 0.1) {
                if (Math.random() < 0.5) {
                    aiKeys.ArrowLeft = true;
                } else {
                    aiKeys.ArrowRight = true;
                }
            }
        }
        
        // Enhanced jump logic
        if (heightDiff > 40 && player2.onGround && distance < 120) {
            aiKeys.ArrowUp = true;
        }
        
        // Smart attack patterns
        if (distance < 70) {
            // Counter-attack after blocking
            if (player2.wasBlocking && Math.random() < counterAttackChance) {
                if (player2.canAttack()) {
                    this.performAttack(player2, player1);
                }
            }
            // Regular attack logic
            else if (Math.random() < attackChance) {
                if (player2.canSpecial() && Math.random() < (0.2 + this.aiDifficulty * 0.1)) {
                    this.performSpecialAttack(player2, player1);
                } else if (player2.canAttack()) {
                    this.performAttack(player2, player1);
                }
            }
        }
        
        // Advanced blocking logic
        if (player1.isAttacking && distance < 90) {
            if (Math.random() < blockChance) {
                aiKeys.ArrowDown = true;
                player2.wasBlocking = true;
            }
        } else {
            player2.wasBlocking = false;
        }
        
        // Defensive behavior when low health
        if (player2.health < 25 && distance < 60) {
            aiKeys.ArrowDown = true; // Block more when low health
        }
        
        // Update AI player with simulated keys
        player2.update(deltaTime, aiKeys, this.platforms, player1);
    }
    
    handleCombat() {
        // Player 1 controls
        if (this.keys.Space && this.player1.canAttack()) {
            this.performAttack(this.player1, this.player2);
        }
        if (this.keys.ShiftLeft && this.player1.canSpecial()) {
            this.performSpecialAttack(this.player1, this.player2);
        }
        
        // Player 2 controls (only in multiplayer)
        if (this.gameMode === 'multiplayer') {
            if (this.keys.Enter && this.player2.canAttack()) {
                this.performAttack(this.player2, this.player1);
            }
            if (this.keys.ShiftRight && this.player2.canSpecial()) {
                this.performSpecialAttack(this.player2, this.player1);
            }
        }
    }
    
    performAttack(attacker, defender) {
        attacker.attack();
        // Attack sound effect
        this.playSound(200, 0.1, 'square', 0.3);
        
        if (this.isPlayerInRange(attacker, defender, 60)) {
            const damage = defender.isBlocking ? 5 : 15;
            const wasBlocked = defender.isBlocking;
            
            if (wasBlocked) {
                this.createBlockEffect(defender.x + defender.width/2, defender.y + defender.height/2);
                this.addScreenShake(3);
                // Block sound effect
                this.playSound(150, 0.2, 'triangle', 0.4);
            } else {
                this.createHitEffect(defender.x + defender.width/2, defender.y + defender.height/2);
                this.addScreenShake(8);
                defender.applyKnockback(attacker.x < defender.x ? 150 : -150, -50);
                // Hit sound effect
                this.playSound(300, 0.15, 'sawtooth', 0.5);
            }
            
            defender.takeDamage(damage);
            
            // Update score and combo in single player mode
            if (this.gameMode === 'singleplayer' && attacker === this.player1) {
                if (!wasBlocked) {
                    this.comboCount++;
                    this.comboTimer = 3000; // 3 seconds to continue combo
                    this.maxCombo = Math.max(this.maxCombo, this.comboCount);
                    
                    // Combo bonus scoring
                    const baseScore = 10;
                    const comboBonus = Math.floor(this.comboCount * 1.5);
                    this.playerScore += baseScore + comboBonus;
                    
                    this.updateScore();
                    
                    // Create combo text effect
                    if (this.comboCount > 1) {
                        this.createComboEffect(attacker.x + attacker.width/2, attacker.y);
                    }
                } else {
                    // Reset combo on blocked attack
                    this.comboCount = 0;
                }
            }
        }
    }
    
    performSpecialAttack(attacker, defender) {
        attacker.specialAttack();
        // Special attack sound effect
        this.playSound(400, 0.2, 'sine', 0.4);
        
        if (this.isPlayerInRange(attacker, defender, 100)) {
            const damage = defender.isBlocking ? 10 : 25;
            const wasBlocked = defender.isBlocking;
            
            if (wasBlocked) {
                this.createBlockEffect(defender.x + defender.width/2, defender.y + defender.height/2);
                this.addScreenShake(5);
                // Heavy block sound effect
                this.playSound(120, 0.3, 'triangle', 0.5);
            } else {
                this.createSpecialHitEffect(defender.x + defender.width/2, defender.y + defender.height/2);
                this.addScreenShake(15);
                defender.applyKnockback(attacker.x < defender.x ? 300 : -300, -150);
                defender.stun(800);
                // Special hit sound effect
                this.playSound(500, 0.25, 'sawtooth', 0.6);
            }
            
            defender.takeDamage(damage);
            
            // Update score and combo in single player mode
            if (this.gameMode === 'singleplayer' && attacker === this.player1) {
                if (!wasBlocked) {
                    this.comboCount += 2; // Special attacks count as 2 hits for combo
                    this.comboTimer = 3000;
                    this.maxCombo = Math.max(this.maxCombo, this.comboCount);
                    
                    // Special attack bonus scoring
                    const baseScore = 25;
                    const comboBonus = Math.floor(this.comboCount * 2);
                    this.playerScore += baseScore + comboBonus;
                    
                    this.updateScore();
                    this.createComboEffect(attacker.x + attacker.width/2, attacker.y);
                } else {
                    this.comboCount = 0;
                }
            }
        }
    }
    
    isPlayerInRange(attacker, target, range) {
        const distance = Math.abs(attacker.x - target.x);
        return distance < range && Math.abs(attacker.y - target.y) < 80;
    }
    
    // Enhanced visual effects
    createHitEffect(x, y) {
        const particleCount = this.performanceMode === 'high' ? 6 : 12;
        for (let i = 0; i < particleCount; i++) {
            this.particles.push(new Particle(x, y, 'hit'));
        }
    }
    
    createSpecialHitEffect(x, y) {
        const particleCount = this.performanceMode === 'high' ? 10 : 20;
        for (let i = 0; i < particleCount; i++) {
            this.particles.push(new Particle(x, y, 'special'));
        }
    }
    
    createBlockEffect(x, y) {
        const particleCount = this.performanceMode === 'high' ? 4 : 8;
        for (let i = 0; i < particleCount; i++) {
            this.particles.push(new Particle(x, y, 'block'));
        }
    }
    
    createJumpEffect(x, y) {
        const particleCount = this.performanceMode === 'high' ? 3 : 6;
        for (let i = 0; i < particleCount; i++) {
            this.particles.push(new Particle(x, y + 50, 'jump'));
        }
    }
    
    createComboEffect(x, y) {
        // Create combo text particle
        this.particles.push(new Particle(x, y, 'combo', this.comboCount));
        
        // Combo sound effect - higher pitch for higher combos
        const comboFreq = 600 + (this.comboCount * 50);
        this.playSound(comboFreq, 0.3, 'sine', 0.4);
        
        // Create extra sparkle effects for high combos
        if (this.comboCount >= 5) {
            for (let i = 0; i < 8; i++) {
                this.particles.push(new Particle(x, y, 'sparkle'));
            }
            // High combo celebration sound
            this.playSound(800, 0.5, 'sine', 0.5);
        }
    }
    
    addScreenShake(intensity) {
        this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    }
    
    updateParticles(deltaTime) {
        // Limit particles in high performance mode
        if (this.performanceMode === 'high' && this.particles.length > 50) {
            this.particles = this.particles.slice(0, 50);
        }
        
        this.particles = this.particles.filter(particle => {
            particle.update(deltaTime);
            return particle.life > 0;
        });
    }
    
    updateScreenEffects(deltaTime) {
        this.screenEffects = this.screenEffects.filter(effect => {
            effect.update(deltaTime);
            return effect.life > 0;
        });
    }
    
    updateCamera(deltaTime) {
        if (this.shakeIntensity > 0.1) {
            this.shakeIntensity *= this.shakeDecay;
        } else {
            this.shakeIntensity = 0;
        }
        this.backgroundOffset += 0.5;
    }
    
    checkGameOver() {
        if (this.player1.health <= 0) {
            if (this.gameMode === 'singleplayer') {
                this.playerLives--;
                this.updateScore();
                if (this.playerLives <= 0) {
                    // Game over sound
                    this.playSound(100, 1.0, 'sawtooth', 0.7);
                    this.endGame('Game Over!', '#ff4444');
                } else {
                    // Player death sound
                    this.playSound(150, 0.5, 'triangle', 0.5);
                    this.respawnPlayer();
                }
            } else {
                // Victory sound for player 2
                this.playSound(800, 1.0, 'sine', 0.6);
                this.endGame('Player 2 Wins!', '#4444ff');
            }
        } else if (this.player2.health <= 0) {
            if (this.gameMode === 'singleplayer') {
                this.enemiesRemaining--;
                this.playerScore += 50; // Score per enemy
                this.updateScore();
                
                if (this.enemiesRemaining <= 0) {
                    // All enemies defeated, advance to next level
                    this.nextLevel();
                } else {
                    // Respawn next enemy
                    this.player2.reset(600, 500);
                    this.setupEnemyAppearance(this.levels[this.currentLevel - 1].theme);
                    this.showLevelMessage(`Enemies Remaining: ${this.enemiesRemaining}`, 1500);
                    
                    // Update AI enemies info
                    const aiEnemiesInfo = document.getElementById('ai-enemies-info');
                    if (aiEnemiesInfo) {
                        const level = this.levels[this.currentLevel - 1];
                        aiEnemiesInfo.textContent = `Enemies: ${this.enemiesRemaining} | Difficulty: ${level.difficulty}`;
                    }
                }
            } else {
                // Victory sound for player 1
                this.playSound(800, 1.0, 'sine', 0.6);
                this.endGame('Player 1 Wins!', '#ff4444');
            }
        }
    }
    
    respawnPlayer() {
        this.player1.reset(200, 500);
        this.player2.reset(600, 500);
    }
    
    startLevel() {
        if (this.currentLevel > this.maxLevel) {
            this.endGame('Victory! All Levels Complete!', '#ffdd00');
            return;
        }
        
        const level = this.levels[this.currentLevel - 1];
        this.aiDifficulty = level.difficulty;
        this.enemiesRemaining = level.enemies;
        
        // Reset players
        this.player1.reset(200, 500);
        this.player2.reset(600, 500);
        
        // Configure AI enemy appearance based on level
        this.setupEnemyAppearance(level.theme);
        
        // Add boss mechanics for boss levels
        if (level.boss) {
            this.player2.health = 150;
            this.player2.maxHealth = 150;
            this.player2.width = 40;
            this.player2.height = 60;
        }
        
        // Show level start message
        this.showLevelMessage(`Level ${this.currentLevel}: ${level.name}`, 2000);
        
        // Update round display
        const roundInfo = document.getElementById('round-info');
        if (roundInfo) {
            roundInfo.textContent = `Level ${this.currentLevel}`;
        }
        
        // Update AI info display
        const aiLevelName = document.getElementById('ai-level-name');
        const aiEnemiesInfo = document.getElementById('ai-enemies-info');
        if (aiLevelName && aiEnemiesInfo) {
            aiLevelName.textContent = level.name;
            const bossText = level.boss ? ' (BOSS)' : '';
            aiEnemiesInfo.textContent = `Enemies: ${this.enemiesRemaining} | Difficulty: ${level.difficulty}${bossText}`;
        }
        
        this.particles = [];
        this.screenEffects = [];
        this.shakeIntensity = 0;
    }
    
    nextLevel() {
        this.currentLevel++;
        this.playerScore += 100;
        this.updateScore();
        // Level complete sound
        this.playSound(600, 0.8, 'sine', 0.5);
        this.startLevel();
    }
    
    setupEnemyAppearance(theme) {
        switch(theme) {
            case 'forest':
                this.player2.color = '#228B22'; // Forest green
                break;
            case 'cave':
                this.player2.color = '#8B4513'; // Saddle brown
                break;
            case 'sky':
                this.player2.color = '#87CEEB'; // Sky blue
                break;
            case 'volcano':
                this.player2.color = '#FF4500'; // Orange red
                break;
            default:
                this.player2.color = '#4444ff'; // Default blue
        }
    }
    
    showLevelMessage(message, duration = 2000) {
        this.gameMessage.innerHTML = `<div style="color: #ffdd00;">${message}</div>`;
        this.gameMessage.classList.remove('hidden');
        setTimeout(() => {
            this.gameMessage.classList.add('hidden');
        }, duration);
    }
    
    endGame(winner, color) {
        this.gameState = 'gameOver';
        this.screenEffects.push(new ScreenEffect('victory', color));
        
        let finalScore = '';
        if (this.gameMode === 'singleplayer' || this.gameMode === 'arcade' || this.gameMode === 'scrolling') {
            finalScore = `<div>Final Score: ${this.playerScore}</div>`;
            if (this.gameMode === 'arcade') {
                finalScore += `<div>Waves Survived: ${this.arcadeWave}</div>`;
            }
            if (this.gameMode === 'scrolling') {
                const progress = Math.floor((this.scrollingDistance / this.scrollingGoal) * 100);
                finalScore += `<div>Distance: ${progress}%</div>`;
            }
        }
        
        this.gameMessage.innerHTML = `
            <div style="color: ${color};">${winner}</div>
            ${finalScore}
            <button onclick=\"game.restart()\">Play Again</button>
            <button onclick=\"game.backToMenu()\">Main Menu</button>
        `;
        this.gameMessage.classList.remove('hidden');
    }
    
    restart() {
        if (this.gameMode === 'singleplayer') {
            this.startSinglePlayer();
        } else if (this.gameMode === 'arcade') {
            this.startArcadeMode();
        } else if (this.gameMode === 'scrolling') {
            this.startScrollingMode();
        } else {
            this.startMultiplayer();
        }
        this.gameMessage.classList.add('hidden');
    }
    
    backToMenu() {
        this.gameMessage.classList.add('hidden');
        this.showModeSelection();
        this.resetPlayers();
        this.closeCharacterSelection();
    }
    
    resetGame() {
        this.restart();
        this.round = 1;
    }
    
    updateUI() {
        // Smooth health bar animation
        const p1HealthPercent = Math.max(0, this.player1.health);
        const p2HealthPercent = Math.max(0, this.player2.health);
        
        this.player1HealthBar.style.width = p1HealthPercent + '%';
        if (this.gameMode === 'multiplayer') {
            this.player2HealthBar.style.width = p2HealthPercent + '%';
        }
        
        // Add danger coloring for low health
        if (p1HealthPercent < 25) {
            this.player1HealthBar.style.backgroundColor = '#ff0000';
            this.player1HealthBar.style.animation = 'pulse 0.5s infinite';
        } else {
            this.player1HealthBar.style.backgroundColor = '';
            this.player1HealthBar.style.animation = '';
        }
        
        if (this.gameMode === 'multiplayer' && p2HealthPercent < 25) {
            this.player2HealthBar.style.backgroundColor = '#ff0000';
            this.player2HealthBar.style.animation = 'pulse 0.5s infinite';
        } else if (this.player2HealthBar) {
            this.player2HealthBar.style.backgroundColor = '';
            this.player2HealthBar.style.animation = '';
        }
    }
    
    render() {
        // Apply screen shake
        this.ctx.save();
        if (this.shakeIntensity > 0) {
            const shakeX = (Math.random() - 0.5) * this.shakeIntensity;
            const shakeY = (Math.random() - 0.5) * this.shakeIntensity;
            this.ctx.translate(shakeX, shakeY);
        }
        
        // Apply scrolling offset for scrolling mode
        if (this.gameMode === 'scrolling') {
            this.ctx.save();
            this.ctx.translate(-this.scrollingOffset, 0);
        }

        // Clear canvas
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        // Draw enhanced background
        this.drawEnhancedBackground();
        
        // Draw platforms
        if (this.gameMode === 'scrolling') {
            this.drawScrollingPlatforms();
        } else {
            this.drawEnhancedPlatforms();
        }

        // Draw power-ups
        this.powerUps.forEach(powerUp => powerUp.render(this.ctx));
        this.arcadePowerUps.forEach(powerUp => powerUp.render(this.ctx));

        // Draw enemies in arcade/scrolling mode
        if (this.gameMode === 'arcade') {
            this.arcadeEnemies.forEach(enemy => enemy.render(this.ctx));
        } else if (this.gameMode === 'scrolling') {
            this.scrollingEnemies.forEach(enemy => enemy.render(this.ctx));
        }
        
        // Draw players
        this.player1.render(this.ctx);
        if (this.gameMode === 'multiplayer' || this.gameMode === 'singleplayer') {
            this.player2.render(this.ctx);
        }
        
        // Draw particles
        this.particles.forEach(particle => particle.render(this.ctx));
        
        if (this.gameMode === 'scrolling') {
            this.ctx.restore();
        }

        // Draw screen effects
        this.screenEffects.forEach(effect => effect.render(this.ctx));
        
        // Draw UI elements on canvas
        this.drawCanvasUI();
        
        this.ctx.restore();
    }
    
    drawEnhancedBackground() {
        // Animated sky gradient based on level theme
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.height);
        const timeOffset = Date.now() * 0.001;
        
        let skyColor1, skyColor2;
        
        if (this.gameMode === 'arcade') {
            // Arcade mode - dynamic neon colors
            skyColor1 = `hsl(${(timeOffset * 30) % 360}, 70%, 30%)`;
            skyColor2 = `hsl(${(timeOffset * 30 + 180) % 360}, 60%, 20%)`;
        } else if (this.gameMode === 'scrolling') {
            // Scrolling mode - moving gradient
            const hue = 200 + Math.sin(this.scrollingDistance * 0.0001) * 60;
            skyColor1 = `hsl(${hue}, 70%, 60%)`;
            skyColor2 = `hsl(${hue + 40}, 60%, 40%)`;
        } else if (this.gameMode === 'singleplayer' && this.currentLevel <= this.maxLevel) {
            const theme = this.levels[this.currentLevel - 1].theme;
            switch(theme) {
                case 'forest':
                    skyColor1 = '#87CEEB'; // Sky blue
                    skyColor2 = '#228B22'; // Forest green
                    break;
                case 'cave':
                    skyColor1 = '#2F2F2F'; // Dark gray
                    skyColor2 = '#1A1A1A'; // Very dark gray
                    break;
                case 'sky':
                    skyColor1 = '#E0F6FF'; // Light sky blue
                    skyColor2 = '#87CEEB'; // Sky blue
                    break;
                case 'volcano':
                    skyColor1 = '#FF6347'; // Tomato
                    skyColor2 = '#B22222'; // Fire brick
                    break;
                default:
                    skyColor1 = `hsl(${200 + Math.sin(timeOffset) * 10}, 70%, ${60 + Math.sin(timeOffset) * 5}%)`;
                    skyColor2 = `hsl(${120 + Math.cos(timeOffset) * 10}, 60%, ${70 + Math.cos(timeOffset) * 5}%)`;
            }
        } else {
            // Default multiplayer animated background
            skyColor1 = `hsl(${200 + Math.sin(timeOffset) * 10}, 70%, ${60 + Math.sin(timeOffset) * 5}%)`;
            skyColor2 = `hsl(${120 + Math.cos(timeOffset) * 10}, 60%, ${70 + Math.cos(timeOffset) * 5}%)`;
        }
        
        gradient.addColorStop(0, skyColor1);
        gradient.addColorStop(1, skyColor2);
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        // Animated clouds with parallax
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        this.drawAnimatedCloud(150 + this.backgroundOffset * 0.2, 100);
        this.drawAnimatedCloud(450 + this.backgroundOffset * 0.3, 80);
        this.drawAnimatedCloud(650 + this.backgroundOffset * 0.1, 120);
        
        // Add distant mountains
        this.drawMountains();
    }
    
    drawAnimatedCloud(x, y) {
        const pulse = Math.sin(Date.now() * 0.002) * 2;
        this.ctx.beginPath();
        this.ctx.arc(x % (this.width + 100), y, 25 + pulse, 0, Math.PI * 2);
        this.ctx.arc((x + 25) % (this.width + 100), y, 35 + pulse, 0, Math.PI * 2);
        this.ctx.arc((x + 50) % (this.width + 100), y, 25 + pulse, 0, Math.PI * 2);
        this.ctx.fill();
    }
    
    drawMountains() {
        this.ctx.fillStyle = 'rgba(100, 100, 150, 0.3)';
        this.ctx.beginPath();
        this.ctx.moveTo(0, this.height);
        this.ctx.lineTo(0, 400);
        this.ctx.lineTo(200, 300);
        this.ctx.lineTo(400, 350);
        this.ctx.lineTo(600, 280);
        this.ctx.lineTo(800, 320);
        this.ctx.lineTo(800, this.height);
        this.ctx.closePath();
        this.ctx.fill();
    }
    
    drawEnhancedPlatforms() {
        this.platforms.forEach(platform => {
            if (platform.type === 'ground') {
                // Enhanced ground with texture
                const gradient = this.ctx.createLinearGradient(0, platform.y, 0, platform.y + platform.height);
                gradient.addColorStop(0, '#4a4a4a');
                gradient.addColorStop(0.3, '#666666');
                gradient.addColorStop(1, '#333333');
                this.ctx.fillStyle = gradient;
            } else {
                // Enhanced platforms with 3D effect
                const gradient = this.ctx.createLinearGradient(0, platform.y, 0, platform.y + platform.height);
                gradient.addColorStop(0, '#8B4513');
                gradient.addColorStop(0.5, '#A0522D');
                gradient.addColorStop(1, '#654321');
                this.ctx.fillStyle = gradient;
            }
            
            this.ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
            
            // Add highlight and shadow for 3D effect
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
            this.ctx.fillRect(platform.x, platform.y, platform.width, 3);
            
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
            this.ctx.fillRect(platform.x, platform.y + platform.height - 3, platform.width, 3);
        });
    }

    drawScrollingPlatforms() {
        this.scrollingPlatforms.forEach(platform => {
            const gradient = this.ctx.createLinearGradient(0, platform.y, 0, platform.y + platform.height);
            gradient.addColorStop(0, '#8B4513');
            gradient.addColorStop(0.5, '#A0522D');
            gradient.addColorStop(1, '#654321');
            this.ctx.fillStyle = gradient;
            this.ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
            this.ctx.fillRect(platform.x, platform.y, platform.width, 3);
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
            this.ctx.fillRect(platform.x, platform.y + platform.height - 3, platform.width, 3);
        });

        const groundGradient = this.ctx.createLinearGradient(0, 550, 0, 600);
        groundGradient.addColorStop(0, '#4a4a4a');
        groundGradient.addColorStop(0.3, '#666666');
        groundGradient.addColorStop(1, '#333333');
        this.ctx.fillStyle = groundGradient;
        this.ctx.fillRect(-this.scrollingOffset, 550, this.width + this.scrollingOffset * 2, 50);
    }
    
    drawCanvasUI() {
        // Enhanced round display
        this.ctx.fillStyle = '#ffdd00';
        this.ctx.strokeStyle = '#000000';
        this.ctx.lineWidth = 3;
        this.ctx.font = 'bold 24px "Press Start 2P"';
        this.ctx.textAlign = 'center';
        
        let displayText = '';
        if (this.gameMode === 'arcade') {
            displayText = `Wave ${this.arcadeWave}`;
        } else if (this.gameMode === 'scrolling') {
            const progress = Math.floor((this.scrollingDistance / this.scrollingGoal) * 100);
            displayText = `Progress: ${progress}%`;
        } else if (this.gameMode === 'singleplayer') {
            displayText = `Level ${this.currentLevel}`;
        } else {
            displayText = `Round ${this.round}`;
        }
        
        this.ctx.strokeText(displayText, this.width / 2, 40);
        this.ctx.fillText(displayText, this.width / 2, 40);
        
        // Show difficulty and combo in single player modes
        if (this.gameMode === 'singleplayer' || this.gameMode === 'arcade' || this.gameMode === 'scrolling') {
            this.ctx.font = 'bold 16px "Press Start 2P"';
            
            if (this.gameMode === 'singleplayer') {
                this.ctx.fillText(`AI Level: ${this.aiDifficulty}`, this.width / 2, 65);
            }
            
            // Show active combo
            if (this.comboCount > 1) {
                this.ctx.fillStyle = '#ff6600';
                this.ctx.font = 'bold 20px "Press Start 2P"';
                this.ctx.fillText(`${this.comboCount}x COMBO!`, this.width / 2, 90);
                this.ctx.fillStyle = '#ffdd00'; // Reset color
            }
        }
        
        // Show pause overlay
        if (this.isPaused) {
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            this.ctx.fillRect(0, 0, this.width, this.height);
            
            this.ctx.fillStyle = '#ffffff';
            this.ctx.font = 'bold 32px "Press Start 2P"';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('PAUSED', this.width / 2, this.height / 2 - 20);
            
            this.ctx.font = 'bold 16px "Press Start 2P"';
            this.ctx.fillText('Press SPACE to Resume', this.width / 2, this.height / 2 + 20);
            this.ctx.fillText('Press ESC to Pause/Resume', this.width / 2, this.height / 2 + 50);
        }
        
        // Player status indicators
        this.drawPlayerStatus();
    }
    
    drawPlayerStatus() {
        const p1StatusX = 50;
        const p2StatusX = this.width - 50;
        const statusY = 100;
        
        // Player 1 status
        if (this.player1.isBlocking) {
            this.ctx.fillStyle = 'rgba(0, 150, 255, 0.8)';
            this.ctx.fillText('BLOCKING', p1StatusX, statusY);
        }
        if (this.player1.isStunned) {
            this.ctx.fillStyle = 'rgba(255, 100, 100, 0.8)';
            this.ctx.fillText('STUNNED', p1StatusX, statusY + 30);
        }
        
        // Player 2 status (only in multiplayer)
        if (this.gameMode === 'multiplayer') {
            if (this.player2.isBlocking) {
                this.ctx.fillStyle = 'rgba(0, 150, 255, 0.8)';
                this.ctx.fillText('BLOCKING', p2StatusX, statusY);
            }
            if (this.player2.isStunned) {
                this.ctx.fillStyle = 'rgba(255, 100, 100, 0.8)';
                this.ctx.fillText('STUNNED', p2StatusX, statusY + 30);
            }
        }
    }
}

// Enhanced Player class with power-up support
class Player {
    constructor(x, y, color, id) {
        this.x = x;
        this.y = y;
        this.width = 30;
        this.height = 50;
        this.color = color;
        this.id = id;
        
        // Stats
        this.health = 100;
        this.maxHealth = 100;
        this.specialMeter = 0;
        this.maxSpecial = 100;
        
        // Physics
        this.velocityX = 0;
        this.velocityY = 0;
        this.baseSpeed = 300;
        this.speed = this.baseSpeed;
        this.baseJumpPower = 600;
        this.jumpPower = this.baseJumpPower;
        this.gravity = 1500;
        this.onGround = false;
        this.facing = 1; // 1 for right, -1 for left
        
        // Combat
        this.lastAttackTime = 0;
        this.baseAttackCooldown = 400;
        this.attackCooldown = this.baseAttackCooldown;
        this.lastSpecialTime = 0;
        this.specialCooldown = 2000;
        this.isAttacking = false;
        this.attackDuration = 200;
        this.isBlocking = false;
        this.isStunned = false;
        this.stunEndTime = 0;
        this.lastJumpTime = 0;
        
        // Power-up timers
        this.speedBoostTimer = 0;
        this.jumpBoostTimer = 0;
        this.attackBoostTimer = 0;
        
        // Animation
        this.animationFrame = 0;
        this.animationSpeed = 0.2;
        this.isMoving = false;
    }
    
    update(deltaTime, keys, platforms, opponent) {
        const dt = deltaTime / 1000;
        
        // Update stun status
        if (this.isStunned && Date.now() > this.stunEndTime) {
            this.isStunned = false;
        }
        
        // Update power-up timers
        this.updatePowerUpTimers(dt);
        
        if (!this.isStunned) {
            this.handleInput(keys, dt, opponent);
        }
        
        // Apply physics
        this.applyPhysics(dt);
        
        // Handle collisions
        this.handleCollisions(platforms, dt);
        
        // Update animation
        this.updateAnimation(dt);
        
        // Regenerate special meter slowly
        if (this.specialMeter < this.maxSpecial) {
            this.specialMeter = Math.min(this.maxSpecial, this.specialMeter + 5 * dt);
        }
    }
    
    updatePowerUpTimers(dt) {
        // Speed boost
        if (this.speedBoostTimer > 0) {
            this.speedBoostTimer -= dt;
            if (this.speedBoostTimer <= 0) {
                this.speed = this.baseSpeed;
            }
        }
        
        // Jump boost
        if (this.jumpBoostTimer > 0) {
            this.jumpBoostTimer -= dt;
            if (this.jumpBoostTimer <= 0) {
                this.jumpPower = this.baseJumpPower;
            }
        }
        
        // Attack boost
        if (this.attackBoostTimer > 0) {
            this.attackBoostTimer -= dt;
            if (this.attackBoostTimer <= 0) {
                this.attackCooldown = this.baseAttackCooldown;
            }
        }
    }
    
    applySpeedBoost() {
        this.speedBoostTimer = 10; // 10 seconds
        this.speed = this.baseSpeed * 1.5;
    }
    
    applyJumpBoost() {
        this.jumpBoostTimer = 10; // 10 seconds
        this.jumpPower = this.baseJumpPower * 1.3;
    }
    
    applyAttackBoost() {
        this.attackBoostTimer = 10; // 10 seconds
        this.attackCooldown = this.baseAttackCooldown * 0.5;
    }
    
    handleInput(keys, dt, opponent) {
        this.velocityX = 0;
        this.isMoving = false;
        this.isBlocking = false;
        
        if (this.id === 'player1') {
            // Movement
            if (keys.KeyA) {
                this.velocityX = -this.speed;
                this.facing = -1;
                this.isMoving = true;
            }
            if (keys.KeyD) {
                this.velocityX = this.speed;
                this.facing = 1;
                this.isMoving = true;
            }
            if (keys.KeyW && this.onGround) {
                this.jump();
            }
            // Blocking
            if (keys.KeyS) {
                this.isBlocking = true;
                this.velocityX = 0;
            }
        } else {
            // Movement
            if (keys.ArrowLeft) {
                this.velocityX = -this.speed;
                this.facing = -1;
                this.isMoving = true;
            }
            if (keys.ArrowRight) {
                this.velocityX = this.speed;
                this.facing = 1;
                this.isMoving = true;
            }
            if (keys.ArrowUp && this.onGround) {
                this.jump();
            }
            // Blocking
            if (keys.ArrowDown) {
                this.isBlocking = true;
                this.velocityX = 0;
            }
        }
        
        // Face opponent in multiplayer
        if (opponent) {
            if (this.x < opponent.x) this.facing = 1;
            else this.facing = -1;
        }
    }
    
    jump() {
        if (Date.now() - this.lastJumpTime > 200) {
            this.velocityY = -this.jumpPower;
            this.onGround = false;
            this.lastJumpTime = Date.now();
            // Create jump effect
            if (typeof game !== 'undefined') {
                game.createJumpEffect(this.x + this.width/2, this.y + this.height);
                // Jump sound effect
                game.playSound(250, 0.2, 'sine', 0.3);
            }
        }
    }
    
    applyPhysics(dt) {
        // Apply gravity
        if (!this.onGround) {
            this.velocityY += this.gravity * dt;
        }
        
        // Update position
        this.x += this.velocityX * dt;
        this.y += this.velocityY * dt;
        
        // Keep player in bounds (for scrolling, only left bound matters)
        this.x = Math.max(0, this.x);
        if (game && (game.gameMode === 'multiplayer' || game.gameMode === 'arcade')) {
            this.x = Math.min(800 - this.width, this.x);
        }
    }
    
    handleCollisions(platforms, dt) {
        this.onGround = false;
        
        platforms.forEach(platform => {
            if (this.x < platform.x + platform.width &&
                this.x + this.width > platform.x &&
                this.y < platform.y + platform.height &&
                this.y + this.height > platform.y) {
                
                // Landing on top
                const prevY = this.y - this.velocityY * dt;
                if (this.velocityY > 0 && prevY + this.height <= platform.y) {
                    this.y = platform.y - this.height;
                    this.velocityY = 0;
                    this.onGround = true;
                }
                // Hitting from below
                else if (this.velocityY < 0 && this.y > platform.y) {
                    this.y = platform.y + platform.height;
                    this.velocityY = 0;
                }
            }
        });
        
        // Ground collision
        if (this.y + this.height >= 550) {
            this.y = 550 - this.height;
            this.velocityY = 0;
            this.onGround = true;
        }
    }
    
    updateAnimation(dt) {
        if (this.isMoving || !this.onGround) {
            this.animationFrame += this.animationSpeed * dt * 60;
        } else {
            this.animationFrame += this.animationSpeed * dt * 30;
        }
        
        // Ground collision
        if (this.y + this.height >= 550) {
            this.y = 550 - this.height;
            this.velocityY = 0;
            this.onGround = true;
        }
    }
    
    canAttack() {
        return Date.now() - this.lastAttackTime > this.attackCooldown;
    }
    
    canSpecial() {
        return this.specialMeter >= 50 && Date.now() - this.lastSpecialTime > this.specialCooldown;
    }
    
    attack() {
        this.lastAttackTime = Date.now();
        this.isAttacking = true;
        setTimeout(() => this.isAttacking = false, this.attackDuration);
    }
    
    specialAttack() {
        this.lastSpecialTime = Date.now();
        this.specialMeter = Math.max(0, this.specialMeter - 50);
        this.isAttacking = true;
        setTimeout(() => this.isAttacking = false, this.attackDuration * 1.5);
    }
    
    takeDamage(amount) {
        this.health = Math.max(0, this.health - amount);
        this.specialMeter = Math.min(this.maxSpecial, this.specialMeter + amount * 0.5);
    }
    
    applyKnockback(forceX, forceY) {
        this.velocityX += forceX;
        this.velocityY += forceY;
    }
    
    stun(duration) {
        this.isStunned = true;
        this.stunEndTime = Date.now() + duration;
    }
    
    reset(x, y) {
        this.x = x;
        this.y = y;
        this.health = 100;
        this.specialMeter = 0;
        this.velocityX = 0;
        this.velocityY = 0;
        this.isAttacking = false;
        this.isBlocking = false;
        this.isStunned = false;
        this.facing = this.id === 'player1' ? 1 : -1;
        this.speedBoostTimer = 0;
        this.jumpBoostTimer = 0;
        this.attackBoostTimer = 0;
        this.speed = this.baseSpeed;
        this.jumpPower = this.baseJumpPower;
        this.attackCooldown = this.baseAttackCooldown;
    }
    
    render(ctx) {
        ctx.save();
        
        // Apply effects based on state
        if (this.isStunned) {
            ctx.globalAlpha = 0.7;
            const wobble = Math.sin(Date.now() * 0.02) * 2;
            ctx.translate(wobble, 0);
        }
        
        if (this.isBlocking) {
            ctx.shadowColor = 'rgba(0, 150, 255, 0.8)';
            ctx.shadowBlur = 10;
        }
        
        if (this.isAttacking) {
            ctx.shadowColor = 'rgba(255, 255, 0, 0.8)';
            ctx.shadowBlur = 15;
        }
        
        // Power-up effects
        if (this.speedBoostTimer > 0) {
            ctx.shadowColor = 'rgba(255, 255, 0, 0.6)';
            ctx.shadowBlur = 20;
        }
        if (this.jumpBoostTimer > 0) {
            ctx.shadowColor = 'rgba(0, 255, 0, 0.6)';
            ctx.shadowBlur = 20;
        }
        if (this.attackBoostTimer > 0) {
            ctx.shadowColor = 'rgba(255, 0, 0, 0.6)';
            ctx.shadowBlur = 20;
        }
        
        // Draw enhanced player body
        this.drawPlayerBody(ctx);
        
        // Draw attack effects
        if (this.isAttacking) {
            this.drawAttackEffect(ctx);
        }
        
        // Draw blocking effect
        if (this.isBlocking) {
            this.drawBlockingEffect(ctx);
        }
        
        ctx.restore();
    }
    
    drawPlayerBody(ctx) {
        const pulse = Math.sin(this.animationFrame) * 2;
        const bob = this.isMoving ? Math.sin(this.animationFrame * 4) * 1 : 0;

        if (this.spriteImg && this.spriteImg.complete) {
            ctx.save();
            const scaleX = this.facing >= 0 ? 1 : -1;
            const drawWidth = this.width;
            const drawHeight = this.height;
            const translateX = this.facing >= 0 ? this.x : this.x + drawWidth;
            ctx.translate(translateX, this.y + bob);
            ctx.scale(scaleX, 1);
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(this.spriteImg, 0, 0, drawWidth, drawHeight);
            ctx.restore();
        } else {
            // Fallback: draw styled rectangle character
            // Main body with gradient
            const gradient = ctx.createLinearGradient(this.x, this.y, this.x, this.y + this.height);
            gradient.addColorStop(0, this.color);
            gradient.addColorStop(1, this.darkenColor(this.color));
            ctx.fillStyle = gradient;

            // Body with animation
            ctx.fillRect(this.x, this.y + bob, this.width, this.height - bob);

            // Outline
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 2;
            ctx.strokeRect(this.x, this.y + bob, this.width, this.height - bob);

            // Enhanced face
            ctx.fillStyle = '#000000';
            const eyeOffset = this.facing > 0 ? 0 : 5;
            ctx.fillRect(this.x + 8 + eyeOffset, this.y + 8 + bob, 3, 3);
            ctx.fillRect(this.x + 19 + eyeOffset, this.y + 8 + bob, 3, 3);

            // Animated mouth
            const mouthWidth = this.isAttacking ? 8 : 10;
            ctx.fillRect(this.x + 10, this.y + 18 + bob + pulse * 0.5, mouthWidth, 2);

            // Arms (simple animation)
            ctx.fillStyle = this.color;
            const armSwing = this.isMoving ? Math.sin(this.animationFrame * 4) * 3 : 0;
            ctx.fillRect(this.x - 5, this.y + 15 + bob + armSwing, 8, 15);
            ctx.fillRect(this.x + this.width - 3, this.y + 15 + bob - armSwing, 8, 15);
        }
    }
    
    drawAttackEffect(ctx) {
        const attackRange = 40;
        const gradient = ctx.createRadialGradient(
            this.x + this.width/2, this.y + this.height/2, 0,
            this.x + this.width/2, this.y + this.height/2, attackRange
        );
        gradient.addColorStop(0, 'rgba(255, 255, 0, 0.6)');
        gradient.addColorStop(1, 'rgba(255, 255, 0, 0)');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(
            this.x - attackRange/2 + this.facing * 10,
            this.y - 10,
            this.width + attackRange,
            this.height + 20
        );
    }
    
    drawBlockingEffect(ctx) {
        ctx.strokeStyle = 'rgba(0, 150, 255, 0.8)';
        ctx.lineWidth = 3;
        ctx.setLineDash([5, 5]);
        ctx.strokeRect(this.x - 5, this.y - 5, this.width + 10, this.height + 10);
        ctx.setLineDash([]);
    }
    
    darkenColor(color) {
        // Simple color darkening
        const hex = color.replace('#', '');
        const r = Math.max(0, parseInt(hex.substr(0, 2), 16) - 40);
        const g = Math.max(0, parseInt(hex.substr(2, 2), 16) - 40);
        const b = Math.max(0, parseInt(hex.substr(4, 2), 16) - 40);
        return `rgb(${r}, ${g}, ${b})`;
    }
}

// Enemy class for single player mode
class Enemy {
    constructor(x, y, type = 'basic') {
        this.x = x;
        this.y = y;
        this.width = 25;
        this.height = 40;
        this.type = type;
        
        // Set health based on enemy type
        switch(type) {
            case 'flying':
                this.health = 30;
                break;
            case 'fast':
                this.health = 40;
                break;
            case 'tank':
                this.health = 100;
                break;
            default: // basic
                this.health = 50;
        }
        this.maxHealth = this.health;
        this.isDead = false;
        this.deathTimer = 1000; // milliseconds to show death animation
        
        // AI behavior - Set speed based on enemy type
        switch(type) {
            case 'flying':
                this.speed = 100;
                break;
            case 'fast':
                this.speed = 220;
                break;
            case 'tank':
                this.speed = 80;
                this.width = 35;
                this.height = 50;
                break;
            default: // basic
                this.speed = 150;
        }
        this.detectionRange = 200;
        this.attackRange = 50;
        this.lastAttackTime = 0;
        this.attackCooldown = 2000;
        this.direction = Math.random() > 0.5 ? 1 : -1;
        this.patrolDistance = 100;
        this.startX = x;
        
        // Physics
        this.velocityX = 0;
        this.velocityY = 0;
        this.gravity = type === 'flying' ? 0 : 1500;
        this.onGround = false;
        
        // Animation
        this.animationFrame = 0;
        this.animationSpeed = 0.15;
        
        // Flying enemy specific
        this.hoverHeight = y;
        this.hoverOffset = 0;
    }
    
    update(deltaTime, platforms, player) {
        if (this.isDead) {
            this.deathTimer -= deltaTime;
            return;
        }
        
        const dt = deltaTime / 1000;
        this.animationFrame += this.animationSpeed * dt * 60;
        
        // AI behavior
        const distanceToPlayer = Math.abs(this.x - player.x);
        
        if (distanceToPlayer < this.detectionRange) {
            // Chase player
            this.direction = this.x < player.x ? 1 : -1;
            this.velocityX = this.direction * this.speed;
            
            // Attack if in range
            if (distanceToPlayer < this.attackRange && Date.now() - this.lastAttackTime > this.attackCooldown) {
                this.attack();
            }
        } else {
            // Patrol behavior
            if (Math.abs(this.x - this.startX) > this.patrolDistance) {
                this.direction *= -1;
            }
            this.velocityX = this.direction * this.speed * 0.5;
        }
        
        if (this.type === 'flying') {
            // Flying enemy movement
            this.hoverOffset += dt * 3;
            this.y = this.hoverHeight + Math.sin(this.hoverOffset) * 20;
            this.x += this.velocityX * dt;
        } else {
            // Ground enemy physics
            this.applyPhysics(dt);
            this.handleCollisions(platforms, dt);
        }
    }
    
    attack() {
        this.lastAttackTime = Date.now();
        // Create attack effect
        if (typeof game !== 'undefined') {
            game.createHitEffect(this.x + this.width/2, this.y + this.height/2);
        }
    }
    
    applyPhysics(dt) {
        // Apply gravity
        if (!this.onGround) {
            this.velocityY += this.gravity * dt;
        }
        
        // Update position
        this.x += this.velocityX * dt;
        this.y += this.velocityY * dt;
    }
    
    handleCollisions(platforms, dt) {
        this.onGround = false;
        
        platforms.forEach(platform => {
            if (this.x < platform.x + platform.width &&
                this.x + this.width > platform.x &&
                this.y < platform.y + platform.height &&
                this.y + this.height > platform.y) {
                
                // Landing on top
                const prevY = this.y - this.velocityY * dt;
                if (this.velocityY > 0 && prevY + this.height <= platform.y) {
                    this.y = platform.y - this.height;
                    this.velocityY = 0;
                    this.onGround = true;
                }
                // Hitting from below
                else if (this.velocityY < 0 && this.y > platform.y) {
                    this.y = platform.y + platform.height;
                    this.velocityY = 0;
                }
            }
        });
        
        // Ground collision
        if (this.y + this.height >= 550) {
            this.y = 550 - this.height;
            this.velocityY = 0;
            this.onGround = true;
        }
    }
    
    takeDamage(amount) {
        this.health -= amount;
        if (this.health <= 0) {
            this.isDead = true;
        }
    }
    
    render(ctx) {
        if (this.isDead && this.deathTimer <= 0) return;
        
        ctx.save();
        
        if (this.isDead) {
            ctx.globalAlpha = this.deathTimer / 1000;
            ctx.translate(0, Math.sin(Date.now() * 0.01) * 2);
        }
        
        // Enemy body color based on type
        let enemyColor;
        switch(this.type) {
            case 'flying':
                enemyColor = '#ff6600'; // Orange
                break;
            case 'fast':
                enemyColor = '#00ff66'; // Green
                break;
            case 'tank':
                enemyColor = '#ff0066'; // Pink/Red
                break;
            default: // basic
                enemyColor = '#660066'; // Purple
        }
        const gradient = ctx.createLinearGradient(this.x, this.y, this.x, this.y + this.height);
        gradient.addColorStop(0, enemyColor);
        gradient.addColorStop(1, this.darkenColor(enemyColor));
        ctx.fillStyle = gradient;
        
        // Body animation
        const pulse = Math.sin(this.animationFrame * 0.5) * 1;
        ctx.fillRect(this.x, this.y + pulse, this.width, this.height - pulse);
        
        // Outline
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1;
        ctx.strokeRect(this.x, this.y + pulse, this.width, this.height - pulse);
        
        // Eyes
        ctx.fillStyle = '#ff0000';
        ctx.fillRect(this.x + 5, this.y + 8 + pulse, 3, 3);
        ctx.fillRect(this.x + 17, this.y + 8 + pulse, 3, 3);
        
        // Health bar
        if (this.health < this.maxHealth) {
            const healthBarWidth = this.width;
            const healthBarHeight = 4;
            const healthPercent = this.health / this.maxHealth;
            
            // Background
            ctx.fillStyle = '#333333';
            ctx.fillRect(this.x, this.y - 10, healthBarWidth, healthBarHeight);
            
            // Health
            ctx.fillStyle = healthPercent > 0.5 ? '#00ff00' : healthPercent > 0.25 ? '#ffff00' : '#ff0000';
            ctx.fillRect(this.x, this.y - 10, healthBarWidth * healthPercent, healthBarHeight);
        }
        
        // Flying effect
        if (this.type === 'flying') {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
            ctx.beginPath();
            ctx.arc(this.x + this.width/2, this.y + this.height + 5, 15, 0, Math.PI * 2);
            ctx.fill();
        }
        
        ctx.restore();
    }
    
    darkenColor(color) {
        const hex = color.replace('#', '');
        const r = Math.max(0, parseInt(hex.substr(0, 2), 16) - 40);
        const g = Math.max(0, parseInt(hex.substr(2, 2), 16) - 40);
        const b = Math.max(0, parseInt(hex.substr(4, 2), 16) - 40);
        return `rgb(${r}, ${g}, ${b})`;
    }
}

// Power-up class
class PowerUp {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.width = 20;
        this.height = 20;
        this.type = type; // 'health', 'speed', 'jump', 'attack'
        this.collected = false;
        this.animationFrame = 0;
        this.bobOffset = Math.random() * Math.PI * 2;
    }
    
    update(deltaTime) {
        const dt = deltaTime / 1000;
        this.animationFrame += dt * 5;
    }
    
    render(ctx) {
        if (this.collected) return;
        
        ctx.save();
        
        // Floating animation
        const bob = Math.sin(this.animationFrame + this.bobOffset) * 5;
        const glow = Math.sin(this.animationFrame * 2) * 0.3 + 0.7;
        
        // Glow effect
        ctx.shadowBlur = 15;
        ctx.shadowColor = this.getColor();
        ctx.globalAlpha = glow;
        
        // Power-up shape based on type
        ctx.fillStyle = this.getColor();
        
        switch (this.type) {
            case 'health':
                // Cross shape
                ctx.fillRect(this.x + 8, this.y + bob, 4, 20);
                ctx.fillRect(this.x, this.y + 8 + bob, 20, 4);
                break;
            case 'speed':
                // Lightning bolt
                ctx.beginPath();
                ctx.moveTo(this.x + 5, this.y + bob);
                ctx.lineTo(this.x + 15, this.y + bob);
                ctx.lineTo(this.x + 10, this.y + 10 + bob);
                ctx.lineTo(this.x + 15, this.y + 10 + bob);
                ctx.lineTo(this.x + 5, this.y + 20 + bob);
                ctx.lineTo(this.x + 10, this.y + 10 + bob);
                ctx.lineTo(this.x + 5, this.y + 10 + bob);
                ctx.closePath();
                ctx.fill();
                break;
            case 'jump':
                // Up arrow
                ctx.beginPath();
                ctx.moveTo(this.x + 10, this.y + bob);
                ctx.lineTo(this.x + 5, this.y + 8 + bob);
                ctx.lineTo(this.x + 8, this.y + 8 + bob);
                ctx.lineTo(this.x + 8, this.y + 20 + bob);
                ctx.lineTo(this.x + 12, this.y + 20 + bob);
                ctx.lineTo(this.x + 12, this.y + 8 + bob);
                ctx.lineTo(this.x + 15, this.y + 8 + bob);
                ctx.closePath();
                ctx.fill();
                break;
            case 'attack':
                // Star
                const centerX = this.x + 10;
                const centerY = this.y + 10 + bob;
                const spikes = 5;
                const outerRadius = 10;
                const innerRadius = 5;
                
                ctx.beginPath();
                for (let i = 0; i < spikes * 2; i++) {
                    const radius = i % 2 === 0 ? outerRadius : innerRadius;
                    const angle = (i * Math.PI) / spikes;
                    const x = centerX + Math.cos(angle) * radius;
                    const y = centerY + Math.sin(angle) * radius;
                    if (i === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }
                ctx.closePath();
                ctx.fill();
                break;
        }
        
        ctx.restore();
    }
    
    getColor() {
        switch (this.type) {
            case 'health': return '#00ff00';
            case 'speed': return '#ffff00';
            case 'jump': return '#00aaff';
            case 'attack': return '#ff4444';
            default: return '#ffffff';
        }
    }
}

// Enhanced Particle system
class Particle {
    constructor(x, y, type, value = null) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.life = 1.0;
        this.maxLife = 1.0;
        this.value = value; // For combo numbers
        
        switch(type) {
            case 'hit':
                this.velocityX = (Math.random() - 0.5) * 400;
                this.velocityY = (Math.random() - 0.5) * 400;
                this.color = '#ffff00';
                this.size = Math.random() * 6 + 2;
                this.decay = 0.02;
                break;
            case 'special':
                this.velocityX = (Math.random() - 0.5) * 600;
                this.velocityY = (Math.random() - 0.5) * 600;
                this.color = '#ff00ff';
                this.size = Math.random() * 8 + 3;
                this.decay = 0.015;
                break;
            case 'block':
                this.velocityX = (Math.random() - 0.5) * 200;
                this.velocityY = (Math.random() - 0.5) * 200;
                this.color = '#00aaff';
                this.size = Math.random() * 4 + 1;
                this.decay = 0.025;
                break;
            case 'jump':
                this.velocityX = (Math.random() - 0.5) * 100;
                this.velocityY = Math.random() * -200;
                this.color = '#ffffff';
                this.size = Math.random() * 3 + 1;
                this.decay = 0.03;
                break;
            case 'heal':
                this.velocityX = (Math.random() - 0.5) * 100;
                this.velocityY = Math.random() * -150 - 50;
                this.color = '#00ff00';
                this.size = Math.random() * 4 + 2;
                this.decay = 0.02;
                break;
            case 'powerup':
                this.velocityX = (Math.random() - 0.5) * 300;
                this.velocityY = Math.random() * -200 - 100;
                this.color = '#ffd700';
                this.size = Math.random() * 5 + 2;
                this.decay = 0.015;
                break;
            case 'combo':
                this.velocityX = 0;
                this.velocityY = -120;
                this.color = '#ff6600';
                this.size = 20;
                this.decay = 0.008;
                this.isText = true;
                break;
            case 'sparkle':
                this.velocityX = (Math.random() - 0.5) * 200;
                this.velocityY = (Math.random() - 0.5) * 200;
                this.color = '#ffff00';
                this.size = Math.random() * 3 + 1;
                this.decay = 0.03;
                this.twinkle = true;
                break;
        }
    }
    
    update(deltaTime) {
        const dt = deltaTime / 1000;
        
        this.x += this.velocityX * dt;
        this.y += this.velocityY * dt;
        
        if (this.type !== 'heal' && this.type !== 'powerup') {
            this.velocityY += 500 * dt; // gravity
        }
        
        this.life -= this.decay;
        this.size *= 0.99;
    }
    
    render(ctx) {
        const alpha = this.life / this.maxLife;
        ctx.globalAlpha = alpha;
        
        if (this.isText) {
            // Render combo text
            ctx.fillStyle = this.color;
            ctx.font = `bold ${this.size}px "Press Start 2P"`;
            ctx.textAlign = 'center';
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 2;
            ctx.strokeText(`${this.value}x COMBO!`, this.x, this.y);
            ctx.fillText(`${this.value}x COMBO!`, this.x, this.y);
        } else if (this.twinkle) {
            // Twinkling sparkle effect
            const twinkleAlpha = Math.sin(Date.now() * 0.01) * 0.5 + 0.5;
            ctx.globalAlpha = alpha * twinkleAlpha;
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        } else {
            // Regular particle
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
        
        ctx.globalAlpha = 1;
    }
}

// Screen effects for dramatic moments
class ScreenEffect {
    constructor(type, color) {
        this.type = type;
        this.color = color;
        this.life = 1.0;
        this.maxLife = 1.0;
        
        switch(type) {
            case 'victory':
                this.duration = 2000;
                break;
        }
    }
    
    update(deltaTime) {
        this.life -= deltaTime / this.duration;
    }
    
    render(ctx) {
        if (this.type === 'victory') {
            const alpha = Math.sin(this.life * Math.PI) * 0.3;
            ctx.fillStyle = this.color.replace(')', `, ${alpha})`).replace('rgb', 'rgba');
            ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        }
    }
}

// Initialize enhanced game
let game;
window.addEventListener('DOMContentLoaded', () => {
    game = new Game();
});