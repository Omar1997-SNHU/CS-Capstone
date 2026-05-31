import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { TripDataService } from '../services/trip-data';
import { Trip } from '../models/trip';

/**
 * @component EditTrip
 * Pre-populated reactive form for updating an existing trip.
 * Trip code is read from sessionStorage (set by TripCardComponent).
 * Fetches current trip data from the API and patches the form on load.
 */
@Component({
  selector: 'app-edit-trip',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './edit-trip.html',
  styleUrl: './edit-trip.css'
})
export class EditTrip implements OnInit {
  /** Reactive form group for all editable trip fields. */
  public editForm!: FormGroup;
  /** Trip fetched from the API. */
  trip!: Trip;
  /** Enables validation error display after first submission attempt. */
  submitted = false;
  /** Status message shown after the API fetch attempt. */
  message: string = '';

  constructor(
    private formBuilder: FormBuilder,
    public router: Router,
    private tripDataService: TripDataService
  ) {}

  /**
   * Reads tripCode from sessionStorage, builds the form, then fetches
   * patches the existing trip data. Redirects to '/' if no code found.
   */
  ngOnInit(): void {
    const tripCode = sessionStorage.getItem('tripCode');

    if (!tripCode) {
      alert('Could not find a trip code. Returning to trip listing.');
      this.router.navigate(['']);
      return;
    }

    this.editForm = this.formBuilder.group({
      _id:         [],
      code:        [tripCode, Validators.required],
      name:        ['', Validators.required],
      length:      ['', Validators.required],
      start:       ['', Validators.required],
      resort:      ['', Validators.required],
      perPerson:   ['', Validators.required],
      image:       ['', Validators.required],
      description: ['', Validators.required]
    });

    this.tripDataService.getTrip(tripCode)
      .subscribe({
        next: (value: any) => {
          // API returns an array; extract the first element
          const tripData: Trip = Array.isArray(value) ? value[0] : value;
          this.trip = tripData;
          this.editForm.patchValue(tripData);
          this.message = tripData
            ? `Trip ${tripCode} loaded successfully.`
            : 'No trip data returned from API.';
          console.log(this.message);
        },
        error: (error: any) => {
          this.message = `Failed to load trip ${tripCode}.`;
          console.error('EditTrip.ngOnInit fetch error:', error);
        }
      });
  }

  /** Submits the form if valid, then navigates to the trip listing. */
  public onSubmit(): void {
    this.submitted = true;
    if (this.editForm.valid) {
      this.tripDataService.updateTrip(this.editForm.value)
        .subscribe({
          next: (value: any) => {
            console.log('Trip updated:', value);
            this.router.navigate(['']);
          },
          error: (error: any) => {
            console.error('EditTrip.onSubmit error:', error);
          }
        });
    }
  }

  /** Shorthand for template access to form controls (f.code, f.name, etc.). */
  get f() { return this.editForm.controls; }
}