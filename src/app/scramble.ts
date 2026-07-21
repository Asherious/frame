import { Directive, ElementRef, HostListener } from '@angular/core';

@Directive({
  selector: '[appScramble]',
  standalone: true,
})
export class ScrambleDirective {
  private readonly letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  constructor(private element: ElementRef<HTMLElement>) {}

  @HostListener('mouseenter')
  scramble() {
    const targets = this.element.nativeElement.querySelectorAll<HTMLElement>('.scramble-target');

    targets.forEach((target) => {
      const existing = (target as any).__scrambleInterval;
      if (existing) {
        clearInterval(existing);
      }

      let originalText = (target as any).__scrambleOriginal as string;
      if (originalText === undefined) {
        originalText = target.textContent ?? '';
        (target as any).__scrambleOriginal = originalText;
      }

      let iteration = 0;

      const interval = setInterval(() => {
        target.textContent = originalText
          .split('')
          .map((char, index) => {
            if (index < iteration) {
              return originalText[index];
            }

            if (char === ' ') {
              return char;
            }

            if (/[A-Za-z]/.test(char)) {
              return this.letters[Math.floor(Math.random() * this.letters.length)];
            }

            if (/[0-9]/.test(char)) {
              return Math.random() < 0.5
                ? this.letters[Math.floor(Math.random() * this.letters.length)]
                : String(Math.floor(Math.random() * 10));
            }

            return char;
          })
          .join('');

        if (iteration >= originalText.length) {
          clearInterval(interval);
        }

        iteration += 1 / 3;
      }, 30);

      (target as any).__scrambleInterval = interval;
    });
  }
}
