import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule, NgFor } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TripCardComponent } from '../trip-card/trip-card';
import { TripDataService, SortField, SortOrder } from '../services/trip-data';
import { AuthenticationService } from '../services/authentication';
import { Trip } from '../models/trip';

@Component({
  selector: 'app-trip-listing',
  standalone: true,
  imports: [CommonModule, NgFor, FormsModule, TripCardComponent],
  templateUrl: './trip-listing.html',
  styleUrl: './trip-listing.css',
  providers: [TripDataService]
})
export class TripListingComponent implements OnInit {
  allTrips: Trip[] = [];   // source — never mutated after fetch
  trips: Trip[]    = [];   // filtered/sorted display list

  message      = '';
  searchKeyword = '';
  sortField: SortField = 'name';
  sortOrder: SortOrder = 'asc';
  minPrice = 0;
  maxPrice = 99999;

  readonly sortOptions: { value: SortField; label: string }[] = [
    { value: 'name',      label: 'Name' },
    { value: 'perPerson', label: 'Price' },
    { value: 'start',     label: 'Departure Date' },
    { value: 'length',    label: 'Duration' }
  ];

  constructor(
    private tripDataService: TripDataService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    public authService: AuthenticationService
  ) {}

  ngOnInit(): void { this.fetchTrips(); }

  public addTrip(): void { this.router.navigate(['add-trip']); }

  private fetchTrips(): void {
    this.tripDataService.getTrips().subscribe({
      next: (value: Trip[]) => {
        this.allTrips = value;
        this.applyFilters();
        this.cdr.detectChanges();
        this.message = value.length > 0 ? `${value.length} trips available.` : 'No trips found.';
      },
      error: (err: any) => {
        this.message = 'Failed to load trips. Please try again later.';
        console.error('TripListingComponent.fetchTrips error:', err);
      }
    });
  }

  // Pipeline: keyword filter → price filter → sort; allTrips is never mutated
  applyFilters(): void {
    let result = this.tripDataService.filterByKeyword(this.allTrips, this.searchKeyword);
    result = this.tripDataService.filterByPriceRange(result, this.minPrice, this.maxPrice);
    result = this.tripDataService.sortTrips(result, this.sortField, this.sortOrder);
    this.trips = result;
  }

  resetFilters(): void {
    this.searchKeyword = '';
    this.sortField = 'name';
    this.sortOrder = 'asc';
    this.minPrice = 0;
    this.maxPrice = 99999;
    this.applyFilters();
  }

  toggleSortOrder(): void {
    this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
    this.applyFilters();
  }
}