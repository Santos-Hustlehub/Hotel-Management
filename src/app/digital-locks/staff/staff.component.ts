import { Component, ElementRef, InjectionToken, OnInit, TemplateRef, viewChild, ViewChild } from '@angular/core';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatNativeDateModule, MatOptionModule, MatRippleModule } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule, MatMenuTrigger } from '@angular/material/menu';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { SelectionModel } from '@angular/cdk/collections';
import { Subject, take } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TableExportUtil } from '@shared';
import { LocksService } from 'app/service/locks.service';
import { MatDialog } from '@angular/material/dialog';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { NotificationService } from 'app/service/notification.service';
import { FeatherIconsComponent } from '@shared/components/feather-icons/feather-icons.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { MatDatepickerModule } from '@angular/material/datepicker';

@Component({
  selector: 'app-staff',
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
    NgSelectModule,
    MatRippleModule,
    MatMenuModule,
    MatPaginatorModule,
    MatProgressSpinnerModule,
    MatDatepickerModule,
    MatNativeDateModule 
  ],
  templateUrl: './staff.component.html',
  styleUrl: './staff.component.scss'
})
export class StaffComponent implements OnInit{

    columnDefinitions = [
    { def: 'id', label: 'ID', type: 'text', visible: false },
    { def: 'fullName', label: 'Name', type: 'text', visible: true },
    { def: 'email', label: 'Email', type: 'email', visible: true },
    { def: 'phoneNumber', label: 'Phone', type: 'text', visible: true },
    { def: 'roles', label: 'Roles', type: 'text', visible: true },
    { def: 'createdAt', label: 'Created', type: 'text', visible: true},
    { def: 'status', label: 'Status', type: 'text', visible: true },
    { def: 'actions', label: 'Actions', type: 'actionBtn', visible: true },

  ];


  dataSource = new MatTableDataSource<any>([]);
  selection = new SelectionModel<any>(true, []);
  contextMenuPosition = { x: '0px', y: '0px' };
  isLoading = true;
  private destroy$ = new Subject<void>();

  staffForm:any =  FormGroup;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild('filter') filter!: ElementRef;
  @ViewChild(MatMenuTrigger) contextMenu?: MatMenuTrigger;
  @ViewChild('openLockListModal', {static: true}) openLockListModal!: ElementRef<any>

  @ViewChild('UserModal', {static:true}) UserModal!: TemplateRef<any>
  openedModal: any;
  allUsersList: any;
  fileData:any;
  clientDocumentUploadResponse: any;
  uploadedClientDocument: any;
  clientDocumentFileError: any;
  selectedStaff: any;
  propertiesList: any;
  hidePassword = true;
  lockList: any;
  selectedLock: any;
  selectedStaffId: any;
  selectedStaffLockPasscode: any;
  selectedStaffName: any;
  

  constructor(
    private lockService: LocksService,
    public dialog: MatDialog,
    public snackBar: MatSnackBar,
    private modal: NgbModal,
    private notification: NotificationService
  ){
   this.staffForm = new FormGroup({
    fullName: new FormControl('',[Validators.required]),
    email: new FormControl('',[Validators.required, Validators.email]),
    phoneNumber: new FormControl('',[Validators.required, Validators.pattern(/^[0-9]{10}$/)]),
    roles: new FormControl(''),
    status: new FormControl(''),
    department: new FormControl(''),
    designation: new FormControl(''),
    gender: new FormControl(''),
    dob: new FormControl(''),
    properties: new FormControl(''),
    lockPasscode: new FormControl('')
   })
  }

