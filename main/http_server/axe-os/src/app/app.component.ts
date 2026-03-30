import { Component } from '@angular/core';
import { LayoutService } from './layout/service/app.layout.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  constructor(
    private readonly layoutService: LayoutService
  ) {
    void this.layoutService;
  }
}
