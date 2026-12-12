import { Component, computed, ElementRef, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';

interface LabQuestion { id: string; title: string; domain: string; level: string; time: string; tags: string[]; description: string; requirements?: string[]; constraints?: string[]; hints?: string[]; diagramPath?: string; diagramNodes?: string[]; solution?: { summary: string; why: string; tradeoffs: string[] }; }
@Component({ selector: 'app-root', standalone: true, imports: [CommonModule], templateUrl: './app.html', styleUrls: ['./app.css', './app-layout.css', './app-motion.css'] })
export class App {
  readonly nav = ['Overview', 'Question Library', 'Season Library', 'Pure Frontend', 'Angular Architecture', 'JavaScript Engineering', 'Staff / Principal Challenges', 'Bookmarks', 'Progress', 'JSON Studio'];
  readonly activeNav = signal('Overview');
  readonly activeTab = signal('All challenges');
  readonly search = signal('');
  readonly selected = signal<LabQuestion | null>(null);
  readonly showSolution = signal(false);
  readonly hintLevel = signal(0);
  readonly answer = signal('');
  readonly bookmarks = signal<string[]>(this.readList('fsdl-bookmarks'));
  readonly completed = signal<string[]>(this.readList('fsdl-completed'));
  readonly studioTitle = signal('');
  readonly studioScenario = signal('');
  readonly studioCategory = signal('Pure Frontend');
  readonly studioMessage = signal('');
  readonly pageQuestions = computed(() => {
    const view = this.activeNav(), term=this.search().toLowerCase();
    const domain = ({'Pure Frontend':'Pure Frontend','Angular Architecture':'Angular Architecture','JavaScript Engineering':'JavaScript & Browser','Staff / Principal Challenges':'Staff / Principal'} as Record<string,string>)[view];
    return this.questions().filter(q => (view !== 'Bookmarks' || this.bookmarks().includes(q.id)) && (!domain || q.domain === domain) && (!term || `${q.title} ${q.domain} ${q.tags.join(' ')}`.toLowerCase().includes(term)));
  });
  readonly loading = signal(true);
  readonly loadError = signal('');
  readonly questions = signal<LabQuestion[]>([]);
  readonly filtered = computed(() => {
    const term=this.search().toLowerCase(), tab=this.activeTab();
    return this.questions().filter(q => (!term || `${q.title} ${q.domain} ${q.tags.join(' ')}`.toLowerCase().includes(term)) && (tab==='All challenges' || q.domain===tab));
  });
  readonly domains = ['All challenges','Pure Frontend','Angular Architecture','JavaScript & Browser','Staff / Principal'];
  readonly hints = ['Start by bounding the problem: what is the largest unit of data that must be resident at once?','Look at Streams API, transferable buffers, and a worker boundary to protect the main thread.','Separate ingestion, transformation, and persistence; make each stage pull-driven so downstream capacity controls upstream reads.','Measure queue depth and memory, define cancellation semantics, and account for partial failures and resumability.'];
  readonly diagramFocus = signal('');
  @ViewChild('flowChart') set flowChart(ref: ElementRef<HTMLDivElement> | undefined) { if (ref && this.showSolution()) void this.renderFlow(ref.nativeElement); }
  private async renderFlow(host: HTMLDivElement) {
    const nodes = this.selected()?.diagramNodes ?? [];
    if (!nodes.length || !host.isConnected) return;
    const d3 = await import('d3');
    if (!host.isConnected) return;
    const width=1000, height=254, pad=32, gap=22, n=nodes.length, boxW=Math.min(190,(width-pad*2-gap*(n-1))/n), boxH=104, start=(width-(n*boxW+(n-1)*gap))/2, top=96;
    const svg=d3.select(host).selectAll('svg').data([null]).join('svg').attr('viewBox',`0 0 ${width} ${height}`).attr('role','img').attr('aria-label',`Interactive architecture diagram for ${this.selected()?.title}`);
    svg.selectAll('*').remove();
    const defs=svg.append('defs'); defs.append('marker').attr('id','flow-arrow').attr('viewBox','0 0 10 10').attr('refX',8).attr('refY',5).attr('markerWidth',6).attr('markerHeight',6).attr('orient','auto-start-reverse').append('path').attr('d','M 0 0 L 10 5 L 0 10 z').attr('fill','#74e5ca');
    svg.append('text').attr('x',pad).attr('y',29).attr('class','diagram-overline').text('SYSTEM FLOW  /  INTERACTIVE MODEL');
    svg.append('text').attr('x',pad).attr('y',55).attr('class','diagram-title').text((this.selected()?.title ?? 'Architecture').slice(0,78));
    const positions=nodes.map((_,i)=>start+i*(boxW+gap));
    positions.slice(0,-1).forEach((x,i)=>svg.append('path').attr('d',`M${x+boxW+4},${top+boxH/2} C${x+boxW+gap*.35},${top+boxH/2} ${positions[i+1]-gap*.35},${top+boxH/2} ${positions[i+1]-7},${top+boxH/2}`).attr('class','diagram-link').attr('marker-end','url(#flow-arrow)'));
    const palette=['#8af0ce','#8be0ed','#b9a5ff','#f2c77f','#91c3ff','#f2a6cb'];
    const groups=svg.selectAll<SVGGElement,string>('.diagram-node').data(nodes).join('g').attr('class','diagram-node').attr('transform',(_,i)=>`translate(${positions[i]},${top})`).attr('tabindex',0).attr('role','button').attr('aria-label',(d)=>`Inspect ${d}`).attr('cursor','pointer').on('click',(_,d)=>this.diagramFocus.set(d)).on('keydown',(event,d)=>{if((event as KeyboardEvent).key==='Enter'||(event as KeyboardEvent).key===' '){event.preventDefault();this.diagramFocus.set(d);}});
    groups.append('rect').attr('width',boxW).attr('height',boxH).attr('rx',11).attr('class','diagram-node-box');
    groups.append('circle').attr('cx',19).attr('cy',19).attr('r',10).attr('fill',(_,i)=>palette[i%palette.length]+'22').attr('stroke',(_,i)=>palette[i%palette.length]+'88');
    groups.append('text').attr('x',19).attr('y',22).attr('text-anchor','middle').attr('class','diagram-index').attr('fill',(_,i)=>palette[i%palette.length]).text((_,i)=>String(i+1).padStart(2,'0'));
    groups.each(function(label){const g=d3.select(this);const words=label.split(/\s+/);let lines=[''];for(const word of words){const last=lines.length-1;if((lines[last]+' '+word).trim().length>19&&lines[last])lines.push(word);else lines[last]=(lines[last]+' '+word).trim();}g.selectAll('.diagram-label').data(lines.slice(0,3)).join('text').attr('class','diagram-label').attr('x',14).attr('y',55).attr('dy',(_,i)=>`${i*17}px`).text(text=>text);});
    groups.on('mouseenter',function(){d3.select(this).select('rect').classed('is-hovered',true);}).on('mouseleave',function(){d3.select(this).select('rect').classed('is-hovered',false);});
    svg.append('text').attr('x',pad).attr('y',233).attr('class','diagram-caption').text('SELECT A STAGE TO INSPECT ITS PLACE IN THE DATA FLOW');
  }
  constructor() { void this.loadActiveSeason(); }
  private async loadActiveSeason() {
    if (typeof location === 'undefined' || !location.protocol.startsWith('http')) { this.loading.set(false); return; }
    try {
      const manifestResponse=await fetch('./assets/question-bank/manifest.json');
      if(!manifestResponse.ok) throw new Error(`Season manifest request failed (${manifestResponse.status})`);
      const manifest=await manifestResponse.json();
      if(!Array.isArray(manifest.seasons) || typeof manifest.activeSeasonId!=='string') throw new Error('Manifest is missing its registered seasons or active season ID.');
      const season=manifest.seasons.find((item:any)=>item.id===manifest.activeSeasonId && item.status==='active');
      if(!season || typeof season.path!=='string' || !season.path.startsWith('seasons/') || season.path.includes('..')) throw new Error('The manifest does not reference a valid active season.');
      const schemaPath=typeof season.schemaPath==='string' && !season.schemaPath.includes('..') ? season.schemaPath : 'question-bank.schema.json';
      const [bankResponse,schemaResponse]=await Promise.all([
        fetch(`./assets/question-bank/${season.path}`),
        fetch(`./assets/question-bank/${schemaPath}`)
      ]);
      if(!bankResponse.ok || !schemaResponse.ok) throw new Error('The season content or its JSON Schema could not be loaded.');
      const bank:any=await bankResponse.json();
      const schema:any=await schemaResponse.json();
      const {default:Ajv2020}=await import('ajv/dist/2020');
      const validate=new Ajv2020({allErrors:true,strict:false}).compile(schema);
      if(!validate(bank)) throw new Error(`Season JSON validation failed: ${validate.errors?.slice(0,4).map(e=>`${e.instancePath||'/'} ${e.message}`).join('; ')}`);
      const items=(bank as {questions:any[]}).questions;
      const ids=items.map(item=>item.id);
      if(new Set(ids).size!==ids.length) throw new Error('Season contains duplicate question IDs.');
      if(season.questionCount!==items.length) throw new Error(`Manifest question count (${season.questionCount}) does not match loaded bank (${items.length}).`);
      this.questions.set(items.map((item:any)=>{
        const assetPath=item.diagrams?.[0]?.assetPath;
        const diagramPath=typeof assetPath==='string' && /^\.\.\/diagrams\/[a-z0-9_-]+\.svg$/i.test(assetPath) ? assetPath : undefined;
        return {id:item.id,title:item.title,domain:item.category,level:item.difficulty.charAt(0).toUpperCase()+item.difficulty.slice(1),time:item.time??'40 min',tags:item.tags??[],description:item.scenario,requirements:item.requirements??[],constraints:item.constraints??[],hints:item.hints??[],diagramPath,diagramNodes:item.diagrams?.[0]?.nodes??[],solution:item.referenceSolution};
      }));
    } catch(error) {
      this.loadError.set(error instanceof Error ? error.message : 'Season content failed to load.');
    } finally { this.loading.set(false); }
  }
  private readList(key: string): string[] { try { return JSON.parse(localStorage.getItem(key) ?? '[]'); } catch { return []; } }
  openQuestion(q: LabQuestion) { this.selected.set(q); this.showSolution.set(false); this.hintLevel.set(0); try { this.answer.set(localStorage.getItem(`fsdl-attempt-${q.id}`) ?? ''); } catch { this.answer.set(''); } }
  saveAnswer(value: string) { this.answer.set(value); const id = this.selected()?.id; if (id) { try { localStorage.setItem(`fsdl-attempt-${id}`, value); } catch {} } }
  closeQuestion() { this.selected.set(null); }
  reveal() { this.showSolution.set(true); }
  nextHint() { const max = this.selected()?.hints?.length || this.hints.length; this.hintLevel.update(n => Math.min(n + 1, max)); }
  markComplete() { const id=this.selected()?.id; if (id && !this.completed().includes(id)) { const next=[...this.completed(),id]; this.completed.set(next); try { localStorage.setItem('fsdl-completed',JSON.stringify(next)); } catch {} } this.selected.set(null); }
  toggleBookmark(id: string) { const next=this.bookmarks().includes(id)?this.bookmarks().filter(x=>x!==id):[...this.bookmarks(),id]; this.bookmarks.set(next); try { localStorage.setItem('fsdl-bookmarks',JSON.stringify(next)); } catch {} }
  isBookmarked(id: string) { return this.bookmarks().includes(id); }
  isCompleted(id: string) { return this.completed().includes(id); }
  setNav(item: string) { this.activeNav.set(item); if(item==='Question Library') this.activeTab.set('All challenges'); if(item==='Pure Frontend')this.activeTab.set('Pure Frontend'); if(item==='Angular Architecture')this.activeTab.set('Angular Architecture'); if(item==='JavaScript Engineering')this.activeTab.set('JavaScript & Browser'); if(item==='Staff / Principal Challenges')this.activeTab.set('Staff / Principal'); }
  setDomain(item: string) { this.activeTab.set(item); }
  validateDraft() { if(this.studioTitle().trim().length<8 || this.studioScenario().trim().length<40){this.studioMessage.set('Add a specific title (8+ characters) and a scenario (40+ characters) before validating.');return;} this.studioMessage.set('Looks good for a draft. Complete the remaining fields in the exported JSON before adding it to a season.'); }
  exportDraft() { const title=this.studioTitle().trim(), scenario=this.studioScenario().trim(); if(!title || !scenario){this.studioMessage.set('Enter a title and scenario before exporting.');return;} const slug=title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''); const draft={id:`LOCAL-${slug}`,title,category:this.studioCategory(),difficulty:'senior',tags:[],scenario,requirements:['Define user-visible behavior','Set performance and reliability targets'],constraints:['Browser runtime only','Handle failure explicitly'],hints:['Clarify the user journey.','Identify browser capabilities.','Compare viable architectures.','State operational trade-offs.'],referenceSolution:{summary:'Draft: describe the architecture and data flow.',why:'Explain why this approach fits the stated constraints.',tradeoffs:['Complexity versus capability','Latency versus consistency']},diagrams:[{type:'architecture',nodes:['Input','Processing','Output']}],evaluationRubric:['Requirements','Trade-offs','Failure handling'],followUpQuestions:['How does the system scale?']};const blob=new Blob([JSON.stringify(draft,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`${draft.id}.json`;a.click();URL.revokeObjectURL(a.href);this.studioMessage.set('Question draft exported as JSON.');}
}
