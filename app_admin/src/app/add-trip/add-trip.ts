import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { TripDataService } from '../services/trip-data';

/**
 * @component AddTrip
 * Reactive form for creating a new trip. All fields required.
 * Navigates to '/' on success; API enforces JWT as a second auth layer.
 */
@Component({
  selector: 'app-add-trip',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './add-trip.html',
  styleUrl: './add-trip.css'
})
export class AddTrip implements OnInit {
  /** Reactive form group for all trip fields. */
  public addForm!: FormGroup;
  /** Enables validation error display after first submission attempt. */
  submitted = false;

  constructor(
    private formBuilder: FormBuilder,
    public router: Router,
    private tripService: TripDataService
  ) {}

  /** Builds the form. _id left empty — assigned by MongoDB on insert. */
  ngOnInit() {
    this.addForm = this.formBuilder.group({
      _id:         [],
      code:        ['', Validators.required],
      name:        ['', Validators.required],
      length:      ['', Validators.required],
      start:       ['', Validators.required],
      resort:      ['', Validators.required],
      perPerson:   ['', Validators.required],
      image:       ['', Validators.required],
      description: ['', Validators.required]
    });
  }

  /** Submits the form if valid, then navigates to the trip listing. */
  public onSubmit() {
    this.submitted = true;
    if (this.addForm.valid) {
      this.tripService.addTrip(this.addForm.value)
        .subscribe({
          next: (data: any) => {
            console.log('Trip created:', data);
            this.router.navigate(['']);
          },
          error: (error: any) => {
            console.error('AddTrip.onSubmit error:', error);
          }
        });
    }
  }

  /** Shorthand for template access to form controls (f.code, f.name, etc.). */
  get f() { return this.addForm.controls; }
}