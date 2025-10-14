import { Component, OnInit , ViewChild} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms'; 
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatCardModule } from '@angular/material/card';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatButtonModule } from '@angular/material/button';
import { MatList, MatListModule } from '@angular/material/list';
import { Router } from '@angular/router';
import { SidebarComponent } from "../../shared/sidebar/sidebar.component";
import { MatSidenav } from '@angular/material/sidenav';
import { BottomNavComponent } from '../../shared/bottomnav/bottom-nav.component';
import { AppHeaderComponent } from '../../shared/header/header.component';



@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatToolbarModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatGridListModule,
    MatCardModule,
    MatSidenavModule,
    MatButtonModule,
    MatListModule,
    SidebarComponent,
    BottomNavComponent,
    AppHeaderComponent,
]
})
export class Dashboard implements OnInit {
  searchTerm: string = '';
  @ViewChild('drawer') drawer!: MatSidenav;

  categories = [
    { name: 'Snacks', icon: 'local_dining' },
    { name: 'Bebidas', icon: 'local_cafe' },
    { name: 'Postres', icon: 'cake' },
    { name: 'Sushi', icon: 'ramen_dining' },
    { name: 'Pizzas', icon: 'local_pizza' },
  ];
 
   constructor(private router: Router) { }

  ngOnInit(): void {
  }

  goToCategory(categoriaId: number) {
    this.router.navigate(['/menu', categoriaId]);
  }

  irAlCarrito(){
    this.router.navigate(['/carrito/ver']);
  }
}







 
