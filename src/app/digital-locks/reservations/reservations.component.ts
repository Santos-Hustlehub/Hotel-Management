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

@Component({
  selector: 'app-reservations',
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
  ],
  templateUrl: './reservations.component.html',
  styleUrl: './reservations.component.scss'
})
export class ReservationsComponent implements OnInit{
  columnDefinitions = [
    // { def: 'select', label: 'Checkbox', type: 'check', visible: true },
    // { def: 'id', label: 'ID', type: 'text', visible: false },
    { def: 'reservationDate', label: 'Reservation Date', type: 'text', visible: true },
    { def: 'guestName', label: 'Booker', type: 'text', visible: true },
    { def: 'room_type_name', label: 'Rooms', type: 'text', visible: true },
    { def: 'nights', label: 'Night', type: 'text', visible: true },
    { def: 'arrivalDate', label: 'Arrival', type: 'text', visible: true },
    { def: 'departureDate', label: 'Departure', type: 'text', visible: true },
    { def: 'channelName', label: 'Source', type: 'text', visible: true },
    { def: 'status', label: 'Status', type: 'text', visible: true },
    { def: 'actions', label: 'Actions', type: 'actionBtn', visible: true },
  ];

  dataSource = new MatTableDataSource<Bookings>([]);
  selection = new SelectionModel<Bookings>(true, []);
  contextMenuPosition = { x: '0px', y: '0px' };
  isLoading = true;
  private destroy$ = new Subject<void>();
  reservationsList: any;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild('filter') filter!: ElementRef;
  @ViewChild(MatMenuTrigger) contextMenu?: MatMenuTrigger;
  @ViewChild('BookingsModal',{ static: true }) BookingsModal!: TemplateRef<any>

    breadscrums = [
    {
      title: 'Home',
      items: [],
      active: 'Reservations',
    },
  ]
  openedModal: any;
  selectedReservationListingId: any;
  listings: any[] = [];

  constructor(
    private lockService: LocksService,
    private modal: NgbModal,
  ){

  }
  ngOnInit(): void {
    this.getReservations();
    this.getListings();
  }
  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  refresh(){
    this.getReservations();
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

  getReservations(){
    this.lockService.getReservations().pipe(take(1)).subscribe({
      next:(res:any)=>{
        const resData = res.data;
        this.dataSource.data = resData;
        this.isLoading = false;
        this.refreshTable();
      },
      error:(err)=>console.log(err)
    })
  }

  getListings(){
    this.lockService.getListings().pipe(take(1)).subscribe({
      next: (res: any) => {
        this.listings = res.data || [];
      },
      error: (err) => console.error(err),
    });
  }

  getRoomName(listingMapId: number): string {
    const room = this.listings.find((item:any) => item.id === listingMapId);
    return room ? room.name : 'Unknown';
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
