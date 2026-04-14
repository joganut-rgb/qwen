import { Vector2 } from './Vector2';

export interface Particle {
  position: Vector2;
  velocity: Vector2;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  alpha: number;
}

export interface Orb {
  id: number;
  position: Vector2;
  radius: number;
  collected: boolean;
  type: 'normal' | 'rare' | 'legendary';
}

export interface Debris {
  id: number;
  position: Vector2;
  velocity: Vector2;
  size: number;
  rotation: number;
  rotationSpeed: number;
  type: 'asteroid' | 'satellite' | 'rocket';
}

export interface GameState {
  isPlaying: boolean;
  isGameOver: boolean;
  score: number;
  orbsCollected: number;
  orbitReversals: number;
  difficulty: 'easy' | 'normal' | 'hard';
  difficultyMultiplier: number;
}

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private dpr: number;
  
  // Game state
  private state: GameState;
  
  // Player
  private playerAngle: number;
  private playerOrbitRadius: number;
  private playerOrbitDirection: number;
  private playerOrbitSpeed: number;
  private planetPosition: Vector2;
  
  // Entities
  private particles: Particle[];
  private orbs: Orb[];
  private debris: Debris[];
  
  // Juice effects
  private screenShake: number;
  private trailPositions: Vector2[];
  private maxTrailLength: number;
  
  // Callbacks
  onScoreChange?: (score: number) => void;
  onOrbCollect?: (orbs: number) => void;
  onGameOver?: (score: number, orbs: number) => void;
  onReversal?: () => void;
  
  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    
    // Dynamic DPR scaling
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    this.dpr = isMobile ? 1.2 : 2.0;
    
    this.resize();
    
    // Initialize game state
    this.state = {
      isPlaying: false,
      isGameOver: false,
      score: 0,
      orbsCollected: 0,
      orbitReversals: 0,
      difficulty: 'normal',
      difficultyMultiplier: 2,
    };
    
    // Player initialization
    this.playerAngle = 0;
    this.playerOrbitRadius = 80;
    this.playerOrbitDirection = 1;
    this.playerOrbitSpeed = 0.03;
    this.planetPosition = new Vector2(0, 0);
    
    // Entity arrays
    this.particles = [];
    this.orbs = [];
    this.debris = [];
    
    // Juice
    this.screenShake = 0;
    this.trailPositions = [];
    this.maxTrailLength = isMobile ? 8 : 15;
    
    window.addEventListener('resize', () => this.resize());
  }
  
  resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    this.canvas.width = rect.width * this.dpr;
    this.canvas.height = rect.height * this.dpr;
    this.ctx.scale(this.dpr, this.dpr);
    this.ctx.imageSmoothingEnabled = false;
    
    // Center planet
    this.planetPosition = new Vector2(rect.width / 2, rect.height / 2);
  }
  
  startGame(): void {
    this.state = {
      isPlaying: true,
      isGameOver: false,
      score: 0,
      orbsCollected: 0,
      orbitReversals: 0,
      difficulty: 'normal',
      difficultyMultiplier: 2,
    };
    
    this.playerAngle = 0;
    this.orbs = [];
    this.debris = [];
    this.particles = [];
    this.trailPositions = [];
    this.screenShake = 0;
    
    // Spawn initial debris
    for (let i = 0; i < 3; i++) {
      this.spawnDebris();
    }
  }
  
  reverseOrbit(): void {
    if (!this.state.isPlaying || this.state.isGameOver) return;
    
    this.playerOrbitDirection *= -1;
    this.state.orbitReversals++;
    
    // Create reversal particles
    const playerPos = this.getPlayerPosition();
    this.createParticles(playerPos, 8, '#8b5cf6');
    
    // Small screen shake
    this.screenShake = 3;
    
    if (this.onReversal) {
      this.onReversal();
    }
  }
  
  getPlayerPosition(): Vector2 {
    const x = this.planetPosition.x + Math.cos(this.playerAngle) * this.playerOrbitRadius;
    const y = this.planetPosition.y + Math.sin(this.playerAngle) * this.playerOrbitRadius;
    return new Vector2(x, y);
  }
  
  spawnDebris(): void {
    const angle = Math.random() * Math.PI * 2;
    const distance = Math.max(this.canvas.width, this.canvas.height) / 2 / this.dpr + 50;
    const position = new Vector2(
      this.planetPosition.x + Math.cos(angle) * distance,
      this.planetPosition.y + Math.sin(angle) * distance
    );
    
    const velocity = new Vector2(
      -Math.cos(angle) * (2 + Math.random() * 2),
      -Math.sin(angle) * (2 + Math.random() * 2)
    );
    
    const types: ('asteroid' | 'satellite' | 'rocket')[] = ['asteroid', 'satellite', 'rocket'];
    
    this.debris.push({
      id: Date.now() + Math.random(),
      position,
      velocity,
      size: 15 + Math.random() * 20,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.1,
      type: types[Math.floor(Math.random() * types.length)],
    });
  }
  
  spawnOrb(): void {
    const angle = Math.random() * Math.PI * 2;
    const distance = 60 + Math.random() * 100;
    
    const types: ('normal' | 'rare' | 'legendary')[] = ['normal', 'normal', 'normal', 'rare', 'rare', 'legendary'];
    const type = types[Math.floor(Math.random() * types.length)];
    
    this.orbs.push({
      id: Date.now() + Math.random(),
      position: new Vector2(
        this.planetPosition.x + Math.cos(angle) * distance,
        this.planetPosition.y + Math.sin(angle) * distance
      ),
      radius: type === 'legendary' ? 12 : type === 'rare' ? 10 : 8,
      collected: false,
      type,
    });
  }
  
  createParticles(position: Vector2, count: number, color: string): void {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 4;
      
      this.particles.push({
        position: position.clone(),
        velocity: new Vector2(Math.cos(angle) * speed, Math.sin(angle) * speed),
        life: 1,
        maxLife: 1,
        size: 2 + Math.random() * 4,
        color,
        alpha: 1,
      });
    }
  }
  
  update(deltaTime: number): void {
    if (!this.state.isPlaying || this.state.isGameOver) return;
    
    // Update player angle
    this.playerAngle += this.playerOrbitSpeed * this.playerOrbitDirection * deltaTime;
    
    // Update trail
    const playerPos = this.getPlayerPosition();
    this.trailPositions.push(playerPos.clone());
    if (this.trailPositions.length > this.maxTrailLength) {
      this.trailPositions.shift();
    }
    
    // Update debris
    for (let i = this.debris.length - 1; i >= 0; i--) {
      const d = this.debris[i];
      d.position = d.position.add(d.velocity.clone().scale(deltaTime * 0.016));
      d.rotation += d.rotationSpeed * deltaTime;
      
      // Remove if too far
      const distFromCenter = d.position.distance(this.planetPosition);
      if (distFromCenter > Math.max(this.canvas.width, this.canvas.height) / this.dpr + 100) {
        this.debris.splice(i, 1);
        this.spawnDebris();
      }
      
      // Collision with player
      const playerDist = d.position.distance(playerPos);
      if (playerDist < d.size + 12) {
        this.gameOver();
        return;
      }
    }
    
    // Update orbs
    if (this.orbs.length < 3 && Math.random() < 0.02) {
      this.spawnOrb();
    }
    
    for (let i = this.orbs.length - 1; i >= 0; i--) {
      const orb = this.orbs[i];
      
      // Magnet effect (upgrade could increase range)
      const dist = orb.position.distance(playerPos);
      if (dist < 50) {
        orb.position = orb.position.lerp(playerPos, 0.1);
      }
      
      // Collection
      if (dist < 20) {
        const orbValue = orb.type === 'legendary' ? 5 : orb.type === 'rare' ? 3 : 1;
        this.state.orbsCollected += orbValue;
        this.state.score += orbValue * 10 * this.state.difficultyMultiplier;
        
        this.createParticles(orb.position, 5, this.getOrbColor(orb.type));
        this.orbs.splice(i, 1);
        
        if (this.onScoreChange) this.onScoreChange(this.state.score);
        if (this.onOrbCollect) this.onOrbCollect(this.state.orbsCollected);
      }
    }
    
    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.position = p.position.add(p.velocity.clone().scale(deltaTime * 0.016));
      p.life -= deltaTime * 0.002;
      p.alpha = p.life / p.maxLife;
      
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
    
    // Update screen shake
    if (this.screenShake > 0) {
      this.screenShake -= deltaTime * 0.003;
    }
    
    // Passive score increase
    this.state.score += deltaTime * 0.01 * this.state.difficultyMultiplier;
    if (this.onScoreChange) this.onScoreChange(Math.floor(this.state.score));
    
    // Difficulty progression
    this.updateDifficulty();
  }
  
  updateDifficulty(): void {
    const elapsed = Date.now();
    if (elapsed % 10000 < 50) {
      // Increase difficulty every 10 seconds
      if (this.state.difficulty === 'easy') {
        this.state.difficulty = 'normal';
        this.state.difficultyMultiplier = 2;
      } else if (this.state.difficulty === 'normal') {
        this.state.difficulty = 'hard';
        this.state.difficultyMultiplier = 5;
      }
    }
  }
  
  getOrbColor(type: string): string {
    switch (type) {
      case 'legendary': return '#f97316';
      case 'rare': return '#8b5cf6';
      default: return '#22c55e';
    }
  }
  
  gameOver(): void {
    this.state.isGameOver = true;
    this.state.isPlaying = false;
    this.screenShake = 10;
    this.createParticles(this.getPlayerPosition(), 20, '#ef4444');
    
    if (this.onGameOver) {
      this.onGameOver(Math.floor(this.state.score), this.state.orbsCollected);
    }
  }
  
  render(): void {
    const width = this.canvas.width / this.dpr;
    const height = this.canvas.height / this.dpr;
    
    // Clear with shake offset
    this.ctx.save();
    if (this.screenShake > 0) {
      const shakeX = (Math.random() - 0.5) * this.screenShake * 2;
      const shakeY = (Math.random() - 0.5) * this.screenShake * 2;
      this.ctx.translate(shakeX, shakeY);
    }
    
    // Clear canvas
    this.ctx.fillStyle = 'transparent';
    this.ctx.clearRect(0, 0, width, height);
    
    // Draw planet
    this.drawPlanet();
    
    // Draw trail
    this.drawTrail();
    
    // Draw orbs
    this.orbs.forEach((orb) => this.drawOrb(orb));
    
    // Draw debris
    this.debris.forEach((d) => this.drawDebris(d));
    
    // Draw player
    this.drawPlayer();
    
    // Draw particles
    this.particles.forEach((p) => this.drawParticle(p));
    
    this.ctx.restore();
  }
  
  drawPlanet(): void {
    const ctx = this.ctx;
    const pos = this.planetPosition;
    
    // Planet body
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, 50, 0, Math.PI * 2);
    ctx.fillStyle = '#0ea5e9';
    ctx.fill();
    
    // Outline
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#000';
    ctx.lineJoin = 'round';
    ctx.stroke();
    
    // Craters
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.arc(pos.x - 15, pos.y - 10, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    
    ctx.beginPath();
    ctx.arc(pos.x + 20, pos.y + 15, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    
    ctx.beginPath();
    ctx.arc(pos.x - 5, pos.y + 20, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  
  drawTrail(): void {
    if (this.trailPositions.length < 2) return;
    
    const ctx = this.ctx;
    ctx.beginPath();
    ctx.moveTo(this.trailPositions[0].x, this.trailPositions[0].y);
    
    for (let i = 1; i < this.trailPositions.length; i++) {
      ctx.lineTo(this.trailPositions[i].x, this.trailPositions[i].y);
    }
    
    ctx.strokeStyle = 'rgba(139, 92, 246, 0.5)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
  
  drawPlayer(): void {
    const pos = this.getPlayerPosition();
    const ctx = this.ctx;
    
    ctx.save();
    ctx.translate(pos.x, pos.y);
    
    // Rotate to face orbit direction
    const angle = this.playerAngle + (this.playerOrbitDirection > 0 ? Math.PI / 2 : -Math.PI / 2);
    ctx.rotate(angle);
    
    // Satellite body
    ctx.beginPath();
    ctx.ellipse(0, 0, 18, 12, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#ec4899';
    ctx.fill();
    
    // Outline
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#000';
    ctx.stroke();
    
    // Solar panels
    ctx.fillStyle = '#8b5cf6';
    ctx.fillRect(-8, -18, 16, 6);
    ctx.strokeRect(-8, -18, 16, 6);
    
    ctx.fillRect(-8, 12, 16, 6);
    ctx.strokeRect(-8, 12, 16, 6);
    
    // Antenna
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(0, -22);
    ctx.lineWidth = 2;
    ctx.stroke();
    
    ctx.beginPath();
    ctx.arc(0, -24, 3, 0, Math.PI * 2);
    ctx.fillStyle = '#f97316';
    ctx.fill();
    ctx.stroke();
    
    ctx.restore();
  }
  
  drawOrb(orb: Orb): void {
    const ctx = this.ctx;
    const color = this.getOrbColor(orb.type);
    
    // Glow
    const gradient = ctx.createRadialGradient(
      orb.position.x, orb.position.y, 0,
      orb.position.x, orb.position.y, orb.radius * 2
    );
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, 'transparent');
    
    ctx.beginPath();
    ctx.arc(orb.position.x, orb.position.y, orb.radius * 2, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();
    
    // Core
    ctx.beginPath();
    ctx.arc(orb.position.x, orb.position.y, orb.radius, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#000';
    ctx.stroke();
    
    // Sparkle
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(orb.position.x - orb.radius * 0.3, orb.position.y - orb.radius * 0.3, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  
  drawDebris(debris: Debris): void {
    const ctx = this.ctx;
    
    ctx.save();
    ctx.translate(debris.position.x, debris.position.y);
    ctx.rotate(debris.rotation);
    
    if (debris.type === 'asteroid') {
      // Irregular asteroid shape
      ctx.beginPath();
      const points = 8;
      for (let i = 0; i < points; i++) {
        const angle = (i / points) * Math.PI * 2;
        const r = debris.size * (0.7 + Math.random() * 0.3);
        const x = Math.cos(angle) * r;
        const y = Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = '#6b7280';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#000';
      ctx.stroke();
    } else if (debris.type === 'satellite') {
      // Dead satellite
      ctx.fillStyle = '#4b5563';
      ctx.fillRect(-debris.size / 2, -debris.size / 4, debris.size, debris.size / 2);
      ctx.strokeRect(-debris.size / 2, -debris.size / 4, debris.size, debris.size / 2);
    } else {
      // Rocket debris
      ctx.beginPath();
      ctx.moveTo(debris.size / 2, 0);
      ctx.lineTo(-debris.size / 4, -debris.size / 3);
      ctx.lineTo(-debris.size / 4, debris.size / 3);
      ctx.closePath();
      ctx.fillStyle = '#dc2626';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#000';
      ctx.stroke();
    }
    
    ctx.restore();
  }
  
  drawParticle(particle: Particle): void {
    const ctx = this.ctx;
    
    ctx.globalAlpha = particle.alpha;
    ctx.beginPath();
    ctx.arc(particle.position.x, particle.position.y, particle.size, 0, Math.PI * 2);
    ctx.fillStyle = particle.color;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  
  getState(): GameState {
    return { ...this.state };
  }
}
