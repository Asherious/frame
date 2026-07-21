import { ScrambleDirective } from './scramble';

describe('Scramble', () => {
  it('should create an instance', () => {
    const elementRef = { nativeElement: document.createElement('div') } as any;
    const directive = new ScrambleDirective(elementRef);
    expect(directive).toBeTruthy();
  });
});
