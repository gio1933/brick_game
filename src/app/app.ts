import { AfterViewInit, Component, ElementRef, signal, ViewChild } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  //imports: [RouterOutlet],
  styleUrl: './app.css',
  templateUrl: './app.html',
})

export class App implements AfterViewInit {
  @ViewChild('board') boardRef!: ElementRef<HTMLCanvasElement>;

  protected readonly title = signal('brick_game');

  boardWidth: number = 900;
  boardHeight: number = 600;
  context: CanvasRenderingContext2D | null = null;

  ngAfterViewInit(): void {
    const canvas = this.boardRef.nativeElement;
    canvas.width = this.boardWidth;
    canvas.height = this.boardHeight;
    this.context = canvas.getContext('2d');
  }

  playerWidth: number = 100;
  playerHeight: number = 20;

  playerX: number = (this.boardWidth - this.playerWidth) / 2;
  playerY: number = this.boardHeight - this.playerHeight - 10;
  width: number = this.playerWidth;
  height: number = this.playerHeight;
}