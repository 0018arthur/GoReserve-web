import { Directive, ElementRef, HostListener, Input, Renderer2 } from '@angular/core';

@Directive({
  selector: '[appSticky]',
  standalone: false,
})
export class StickyDirective {

  @Input() topOffset: number = 0;   // Décalage en haut (px)
  @Input() zIndex: number = 10;     // Pour contrôler l'ordre d'affichage

  private originalPosition: string = '';
  private originalTop: string = '';
  private isSticky: boolean = false;

  constructor(private el: ElementRef, private renderer: Renderer2) {}

  ngOnInit() {
    // Sauvegarde du style initial
    this.originalPosition = this.el.nativeElement.style.position;
    this.originalTop = this.el.nativeElement.style.top;
  }

  @HostListener('window:scroll', [])
  onWindowScroll() {
    const rect = this.el.nativeElement.getBoundingClientRect();

    if (rect.top <= this.topOffset && !this.isSticky) {
      this.setSticky();
    } else if (window.scrollY <= rect.top && this.isSticky) {
      this.unsetSticky();
    }
  }

  private setSticky() {
    this.renderer.setStyle(this.el.nativeElement, 'position', 'fixed');
    this.renderer.setStyle(this.el.nativeElement, 'top', `${this.topOffset}px`);
    this.renderer.setStyle(this.el.nativeElement, 'z-index', this.zIndex);
    this.isSticky = true;
  }

  private unsetSticky() {
    this.renderer.setStyle(this.el.nativeElement, 'position', this.originalPosition);
    this.renderer.setStyle(this.el.nativeElement, 'top', this.originalTop);
    this.isSticky = false;
  }
}
