import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-mdl-eliminar-foro',
  standalone: true,
  imports: [],
  templateUrl: './mdl-eliminar-foro.html',
  styleUrl: './mdl-eliminar-foro.css',
})
export class MdlEliminarForo {

  @Input() foroId: number | null = null;
  @Input() tituloForo = '';

  @Output() confirmar = new EventEmitter<number>();

  confirmarEliminacion(): void {
    if (this.foroId === null) {
      return;
    }
    this.confirmar.emit(this.foroId);
  }  
}
