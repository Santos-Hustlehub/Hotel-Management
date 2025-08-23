import { NgSelectModule } from '@ng-select/ng-select';
import { SelectionModel } from '@angular/cdk/collections';
import { CommonModule, NgClass } from '@angular/common';
import { Component, ElementRef, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatOptionModule, MatRippleModule } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule, MatMenuTrigger } from '@angular/material/menu';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TableExportUtil } from '@shared';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { FeatherIconsComponent } from '@shared/components/feather-icons/feather-icons.component';
import { Bookings } from 'app/model/bookings.model';
import { LocksService } from 'app/service/locks.service';
import { Subject, take } from 'rxjs';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-listings',
  imports: [
    BreadcrumbComponent,
    FeatherIconsComponent,
    CommonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
    MatTooltipModule,
    MatSelectModule,
    ReactiveFormsModule,
    FormsModule,
    MatOptionModule,
    MatCheckboxModule,
    MatTableModule,
    MatSortModule,
    NgClass,
    MatRippleModule,
    MatProgressSpinnerModule,
    MatMenuModule,
    MatPaginatorModule,
    NgSelectModule,
    RouterModule
  ],
  templateUrl: './listings.component.html',
  styleUrl: './listings.component.scss'
})
export class ListingsComponent {
   columnDefinitions = [
    { def: 'select', label: 'Checkbox', type: 'check', visible: true },
    { def: 'id', label: 'Room Id', type: 'text', visible: true,  },
    { def: 'thumbnailUrl', label: 'Image', type: 'image', visible: true, },
    { def: 'name', label: 'List Name', type: 'text', visible: true, width:300  },
    { def: 'price', label: 'Rate', type: 'text', visible: true,  },
    { def: 'personCapacity', label: 'Max Guest', type: 'email', visible: true,   },
    { def: 'actions', label: 'Actions', type: 'actionBtn', visible: true, },
  ];

  dataSource = new MatTableDataSource<Bookings>([]);
  selection = new SelectionModel<Bookings>(true, []);
  contextMenuPosition = { x: '0px', y: '0px' };
  isLoading = true;
  private destroy$ = new Subject<void>();
  reservationsList: any;
  selectedLockId: any;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild('filter') filter!: ElementRef;
  @ViewChild(MatMenuTrigger) contextMenu?: MatMenuTrigger;
  @ViewChild('BookingsModal',{ static: true }) BookingsModal!: TemplateRef<any>
  @ViewChild('dislapyImageModal', {static: true}) dislapyImageModal!: TemplateRef<any>;
  @ViewChild('openEditListingLockDataModal', {static: true}) openEditListingLockDataModal!: TemplateRef<any>;


    breadscrums = [
    {
      title: 'Home',
      items: [],
      active: 'Listings',
    },
  ]
  openedModal: any;
  selectedImg: any;
  lockList: any;
  SelectedListingId: any;
  selectedListingName: any;

  constructor(
    private lockService: LocksService,
    private modal: NgbModal,
  ){

  }
  ngOnInit(): void {
    this.getListings();
    this.getLocks();
  }
  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  refresh(){
    this.getListings();
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value
      .trim()
      .toLowerCase();
    this.dataSource.filter = filterValue;
    console.log("filterValue::", filterValue)
  }

  getDisplayedColumns(): string[] {
    return this.columnDefinitions
      .filter((cd) => cd.visible)
      .map((cd) => cd.def);
  }

  addNew(){
    if (this.BookingsModal) {
     this.openedModal =  this.modal.open(this.BookingsModal, { size: 'md' });
    }
  }

  getLocks(){
    this.lockService.locks().subscribe({
          next: (data:any) => {
            this.lockList = data;
            console.log("log Devices::", this.dataSource.data);
            this.isLoading = false;
          },
          error: (err) => console.error(err),
        });
  }

  getListings(){
    this.lockService.getListings().pipe(take(1)).subscribe({
      next:(res:any)=>{
        this.dataSource.data = res.data;
        this.isLoading = false;
        console.log("listingsData::", this.dataSource.data);
        this.refreshTable();
      },
      error:(err)=>console.log(err)
    })
  }

   openImagePopup(imgUrl:any){
    this.selectedImg = imgUrl;
    if(this.dislapyImageModal){
      this.openedModal = this.modal.open(this.dislapyImageModal, {size:'md'});
    }
  }

  openEditListingLockData(data:any){
    if (this.openEditListingLockDataModal) {
     this.openedModal =  this.modal.open(this.openEditListingLockDataModal, { size: 'md' });
    }
    console.log("selected listing data", data);
    this.SelectedListingId = data.id;
    this.selectedListingName = data.name;
    const listingId = data.id;
    const listingName = data.name;

    console.log("listingId" , listingId + listingName )
  }

  saveListingLockData(){
    const payload = {
      lockId: this.selectedLockId,
      listingId: this.SelectedListingId,
      listingname: this.selectedListingName
    }
    this.lockService.saveLockData(payload).pipe(take(1)).subscribe({
      next:(res)=>{
        console.log(res);
      },
      error:(err)=>console.log(err)
    })
  }

  private refreshTable() {
    this.paginator.pageIndex = 0;
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  exportExcel() {
    const exportData = this.dataSource.filteredData.map((x) => ({
      LockId: x.lockId,
      LockName: x.lockName,
      LockAlias: x.lockAlias,
    }));

    TableExportUtil.exportToExcel(exportData, 'Lock-Devices');
  }

   isAllSelected() {
    return this.selection.selected.length === this.dataSource.data.length;
  }
  masterToggle() {
      this.isAllSelected()
        ? this.selection.clear()
        : this.dataSource.data.forEach((row) => this.selection.select(row));
    }

    onContextMenu(event: MouseEvent, item: any) {
      event.preventDefault();
      this.contextMenuPosition = {
        x: `${event.clientX}px`,
        y: `${event.clientY}px`,
      };
      if (this.contextMenu) {
        this.contextMenu.menuData = { item };
        this.contextMenu.menu?.focusFirstItem('mouse');
        this.contextMenu.openMenu();
      }
    }
}
