import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import {
  CUSTOMER_REVIEWS,
  GOOGLE_REVIEW_SUMMARY,
} from '../../../core/data/google-reviews.data';

@Component({
  selector: 'app-reviews-marquee',
  imports: [MatIconModule, MatButtonModule],
  templateUrl: './reviews-marquee.component.html',
  styleUrl: './reviews-marquee.component.scss',
})
export class ReviewsMarqueeComponent {
  readonly summary = GOOGLE_REVIEW_SUMMARY;
  readonly reviews = CUSTOMER_REVIEWS;
  readonly stars = [1, 2, 3, 4, 5];
}
