import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    })
      .compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the overview', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Design beyond the interface');
  });

  it('navigates to the selected workspace page', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const button = [...fixture.nativeElement.querySelectorAll('button.nav-link')].find((node: HTMLButtonElement) => node.textContent.includes('Season Library')) as HTMLButtonElement;
    button.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.activeNav()).toBe('Season Library');
    expect(fixture.nativeElement.textContent).toContain('Seasons, not endless lists.');
  });

  it('saves an attempt locally and records completion', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    const question = {id:'TEST-ATTEMPT',title:'A focused system design challenge',domain:'Pure Frontend',level:'Senior',time:'20 min',tags:['testing'],description:'A deliberately specific challenge used to verify persistence behavior.'};
    app.openQuestion(question);
    app.saveAnswer('Choose a bounded pull pipeline and explain recovery.');
    app.openQuestion(question);
    expect(app.answer()).toContain('bounded pull pipeline');
    app.markComplete();
    expect(app.isCompleted(question.id)).toBe(true);
  });

  it('persists bookmarks as an independent local collection', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.questions.set([{id:'TEST-BOOKMARK',title:'Test bookmark question',domain:'Pure Frontend',level:'Senior',time:'20 min',tags:['test'],description:'A test question for bookmark behavior.'}]);
    app.toggleBookmark('TEST-BOOKMARK');
    expect(app.isBookmarked('TEST-BOOKMARK')).toBe(true);
    app.setNav('Bookmarks');
    expect(app.pageQuestions().some(question => question.id === 'TEST-BOOKMARK')).toBe(true);
    app.toggleBookmark('TEST-BOOKMARK');
    expect(app.pageQuestions().some(question => question.id === 'TEST-BOOKMARK')).toBe(false);
  });
});
