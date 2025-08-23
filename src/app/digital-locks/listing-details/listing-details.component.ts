import { ActivatedRoute, Route } from '@angular/router';
import { Component, OnInit } from '@angular/core';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { LocksService } from 'app/service/locks.service';
import { take } from 'rxjs';
import { CommonModule } from '@angular/common';
import { NgbCarouselModule } from '@ng-bootstrap/ng-bootstrap';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-listing-details',
  imports: [
    BreadcrumbComponent,
    CommonModule,
    NgbCarouselModule,
    MatIconModule
  ],
  templateUrl: './listing-details.component.html',
  styleUrl: './listing-details.component.scss'
})
export class ListingDetailsComponent implements OnInit{
   breadscrums = [
    {
      title: 'Listing Details',
      items: ['Listing'],
      active: 'Listing Details',
    },
  ]
  listingData: any;
  selectedListingId: any;
  listingDetails: any;
    constructor(
      private route: ActivatedRoute,
      private lockService: LocksService
    ){
      
    }

    ngOnInit(): void {
      this.selectedListingId = this.route.snapshot.paramMap.get('id');
      console.log("this.selectedListingId::", this.selectedListingId);

      this.getListings();
      
    }

    amenityIcons: { [key: string]: string } = {
      'Wireless': 'wifi',
      'Air conditioning': 'ac_unit',
      'Kitchen': 'kitchen',
      'Gym': 'fitness_center',
      'Washing Machine': 'local_laundry_service',
      'Elevator': 'elevator',
      'Hair Dryer': 'dry', // not available in Material, use `dry` or fallback
      'Smoke detector': 'sensors_smoke',
      'Fire Extinguisher': 'fire_extinguisher',
      'Essentials': 'check_circle',
      'Shampoo': 'soap',
      'Hangers': 'checkroom',
      'Iron': 'iron',
      'TV': 'tv',
      'Free parking': 'local_parking',
      'Suitable for children': 'child_care',
      'Suitable for infants': 'child_friendly',
      'Linens': 'hotel',
      'Toaster': 'kitchen',
      'Dishwasher': 'kitchen',
      'Microwave': 'microwave',
      'Oven': 'kitchen',
      'Electric kettle': 'emoji_food_beverage',
      'Coffee/tea maker': 'coffee',
      'Tub': 'bathtub',
      'Refrigerator': 'kitchen',
      'Kitchen utensils': 'restaurant',
      'Hot water': 'opacity',
      'Dining table': 'table_restaurant',
      'Body soap': 'soap',
      'Conditioner': 'soap',
      'Shower gel': 'shower',
      'Freezer': 'ac_unit',
      'Wine glasses': 'wine_bar',
    };


    getListings(){
        this.lockService.getListings().pipe(take(1)).subscribe({
          next:(res:any)=>{
            this.listingData = res.data;
            // this.isLoading = false;
            console.log("listingData::", this.listingData);

            this.listingDetails = this.listingData.find((item:any)=> item.id == this.selectedListingId);
            console.log("listingDetails::", this.listingDetails);
          },
          error:(err)=>console.log(err)
        })
      }

  get houseRulesList(): string[] {
  return this.listingDetails?.houseRules
    ? this.listingDetails.houseRules.split('\n')
    : [];
}



}
