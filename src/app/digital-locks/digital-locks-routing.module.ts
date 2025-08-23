import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DevicesComponent } from './devices/devices.component';
import { PropertiesComponent } from './properties/properties.component';
import { BookingsComponent } from './bookings/bookings.component';
import { StaffComponent } from './staff/staff.component';
import { ReservationsComponent } from './reservations/reservations.component';
import { ListingsComponent } from './listings/listings.component';
import { ListingDetailsComponent } from './listing-details/listing-details.component';

const routes: Routes = [
  {
    path:'devices',
    component: DevicesComponent
  },
  {
    path:'properties',
    component: PropertiesComponent
  },
  {
    path:'bookings',
    component:BookingsComponent
  },
  {
    path:'staff',
    component:StaffComponent
  },
  {
    path:'reservations',
    component:ReservationsComponent
  },
  {
    path:'listings',
    component:ListingsComponent,
  },
  {
    path:'listings/view/:id',
    component:ListingDetailsComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DigitalLocksRoutingModule { }
