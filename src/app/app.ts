import { AfterViewInit,Component,ElementRef,OnDestroy,signal,ViewChild,} 
from '@angular/core';
import { RouterOutlet } from '@angular/router';

interface Player {
  x: number;
  y: number;
  width: number;
  height: number;
  velocityX: number;
}

interface Ball {
  x: number;
  y: number;
  width: number;
  height: number;
  velocityX: number;
  velocityY: number;
}

interface Block {
  x: number;
  y: number;
  width: number;
  height: number;
  break: boolean;
}

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App implements AfterViewInit, OnDestroy {
  @ViewChild('board') boardRef!: ElementRef<HTMLCanvasElement>;

  protected readonly title = signal('brick_game');

  board!: HTMLCanvasElement;
  boardWidth: number = 800;
  boardHeight: number = 600;
  context: CanvasRenderingContext2D | null = null;

  playerWidth: number = 80;
  playerHeight: number = 10;
  playerVelocityX: number = 10;

  player: Player = {
    x: this.boardWidth / 2 - this.playerWidth / 2,
    y: this.boardHeight - this.playerHeight - 5,
    width: this.playerWidth,
    height: this.playerHeight,
    velocityX: this.playerVelocityX,
  };

  ballWidth: number = 10;
  ballHeight: number = 10;
  ballVelocityX: number = 3;
  ballVelocityY: number = 2;

  ball: Ball = {
    x: this.boardWidth / 2,
    y: this.boardHeight / 2,
    width: this.ballWidth,
    height: this.ballHeight,
    velocityX: this.ballVelocityX,
    velocityY: this.ballVelocityY,
  };

  blockArray: Block[] = [];
  blockWidth: number = 50;
  blockHeight: number = 10;
  blockColumns: number = 8;
  blockRows: number = 3;
  blockMaxRows: number = 10;
  blockCount: number = 0;

  blockX: number = 15;
  blockY: number = 45;

  score: number = 0;
  gameOver: boolean = false;

  private animationFrameId: number | null = null;
  private handleKeyDown = (e: KeyboardEvent) => this.movePlayer(e);

  ngAfterViewInit(): void {
    this.board = this.boardRef.nativeElement;
    this.board.height = this.boardHeight;
    this.board.width = this.boardWidth;
    this.context = this.board.getContext('2d');

    if (!this.context) return;

    this.context.fillStyle = 'skyblue';
    this.context.fillRect(
      this.player.x,
      this.player.y,
      this.player.width,
      this.player.height
    );

    this.createBlocks();
    document.addEventListener('keydown', this.handleKeyDown);
    this.animationFrameId = requestAnimationFrame(() => this.update());
  }

  ngOnDestroy(): void {
    document.removeEventListener('keydown', this.handleKeyDown);
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
    }
  }

  update(): void {
    this.animationFrameId = requestAnimationFrame(() => this.update());

    if (this.gameOver || !this.context) {
      return;
    }

    this.context.clearRect(0, 0, this.board.width, this.board.height);

    this.context.fillStyle = 'lightgreen';
    this.context.fillRect(
      this.player.x,
      this.player.y,
      this.player.width,
      this.player.height
    );

    this.context.fillStyle = 'white';
    this.ball.x += this.ball.velocityX;
    this.ball.y += this.ball.velocityY;
    this.context.fillRect(
      this.ball.x,
      this.ball.y,
      this.ball.width,
      this.ball.height
    );

    if (
      this.topCollision(this.ball, this.player) ||
      this.bottomCollision(this.ball, this.player)
    ) {
      this.ball.velocityY *= -1;
    } else if (
      this.leftCollision(this.ball, this.player) ||
      this.rightCollision(this.ball, this.player)
    ) {
      this.ball.velocityX *= -1;
    }

    if (this.ball.y <= 0) {
      this.ball.velocityY *= -1;
    } else if (this.ball.x <= 0 || this.ball.x + this.ball.width >= this.boardWidth) {
      this.ball.velocityX *= -1;
    } else if (this.ball.y + this.ball.height >= this.boardHeight) {
      this.context.font = '20px sans-serif';
      this.context.fillText("Game Over: Press 'Space' to Restart", 250, 400);
      this.gameOver = true;
    }

    this.context.fillStyle = 'skyblue';
    for (let i = 0; i < this.blockArray.length; i++) {
      const block = this.blockArray[i];
      if (!block.break) {
        if (
          this.topCollision(this.ball, block) ||
          this.bottomCollision(this.ball, block)
        ) {
          block.break = true;
          this.ball.velocityY *= -1;
          this.score += 100;
          this.blockCount -= 1;
        } else if (
          this.leftCollision(this.ball, block) ||
          this.rightCollision(this.ball, block)
        ) {
          block.break = true;
          this.ball.velocityX *= -1;
          this.score += 100;
          this.blockCount -= 1;
        }
        this.context.fillRect(block.x, block.y, block.width, block.height);
      }
    }

    if (this.blockCount === 0) {
      this.score += 100 * this.blockRows * this.blockColumns;
      this.blockRows = Math.min(this.blockRows + 1, this.blockMaxRows);
      this.createBlocks();
    }

    this.context.font = '20px sans-serif';
    this.context.fillText(`Score: ${this.score}`, 10, 25);
  }

  outOfBounds(xPosition: number): boolean {
    return xPosition < 0 || xPosition + this.playerWidth > this.boardWidth;
  }

  movePlayer(e: KeyboardEvent): void {
    if (this.gameOver) {
      if (e.code === 'Space') {
        this.resetGame();
        console.log('RESET');
      }
      return;
    }

    if (e.code === 'ArrowLeft') {
      const nextPlayerX = this.player.x - this.player.velocityX;
      if (!this.outOfBounds(nextPlayerX)) {
        this.player.x = nextPlayerX;
      }
    } else if (e.code === 'ArrowRight') {
      const nextPlayerX = this.player.x + this.player.velocityX;
      if (!this.outOfBounds(nextPlayerX)) {
        this.player.x = nextPlayerX;
      }
    }
  }

  detectCollision(
    a: { x: number; y: number; width: number; height: number },
    b: { x: number; y: number; width: number; height: number }
  ): boolean {
    return (
      a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y
    );
  }

  topCollision(
    ball: Ball,
    block: { x: number; y: number; width: number; height: number }
  ): boolean {
    return this.detectCollision(ball, block) && ball.y + ball.height >= block.y;
  }

  bottomCollision(
    ball: Ball,
    block: { x: number; y: number; width: number; height: number }
  ): boolean {
    return this.detectCollision(ball, block) && block.y + block.height >= ball.y;
  }

  leftCollision(
    ball: Ball,
    block: { x: number; y: number; width: number; height: number }
  ): boolean {
    return this.detectCollision(ball, block) && ball.x + ball.width >= block.x;
  }

  rightCollision(
    ball: Ball,
    block: { x: number; y: number; width: number; height: number }
  ): boolean {
    return this.detectCollision(ball, block) && block.x + block.width >= ball.x;
  }

  createBlocks(): void {
  this.blockArray = [];

  const horizontalMargin = 15; 
  const gap = 10; 
  const availableWidth =
    this.boardWidth - horizontalMargin * 2 - gap * (this.blockColumns - 1);
  const dynamicBlockWidth = availableWidth / this.blockColumns;

  for (let c = 0; c < this.blockColumns; c++) {
    for (let r = 0; r < this.blockRows; r++) {
      const block: Block = {
        x: horizontalMargin + c * (dynamicBlockWidth + gap),
        y: this.blockY + r * (this.blockHeight + 10),
        width: dynamicBlockWidth,
        height: this.blockHeight,
        break: false,
      };
      this.blockArray.push(block);
    }
  }
  this.blockCount = this.blockArray.length;
}

  resetGame(): void {
    this.gameOver = false;
    this.player = {
      x: this.boardWidth / 2 - this.playerWidth / 2,
      y: this.boardHeight - this.playerHeight - 5,
      width: this.playerWidth,
      height: this.playerHeight,
      velocityX: this.playerVelocityX,
    };
    this.ball = {
      x: this.boardWidth / 2,
      y: this.boardHeight / 2,
      width: this.ballWidth,
      height: this.ballHeight,
      velocityX: this.ballVelocityX,
      velocityY: this.ballVelocityY,
    };
    this.blockArray = [];
    this.blockRows = 3;
    this.score = 0;
    this.createBlocks();
  }
}