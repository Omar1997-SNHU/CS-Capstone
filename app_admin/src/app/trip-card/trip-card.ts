import { Component, OnInit, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Trip } from '../models/trip';

/**
 * @component TripCardComponent
 * Renders a single trip as a Bootstrap card.
  */
@Component({
  selector: 'app-trip-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './trip-card.html',
  styleUrl: './trip-card.css'
})
export class TripCardComponent implements OnInit {
  /** Trip data to render. */
  @Input('trip') trip!: Trip;
  /** Shows the Edit button when true. Defaults to false (read-only). */
  @Input('isLoggedIn') isLoggedIn: boolean = false;

  constructor(private router: Router) {}
  ngOnInit(): void {}

  /**
   * Stores the trip code in sessionStorage and navigates to the edit route.
   * @param trip - Trip whose code is passed to the edit form.
   */
  public editTrip(trip: Trip): void {
    sessionStorage.setItem('tripCode', trip.code);
    this.router.navigate(['edit-trip']);
  }
}