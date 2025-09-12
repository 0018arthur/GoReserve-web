import { Component, AfterViewInit, ElementRef, ViewChild } from '@angular/core';
import { tns } from 'tiny-slider';

@Component({
  selector: 'app-accueil',
  standalone: false,
  templateUrl: './accueil.html',
  styleUrl: './accueil.css'
})
export class Accueil implements AfterViewInit {
  
  @ViewChild('offersSlider', { static: false }) offersSlider!: ElementRef;
  @ViewChild('testimonialsSlider', { static: false }) testimonialsSlider!: ElementRef;

  ngAfterViewInit() {
    this.initializeSliders();
  }

  private initializeSliders() {
    // Initialiser le slider des offres
    if (this.offersSlider) {
      tns({
        container: this.offersSlider.nativeElement,
        autoplay: true,
        autoplayButtonOutput: false,
        items: 1,
        responsive: {
          768: { items: 2 },
          1200: { items: 3 }
        },
        controls: true,
        nav: false,
        prevButton: '#offers-prev',
        nextButton: '#offers-next'
      });
    }

    // Initialiser le slider des témoignages
    if (this.testimonialsSlider) {
      tns({
        container: this.testimonialsSlider.nativeElement,
        items: 1,
        autoplay: true,
        autoplayButtonOutput: false,
        controls: true,
        nav: false,
        prevButton: '#testimonials-prev',
        nextButton: '#testimonials-next'
      });
    }
  }
}
