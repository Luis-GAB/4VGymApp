import { Component, EventEmitter, Output, model } from '@angular/core';
import { MatCardModule } from  '@angular/material/card' ;
import {provideNativeDateAdapter} from  '@angular/material/core' ;
import { MatDatepickerModule  } from '@angular/material/datepicker';

@Component({
  imports: [MatDatepickerModule, MatCardModule],
  providers : [ provideNativeDateAdapter ()],
  selector: 'app-calendar',
  styleUrl: './calendar.scss',
  templateUrl: './calendar.html',
})

export class Calendar {

  // Inicializamos el calendario con la fecha actual
  selected = model<Date | null>(null);

  @Output() dateApplied = new EventEmitter<Date>();

  applyDate(): void {
    const date = this.selected();
    if (date) {
      this.dateApplied.emit(date);
    }
  }

}
