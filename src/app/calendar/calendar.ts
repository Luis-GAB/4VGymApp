import { Component, EventEmitter, Output } from '@angular/core';
import { MatCalendarBody } from '@angular/material/datepicker';


@Component({
  imports: [MatCalendarBody],
  selector: 'app-calendar',
  styleUrl: './calendar.scss',
  templateUrl: './calendar.html',
})
export class Calendar {

  // Inicializamos el calendario con la fecha actual
  selectedDate: Date = new Date();

  @Output() dateApplied = new EventEmitter<Date>();

  applyDate(): void {
    this.dateApplied.emit(this.selectedDate);
  }

  cancelSelection(): void {
    this.selectedDate = new Date();
  }

}
