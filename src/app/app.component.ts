import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

interface CatCard {
  id: number;
  url: string;
  liked?: boolean | null;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'paws-preferences';
  cards: CatCard[] = [];
  likedCards: CatCard[] = [];
  topIndex = 0;

  dragging = false;
  startX = 0;
  startY = 0;
  currentX = 0;
  currentY = 0;
  rotation = 0;

  SWIPE_THRESHOLD = 110;

  constructor() {
    this.loadCards();
  }

  // Load random cat images
  loadCards() {
    this.cards = [];
    for (let i = 0; i < 12; i++) {
      this.cards.push({
        id: i,
        url: `https://cataas.com/cat?${Date.now() + i}`
      });
    }
  }

  // Start dragging
  onPointerDown(event: PointerEvent, index: number) {
    if (index !== this.topIndex) return;

    event.preventDefault();
    this.dragging = true;
    this.startX = event.clientX;
    this.startY = event.clientY;
  }

  // Move card
  onPointerMove(event: PointerEvent, index: number) {
    if (!this.dragging || index !== this.topIndex) return;

    event.preventDefault();
    this.currentX = event.clientX - this.startX;
    this.currentY = event.clientY - this.startY;
    this.rotation = this.currentX / 20;
  }

  // Release card
  onPointerUp(event: PointerEvent, index: number) {
  if (!this.dragging || index !== this.topIndex) return;

  this.dragging = false;

  if (this.currentX > this.SWIPE_THRESHOLD) {
    this.vote(true);
  } else if (this.currentX < -this.SWIPE_THRESHOLD) {
    this.vote(false);
  } else {
    this.resetDrag();
  }
}

  // Handle like/dislike
  vote(liked: boolean) {
    const card = this.cards[this.topIndex];
    card.liked = liked;

    if (liked) this.likedCards.push(card);

    this.topIndex++;
    this.resetDrag();
  }

  resetDrag() {
    this.currentX = 0;
    this.currentY = 0;
    this.rotation = 0;
  }

  // Button actions
  voteLike() {
    if (this.topIndex < this.cards.length) this.vote(true);
  }

  voteDislike() {
    if (this.topIndex < this.cards.length) this.vote(false);
  }

  restart() {
    this.topIndex = 0;
    this.likedCards = [];
    this.loadCards();
  }

  cardStyle(index: number) {
    if (index < this.topIndex) {
      return { display: 'none' };
    }

    if (index === this.topIndex) {
      return {
        transform: `translate(${this.currentX}px, ${this.currentY}px) rotate(${this.rotation}deg)`,
        zIndex: 100 - index
      };
    }

    const offset = index - this.topIndex;
    return {
      transform: `scale(${1 - offset * 0.02}) translateY(${offset * 10}px)`,
      zIndex: 100 - index
    };
  }
}