  breadscrums = [
    {
      title: 'Digital Locks',
      items: [],
      active: 'Staff',
    },
  ]
  ngOnInit(): void {
    this.getStaff();
    this.getProperties();
    this.getLocks();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getProperties(){
    this.lockService.getProperties().pipe(take(1)).subscribe({
      next:(res)=>{
        this.propertiesList = res;
        console.log("this.propertiesList::", this.propertiesList)
      },
      error:(err)=> console.log(err)
    })
  }

  decodeValue(value: string): string {
  try {
    return decodeURIComponent(value.replace(/\+/g, ' '));
  } catch {
    return value; // fallback
  }
}
  refresh() {
    this.getStaff();
  }

  getDisplayedColumns(): string[] {
    return this.columnDefinitions
      .filter((cd) => cd.visible)
      .map((cd) => cd.def);
  }

  private refreshTable() {
    this.paginator.pageIndex = 0;
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value
      .trim()
      .toLowerCase();
    this.dataSource.filter = filterValue;
  }
  addNew(){ 
    this.selectedStaff = {}
    this.staffForm.reset();
    this.openedModal = this.modal.open(this.UserModal, {size:'md',windowClass: 'modal-md-lg'});
  }

  getStaff(){
    this.lockService.getStaff().pipe(take(1)).subscribe({
      next:(res:any)=>{
        this.dataSource.data = res;
        this.allUsersList = res;
        this.isLoading = false;
        this.refreshTable();
      }
    })
  }


  saveUser(){
    const payload = {
      ...this.staffForm.value
    }
    if(this.selectedStaff?.id){
      payload.id = this.selectedStaff.id
    }
    this.lockService.saveStaff(payload).pipe(take(1)).subscribe({
      next:(res)=>{
        const action = this.selectedStaff.id ? 'Updated' : 'Added';
        this.notification.show(
          `User '${this.staffForm.value.fullName}' is ${action} successfully`,
          'success'
        );
        this.openedModal.close();
        this.getStaff();
      },
      error:(err)=>console.log(err)
    })
  }

  editUser(data:any){
    const patchedData = {
      ...data,
      status: data.status === '1' || data.status === 1
    };
    this.staffForm.patchValue(patchedData);
    this.selectedStaff = data;
    console.log("this.selectedStaff", this.selectedStaff);
    this.openedModal = this.modal.open(this.UserModal,{size:'md',windowClass: 'modal-md-lg'});
  }

  clientDocumentFile:any;
 selectDocuments(event:any){
  const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.clientDocumentFile = input.files[0];  // Corrected 'files
        console.log("this.clientDocumentFile :: ", this.clientDocumentFile)
        const formData = new FormData();
        formData.append("file", this.clientDocumentFile);
        this.lockService.upload(formData).subscribe(
          (res) => {
            this.clientDocumentUploadResponse = res;
            if (res.file) {
              this.uploadedClientDocument = res;
            }
          },
          (err) => (this.clientDocumentFileError = err)
        );
      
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

 openLocksModal(data:any){
  if (this.openLockListModal) {
     this.openedModal =  this.modal.open(this.openLockListModal, { size: 'md' });
    }
    console.log("locks data::", data);
    this.selectedStaffId = data.employeeCode;
    this.selectedStaffLockPasscode = data.lockPasscode;
    this.selectedStaffName = data.fullName;
 }

 saveLockPasscodeData() {
  if (!this.selectedLock || this.selectedLock.length === 0) {
    console.warn("No locks selected");
    return;
  }

  const payload = this.selectedLock.map((lock: any, index: number) => ({
    staffId: Number(this.selectedStaffId),
    listingId: lock.listingId,
    listingname: lock.listingname,
    lockId: lock.lockId,
    keyboardPwd: Number(this.selectedStaffLockPasscode),
    keyboardPwdName: this.selectedStaffName,
    startDate: Date.now(),
    endDate:0
  }));

  console.log("Payload array::", payload);

  this.lockService.saveLockPasscode(payload).pipe(take(1)).subscribe({
    next: (res) => {
      console.log("Passcode(s) saved:", res);
      this.notification.show(
          'Passcode Updated successfully',
          'success'
        );
        this.openedModal.close();
        this.selectedLock = [];
        this.getStaff();
    },
    error: (err) => console.error(err)
  });
}


  exportExcel() {
    const exportData = this.dataSource.filteredData.map((x) => ({
      LockId: x.lockId,
      LockName: x.lockName,
      LockAlias: x.lockAlias,
    }));

    TableExportUtil.exportToExcel(exportData, 'Lock-Devices');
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
